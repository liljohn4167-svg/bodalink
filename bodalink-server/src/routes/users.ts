import { Router, Request, Response } from 'express';
import { authMiddleware, requireRole } from '../middleware/auth';
import { query } from '../db';
import { publicUser } from '../utils/helpers';

const router = Router();
router.use(authMiddleware);

// List riders (optionally only online). Used by the client booking flow & map.
router.get('/riders', async (req: Request, res: Response) => {
  try {
    const onlineOnly = req.query.online === 'true';
    const sql = `
      SELECT u.id, u.name, u.avatar, r.id AS rider_id, r.vehicle_type, r.plate,
             r.online, r.lat, r.lng, r.rating, r.rating_count, r.verified
      FROM riders r
      JOIN users u ON u.id = r.user_id
      WHERE r.online = $1
      ORDER BY r.rating DESC
    `;
    const resq = await query(sql, [onlineOnly]);
    const riders = resq.rows.map((row) => ({
      id: row.rider_id,
      userId: row.id,
      name: row.name,
      avatar: row.avatar,
      vehicleType: row.vehicle_type,
      plate: row.plate,
      online: row.online,
      lat: row.lat,
      lng: row.lng,
      rating: row.rating,
      ratingCount: row.rating_count,
      verified: row.verified,
    }));
    res.json({ riders });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load riders' });
  }
});

// Nearby online riders within ~5km of a point (for live map).
router.get('/riders/nearby', async (req: Request, res: Response) => {
  try {
    const lat = parseFloat(String(req.query.lat));
    const lng = parseFloat(String(req.query.lng));
    if (isNaN(lat) || isNaN(lng)) return res.status(400).json({ error: 'lat and lng required' });
    const resq = await query(
      `SELECT u.id, u.name, u.avatar, r.id AS rider_id, r.vehicle_type, r.plate,
              r.online, r.lat, r.lng, r.rating, r.rating_count
       FROM riders r JOIN users u ON u.id = r.user_id
       WHERE r.online = true AND r.lat IS NOT NULL AND r.lng IS NOT NULL`,
    );
    const riders = resq.rows
      .map((row) => {
        const d = require('../utils/helpers').distanceKm(lat, lng, row.lat, row.lng);
        return {
          id: row.rider_id,
          userId: row.id,
          name: row.name,
          avatar: row.avatar,
          vehicleType: row.vehicle_type,
          plate: row.plate,
          online: row.online,
          lat: row.lat,
          lng: row.lng,
          rating: row.rating,
          ratingCount: row.rating_count,
          distanceKm: Math.round(d * 10) / 10,
        };
      })
      .filter((r) => r.distanceKm <= 10)
      .sort((a, b) => a.distanceKm - b.distanceKm);
    res.json({ riders });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load nearby riders' });
  }
});

router.get('/riders/:id', async (req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT u.id, u.name, u.avatar, u.phone, r.id AS rider_id, r.vehicle_type,
              r.plate, r.online, r.rating, r.rating_count, r.verified
       FROM riders r JOIN users u ON u.id = r.user_id WHERE r.id = $1`,
      [req.params.id],
    );
    if (resq.rows.length === 0) return res.status(404).json({ error: 'Rider not found' });
    const row = resq.rows[0];
    res.json({
      rider: {
        id: row.rider_id,
        userId: row.id,
        name: row.name,
        avatar: row.avatar,
        phone: row.phone,
        vehicleType: row.vehicle_type,
        plate: row.plate,
        online: row.online,
        rating: row.rating,
        ratingCount: row.rating_count,
        verified: row.verified,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load rider' });
  }
});

// Rider online/offline status toggle
router.patch('/rider/status', requireRole('rider'), async (req: Request, res: Response) => {
  try {
    const online = !!req.body?.online;
    await query('UPDATE riders SET online = $1 WHERE user_id = $2', [online, req.user!.id]);
    res.json({ ok: true, online });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

router.get('/profile', async (req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT u.*, r.id AS rider_id, r.vehicle_type, r.plate, r.online,
              r.lat, r.lng, r.rating, r.rating_count, r.verified
       FROM users u LEFT JOIN riders r ON r.user_id = u.id WHERE u.id = $1`,
      [req.user!.id],
    );
    res.json({ user: publicUser(resq.rows[0]) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

router.patch('/profile', async (req: Request, res: Response) => {
  try {
    const { name, phone, avatar } = req.body || {};
    await query('UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone), avatar = COALESCE($3, avatar) WHERE id = $4', [
      name || null,
      phone || null,
      avatar || null,
      req.user!.id,
    ]);
    const resq = await query(
      `SELECT u.*, r.id AS rider_id, r.vehicle_type, r.plate, r.online,
              r.lat, r.lng, r.rating, r.rating_count, r.verified
       FROM users u LEFT JOIN riders r ON r.user_id = u.id WHERE u.id = $1`,
      [req.user!.id],
    );
    res.json({ user: publicUser(resq.rows[0]) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
