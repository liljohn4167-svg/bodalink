import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { query } from '../db';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const resq = await query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100',
      [req.user!.id],
    );
    const unread = resq.rows.filter((r) => !r.read).length;
    res.json({ notifications: resq.rows, unread });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load notifications' });
  }
});

router.post('/:id/read', async (req: Request, res: Response) => {
  try {
    await query('UPDATE notifications SET read = true WHERE id = $1 AND user_id = $2', [req.params.id, req.user!.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark read' });
  }
});

router.post('/read-all', async (req: Request, res: Response) => {
  try {
    await query('UPDATE notifications SET read = true WHERE user_id = $1', [req.user!.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark all read' });
  }
});

export default router;
