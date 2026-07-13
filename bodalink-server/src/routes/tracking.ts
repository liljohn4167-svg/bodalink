import { Router, Request, Response } from 'express';
import { authMiddleware, requireRole } from '../middleware/auth';
import { query } from '../db';
import { broadcastRide, sendToUser } from '../ws/hub';

const router = Router();
router.use(authMiddleware);

// Rider pushes live GPS position.
router.post('/location', requireRole('rider'), async (req: Request, res: Response) => {
  try {
    const { lat, lng, rideId } = req.body || {};
    if (lat == null || lng == null) return res.status(400).json({ error: 'lat and lng required' });
    await query('UPDATE riders SET lat = $1, lng = $2 WHERE user_id = $3', [lat, lng, req.user!.id]);

    const payload = { type: 'location', userId: req.user!.id, lat, lng, rideId: rideId || null, ts: Date.now() };
    if (rideId) {
      broadcastRide(rideId, payload);
      const owner = await query('SELECT client_id FROM rides WHERE id = $1', [rideId]);
      if (owner.rows[0]) sendToUser(owner.rows[0].client_id, payload);
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update location' });
  }
});

// Get current location of the rider assigned to a ride.
router.get('/:rideId', async (req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT r.id AS ride_id, r.status, rd.user_id AS rider_id, rd.lat, rd.lng, rd.online,
              ru.name AS rider_name
       FROM rides r LEFT JOIN users ru ON ru.id = r.rider_id
       LEFT JOIN riders rd ON rd.user_id = ru.id
       WHERE r.id = $1`,
      [req.params.rideId],
    );
    if (resq.rows.length === 0) return res.status(404).json({ error: 'Ride not found' });
    const row = resq.rows[0];
    res.json({
      rideId: row.ride_id,
      status: row.status,
      rider: row.rider_id
        ? { id: row.rider_id, name: row.rider_name, lat: row.lat, lng: row.lng, online: row.online }
        : null,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load tracking' });
  }
});

export default router;
