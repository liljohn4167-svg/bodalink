import { Router, Request, Response } from 'express';
import { authMiddleware, requireRole } from '../middleware/auth';
import { query } from '../db';
import { publicUser } from '../utils/helpers';

const router = Router();
router.use(authMiddleware, requireRole('admin'));

router.get('/clients', async (_req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.avatar, u.status, u.created_at,
              (SELECT COUNT(*) FROM rides WHERE client_id = u.id) AS trips
       FROM users u WHERE u.role = 'client' ORDER BY u.created_at DESC`,
    );
    res.json({ clients: resq.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load clients' });
  }
});

router.get('/riders', async (_req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.avatar, u.status,
              r.id AS rider_id, r.vehicle_type, r.plate, r.online, r.rating,
              r.rating_count, r.verified,
              (SELECT COUNT(*) FROM rides WHERE rider_id = u.id) AS trips
       FROM users u JOIN riders r ON r.user_id = u.id ORDER BY r.rating DESC`,
    );
    res.json({ riders: resq.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load riders' });
  }
});

router.get('/trips', async (_req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT r.*, cu.name AS client_name, ru.name AS rider_name
       FROM rides r
       JOIN users cu ON cu.id = r.client_id
       LEFT JOIN users ru ON ru.id = r.rider_id
       ORDER BY r.created_at DESC`,
    );
    res.json({ trips: resq.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load trips' });
  }
});

router.get('/payments', async (_req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT t.*, u.name AS user_name FROM transactions t
       JOIN users u ON u.id = t.user_id ORDER BY t.created_at DESC`,
    );
    res.json({ payments: resq.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load payments' });
  }
});

router.get('/analytics', async (_req: Request, res: Response) => {
  try {
    const clients = await query("SELECT COUNT(*) FROM users WHERE role = 'client'");
    const riders = await query("SELECT COUNT(*) FROM users WHERE role = 'rider'");
    const onlineRiders = await query('SELECT COUNT(*) FROM riders WHERE online = true');
    const trips = await query('SELECT COUNT(*) FROM rides');
    const completed = await query("SELECT COUNT(*) FROM rides WHERE status = 'completed'");
    const revenue = await query(
      "SELECT COALESCE(SUM(amount),0) AS total FROM transactions WHERE type = 'credit' AND reason LIKE '%payout%'",
    );
    const recent = await query(
      `SELECT r.id, r.type, r.status, r.fare, cu.name AS client_name, ru.name AS rider_name, r.created_at
       FROM rides r JOIN users cu ON cu.id = r.client_id
       LEFT JOIN users ru ON ru.id = r.rider_id ORDER BY r.created_at DESC LIMIT 10`,
    );
    res.json({
      analytics: {
        clients: parseInt(clients.rows[0].count),
        riders: parseInt(riders.rows[0].count),
        onlineRiders: parseInt(onlineRiders.rows[0].count),
        totalTrips: parseInt(trips.rows[0].count),
        completedTrips: parseInt(completed.rows[0].count),
        revenue: parseFloat(revenue.rows[0].total) || 0,
      },
      recentTrips: recent.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load analytics' });
  }
});

router.patch('/users/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body || {};
    if (!['active', 'banned'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    await query('UPDATE users SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

router.patch('/riders/:id/verify', async (req: Request, res: Response) => {
  try {
    const { verified } = req.body || {};
    await query('UPDATE riders SET verified = $1 WHERE id = $2', [!!verified, req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify rider' });
  }
});

export default router;
