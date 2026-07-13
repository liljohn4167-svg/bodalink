import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth';
import { query } from '../db';

const router = Router();
router.use(authMiddleware);

router.get('/', async (req: Request, res: Response) => {
  try {
    const w = await query('SELECT * FROM wallets WHERE user_id = $1', [req.user!.id]);
    const wallet = w.rows[0] || { balance: 0, id: null };
    const t = await query(
      'SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user!.id],
    );
    res.json({ balance: parseFloat(wallet.balance) || 0, transactions: t.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load wallet' });
  }
});

// Mock top-up (integrate M-Pesa / Stripe here in production).
router.post('/topup', async (req: Request, res: Response) => {
  try {
    const amount = parseFloat(req.body?.amount);
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Valid amount required' });
    let w = await query('SELECT * FROM wallets WHERE user_id = $1', [req.user!.id]);
    if (w.rows.length === 0) {
      const ins = await query('INSERT INTO wallets (user_id, balance) VALUES ($1,0) RETURNING *', [req.user!.id]);
      w.rows[0] = ins.rows[0];
    }
    await query('UPDATE wallets SET balance = balance + $1 WHERE user_id = $2', [amount, req.user!.id]);
    await query(
      "INSERT INTO transactions (wallet_id, user_id, type, amount, reason) VALUES ($1,$2,'credit',$3,'Wallet top-up')",
      [w.rows[0].id, req.user!.id, amount],
    );
    const updated = await query('SELECT balance FROM wallets WHERE user_id = $1', [req.user!.id]);
    res.json({ balance: parseFloat(updated.rows[0].balance) });
  } catch (err) {
    res.status(500).json({ error: 'Top-up failed' });
  }
});

export default router;
