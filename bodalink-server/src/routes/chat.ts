import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { query } from '../db';
import { sendToUser } from '../ws/hub';

const router = Router();
router.use(authMiddleware);

// Conversation history with another user.
router.get('/:withUserId', async (req: Request, res: Response) => {
  try {
    const withId = req.params.withUserId;
    const resq = await query(
      `SELECT * FROM messages
       WHERE (sender_id = $1 AND receiver_id = $2) OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [req.user!.id, withId],
    );
    res.json({ messages: resq.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

// Send a message.
router.post('/', async (req: Request, res: Response) => {
  try {
    const { receiverId, body, rideId } = req.body || {};
    if (!receiverId || !body) return res.status(400).json({ error: 'receiverId and body are required' });
    const ins = await query(
      `INSERT INTO messages (sender_id, receiver_id, ride_id, body)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [req.user!.id, receiverId, rideId || null, body],
    );
    const msg = ins.rows[0];
    sendToUser(receiverId, { type: 'message', message: msg });
    res.status(201).json({ message: msg });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// List recent conversations (last message per peer).
router.get('/', async (req: Request, res: Response) => {
  try {
    const resq = await query(
      `SELECT DISTINCT ON (peer) peer, body, created_at, sender_id
       FROM (
         SELECT CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END AS peer,
                body, created_at, sender_id
         FROM messages WHERE sender_id = $1 OR receiver_id = $1
       ) s
       ORDER BY peer, created_at DESC`,
      [req.user!.id],
    );
    const convos = [];
    for (const row of resq.rows) {
      const u = await query('SELECT id, name, avatar, role FROM users WHERE id = $1', [row.peer]);
      convos.push({ peer: u.rows[0], lastMessage: row.body, lastAt: row.created_at });
    }
    res.json({ conversations: convos });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load conversations' });
  }
});

export default router;
