import { Router, Request, Response } from 'express';
import { authMiddleware, requireRole } from '../middleware/auth';
import { query } from '../db';
import { notify } from '../utils/notify';
import { distanceKm, estimateFare, publicUser } from '../utils/helpers';
import { sendToUser, broadcastRide } from '../ws/hub';

const router = Router();
router.use(authMiddleware);

async function serializeRide(rideId: string) {
  const res = await query(
    `SELECT r.*,
            cu.name AS client_name, cu.avatar AS client_avatar, cu.phone AS client_phone,
            ru.name AS rider_name, ru.avatar AS rider_avatar,
            rd.vehicle_type, rd.plate, rd.rating AS rider_rating, rd.verified
     FROM rides r
     JOIN users cu ON cu.id = r.client_id
     LEFT JOIN users ru ON ru.id = r.rider_id
     LEFT JOIN riders rd ON rd.user_id = ru.id
     WHERE r.id = $1`,
    [rideId],
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    client: { id: row.client_id, name: row.client_name, avatar: row.client_avatar, phone: row.client_phone },
    rider: row.rider_id
      ? {
          id: row.rider_id,
          name: row.rider_name,
          avatar: row.rider_avatar,
          vehicleType: row.vehicle_type,
          plate: row.plate,
          rating: row.rider_rating,
          verified: row.verified,
        }
      : null,
    pickup: { address: row.pickup_address, lat: row.pickup_lat, lng: row.pickup_lng },
    dropoff: { address: row.dropoff_address, lat: row.dropoff_lat, lng: row.dropoff_lng },
    status: row.status,
    fare: row.fare,
    distanceKm: row.distance_km,
    description: row.description,
    weight: row.weight,
    size: row.size,
    recipientName: row.recipient_name,
    recipientPhone: row.recipient_phone,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getRideOwner(rideId: string) {
  const res = await query('SELECT client_id, rider_id FROM rides WHERE id = $1', [rideId]);
  return res.rows[0];
}

// ---- Client books a ride or parcel delivery ----
router.post('/', requireRole('client'), async (req: Request, res: Response) => {
  try {
    const b = req.body || {};
    const type = b.type === 'parcel' ? 'parcel' : 'ride';
    if (!b.pickupLat || !b.pickupLng || !b.dropoffLat || !b.dropoffLng) {
      return res.status(400).json({ error: 'Pickup and drop-off coordinates are required' });
    }
    const dist = distanceKm(
      parseFloat(b.pickupLat),
      parseFloat(b.pickupLng),
      parseFloat(b.dropoffLat),
      parseFloat(b.dropoffLng),
    );
    const fare = estimateFare(dist, type);

    const insert = await query(
      `INSERT INTO rides
        (client_id, type, pickup_address, pickup_lat, pickup_lng, dropoff_address, dropoff_lat, dropoff_lng,
         status, fare, distance_km, description, weight, size, recipient_name, recipient_phone)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending',$9,$10,$11,$12,$13,$14,$15)
       RETURNING id`,
      [
        req.user!.id,
        type,
        b.pickupAddress || null,
        b.pickupLat,
        b.pickupLng,
        b.dropoffAddress || null,
        b.dropoffLat,
        b.dropoffLng,
        fare,
        Math.round(dist * 100) / 100,
        b.description || null,
        b.weight || null,
        b.size || null,
        b.recipientName || null,
        b.recipientPhone || null,
      ],
    );
    const rideId = insert.rows[0].id;

    // Notify all online riders about the new request.
    const online = await query('SELECT user_id FROM riders WHERE online = true');
    online.rows.forEach((r) =>
      notify(r.user_id, 'New ride request', `A new ${type} request is available near you.`, true),
    );

    const ride = await serializeRide(rideId);
    res.status(201).json({ ride });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create ride' });
  }
});

// ---- List rides ----
router.get('/', async (req: Request, res: Response) => {
  try {
    let rows;
    if (req.user!.role === 'rider') {
      if (req.query.scope === 'available') {
        const resq = await query(
          `SELECT r.*, cu.name AS client_name, cu.avatar AS client_avatar
           FROM rides r JOIN users cu ON cu.id = r.client_id
           WHERE r.status = 'pending' AND r.rider_id IS NULL
           ORDER BY r.created_at DESC`,
        );
        rows = resq.rows.map((row) => ({
          id: row.id,
          type: row.type,
          client: { name: row.client_name, avatar: row.client_avatar },
          pickup: { address: row.pickup_address, lat: row.pickup_lat, lng: row.pickup_lng },
          dropoff: { address: row.dropoff_address, lat: row.dropoff_lat, lng: row.dropoff_lng },
          status: row.status,
          fare: row.fare,
          distanceKm: row.distance_km,
          createdAt: row.created_at,
        }));
        return res.json({ rides: rows });
      }
      const resq = await query('SELECT id FROM riders WHERE user_id = $1', [req.user!.id]);
      const riderId = resq.rows[0]?.id;
      const resq2 = await query(
        `SELECT r.*, cu.name AS client_name, cu.avatar AS client_avatar
         FROM rides r JOIN users cu ON cu.id = r.client_id
         WHERE r.rider_id = $1 ORDER BY r.created_at DESC`,
        [riderId],
      );
      rows = resq2.rows;
    } else {
      const resq = await query(
        `SELECT r.*, ru.name AS rider_name, ru.avatar AS rider_avatar
         FROM rides r LEFT JOIN users ru ON ru.id = r.rider_id
         WHERE r.client_id = $1 ORDER BY r.created_at DESC`,
        [req.user!.id],
      );
      rows = resq.rows;
    }
    const rides = [];
    for (const row of rows) {
      const full = await serializeRide(row.id);
      if (full) rides.push(full);
    }
    res.json({ rides });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load rides' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const owner = await getRideOwner(req.params.id);
    if (!owner) return res.status(404).json({ error: 'Ride not found' });
    if (req.user!.role !== 'admin' && req.user!.id !== owner.client_id && req.user!.id !== owner.rider_id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const ride = await serializeRide(req.params.id);
    res.json({ ride });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load ride' });
  }
});

// ---- Rider accepts ----
router.post('/:id/accept', requireRole('rider'), async (req: Request, res: Response) => {
  try {
    const owner = await getRideOwner(req.params.id);
    if (!owner) return res.status(404).json({ error: 'Ride not found' });
    const check = await query('SELECT status, rider_id FROM rides WHERE id = $1', [req.params.id]);
    if (check.rows[0].status !== 'pending' || check.rows[0].rider_id) {
      return res.status(409).json({ error: 'This request is no longer available' });
    }
    await query("UPDATE rides SET rider_id = $1, status = 'accepted', updated_at = now() WHERE id = $2", [
      req.user!.id,
      req.params.id,
    ]);
    await notify(owner.client_id, 'Rider assigned', 'A rider has accepted your request and is on the way.', true);
    const ride = await serializeRide(req.params.id);
    sendToUser(owner.client_id, { type: 'ride_update', ride });
    res.json({ ride });
  } catch (err) {
    res.status(500).json({ error: 'Failed to accept ride' });
  }
});

router.post('/:id/start', requireRole('rider'), async (req: Request, res: Response) => {
  try {
    await query("UPDATE rides SET status = 'ongoing', updated_at = now() WHERE id = $1 AND rider_id = $2", [
      req.params.id,
      req.user!.id,
    ]);
    const owner = await getRideOwner(req.params.id);
    const ride = await serializeRide(req.params.id);
    if (owner) sendToUser(owner.client_id, { type: 'ride_update', ride });
    res.json({ ride });
  } catch (err) {
    res.status(500).json({ error: 'Failed to start ride' });
  }
});

router.post('/:id/complete', requireRole('rider'), async (req: Request, res: Response) => {
  try {
    const rideRes = await query('SELECT * FROM rides WHERE id = $1 AND rider_id = $2', [req.params.id, req.user!.id]);
    const ride = rideRes.rows[0];
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (ride.status === 'completed') return res.status(409).json({ error: 'Already completed' });

    const fare = parseFloat(ride.fare) || 0;
    // Debit client wallet.
    const clientWallet = await query('SELECT * FROM wallets WHERE user_id = $1', [ride.client_id]);
    const balance = parseFloat(clientWallet.rows[0].balance);
    if (balance < fare) {
      return res.status(400).json({ error: 'Client has insufficient wallet balance' });
    }
    await query('UPDATE wallets SET balance = balance - $1 WHERE user_id = $2', [fare, ride.client_id]);
    await query(
      "INSERT INTO transactions (wallet_id, user_id, type, amount, reason) VALUES ($1,$2,'debit',$3,'Trip fare')",
      [clientWallet.rows[0].id, ride.client_id, fare],
    );
    // Credit rider (90% payout, 10% platform fee).
    const payout = Math.round(fare * 0.9 * 100) / 100;
    const riderWallet = await query('SELECT * FROM wallets WHERE user_id = $1', [req.user!.id]);
    if (riderWallet.rows[0]) {
      await query('UPDATE wallets SET balance = balance + $1 WHERE user_id = $2', [payout, req.user!.id]);
      await query(
        "INSERT INTO transactions (wallet_id, user_id, type, amount, reason) VALUES ($1,$2,'credit',$3,'Trip payout (90%)')",
        [riderWallet.rows[0].id, req.user!.id, payout],
      );
    }
    await query("UPDATE rides SET status = 'completed', updated_at = now() WHERE id = $1", [req.params.id]);
    await notify(ride.client_id, 'Trip completed', `Your ${ride.type} was completed. Fare: KES ${fare}`, true);
    const updated = await serializeRide(req.params.id);
    sendToUser(ride.client_id, { type: 'ride_update', ride: updated });
    res.json({ ride: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to complete ride' });
  }
});

router.post('/:id/cancel', async (req: Request, res: Response) => {
  try {
    const owner = await getRideOwner(req.params.id);
    if (!owner) return res.status(404).json({ error: 'Ride not found' });
    if (req.user!.role !== 'admin' && req.user!.id !== owner.client_id && req.user!.id !== owner.rider_id) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await query("UPDATE rides SET status = 'cancelled', updated_at = now() WHERE id = $1", [req.params.id]);
    const updated = await serializeRide(req.params.id);
    if (owner.client_id !== req.user!.id) sendToUser(owner.client_id, { type: 'ride_update', ride: updated });
    if (owner.rider_id && owner.rider_id !== req.user!.id) sendToUser(owner.rider_id, { type: 'ride_update', ride: updated });
    res.json({ ride: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel ride' });
  }
});

// ---- Rating ----
router.post('/:id/rate', async (req: Request, res: Response) => {
  try {
    const { score, comment } = req.body || {};
    if (!score || score < 1 || score > 5) return res.status(400).json({ error: 'Score must be 1-5' });
    const owner = await getRideOwner(req.params.id);
    if (!owner) return res.status(404).json({ error: 'Ride not found' });
    // Determine who is being rated.
    let toUser: string | null = null;
    if (req.user!.id === owner.client_id && owner.rider_id) toUser = owner.rider_id;
    else if (req.user!.id === owner.rider_id) toUser = owner.client_id;
    else return res.status(403).json({ error: 'You can only rate participants of your ride' });
    if (!toUser) return res.status(403).json({ error: 'You can only rate participants of your ride' });

    await query(
      'INSERT INTO ratings (from_user, to_user, ride_id, score, comment) VALUES ($1,$2,$3,$4,$5)',
      [req.user!.id, toUser, req.params.id, score, comment || null],
    );
    // Update rider average rating.
    const rres = await query('SELECT user_id FROM riders WHERE user_id = $1', [toUser]);
    if (rres.rows.length > 0) {
      const stats = await query(
        'SELECT AVG(score)::numeric(2,1) AS avg, COUNT(*)::int AS cnt FROM ratings WHERE to_user = $1',
        [toUser],
      );
      await query('UPDATE riders SET rating = $1, rating_count = $2 WHERE user_id = $3', [
        stats.rows[0].avg,
        stats.rows[0].cnt,
        toUser,
      ]);
    }
    await notify(toUser, 'New rating', `You received a ${score}/5 rating.`, true);
    res.json({ message: 'Rating submitted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit rating' });
  }
});

export default router;
