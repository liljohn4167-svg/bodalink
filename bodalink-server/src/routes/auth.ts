import { Router, Request, Response } from 'express';
import { query } from '../db';
import { hashPassword, comparePassword } from '../utils/hash';
import { signToken } from '../utils/jwt';
import { publicUser } from '../utils/helpers';

const router = Router();

async function createWallet(userId: string) {
  await query('INSERT INTO wallets (user_id, balance) VALUES ($1, 0)', [userId]);
}

async function fullUserRow(userId: string) {
  const res = await query(
    `SELECT u.*, r.id AS rider_id, r.vehicle_type, r.plate, r.online,
            r.lat, r.lng, r.rating, r.rating_count, r.verified
     FROM users u
     LEFT JOIN riders r ON r.user_id = u.id
     WHERE u.id = $1`,
    [userId],
  );
  const row = res.rows[0];
  if (!row) return null;
  const user = publicUser(row)!;
  if (row.rider_id) {
    user.rider = {
      id: row.rider_id,
      vehicleType: row.vehicle_type,
      plate: row.plate,
      online: row.online,
      lat: row.lat,
      lng: row.lng,
      rating: row.rating,
      ratingCount: row.rating_count,
      verified: row.verified,
    };
  }
  return user;
}

router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, role } = req.body || {};
    if (!name || !password || (role !== 'client' && role !== 'rider')) {
      return res.status(400).json({ error: 'Name, password and a valid role (client|rider) are required' });
    }
    if (!email && !phone) {
      return res.status(400).json({ error: 'Email or phone number is required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await query('SELECT id FROM users WHERE email = $1 OR phone = $1', [email || phone]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with that email or phone already exists' });
    }

    const passwordHash = await hashPassword(password);
    const insert = await query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [name, email || null, phone || null, passwordHash, role],
    );
    const userId = insert.rows[0].id;

    if (role === 'rider') {
      await query('INSERT INTO riders (user_id) VALUES ($1)', [userId]);
    } else {
      await query('INSERT INTO clients (user_id) VALUES ($1)', [userId]);
    }
    await createWallet(userId);
    await query(
      'INSERT INTO notifications (user_id, title, body) VALUES ($1, $2, $3)',
      [userId, 'Welcome to Bodalink', `Hi ${name}, your account was created successfully.`],
    );

    const user = await fullUserRow(userId);
    if (!user) return res.status(500).json({ error: 'Failed to load created user' });
    const token = signToken({ id: userId, role });
    res.status(201).json({ token, user });
  } catch (err: any) {
    console.error('signup error', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { identifier, password } = req.body || {};
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Identifier and password are required' });
    }
    const resq = await query('SELECT * FROM users WHERE email = $1 OR phone = $1', [identifier]);
    const userRow = resq.rows[0];
    if (!userRow) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const ok = await comparePassword(password, userRow.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (userRow.status === 'banned') {
      return res.status(403).json({ error: 'This account has been suspended' });
    }
    const user = await fullUserRow(userRow.id);
    if (!user) return res.status(500).json({ error: 'Failed to load user' });
    const token = signToken({ id: userRow.id, role: userRow.role });
    res.json({ token, user });
  } catch (err) {
    console.error('login error', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/forgot-password', async (req: Request, res: Response) => {
  try {
    const { identifier } = req.body || {};
    if (!identifier) return res.status(400).json({ error: 'Email or phone is required' });
    const resq = await query('SELECT id, name FROM users WHERE email = $1 OR phone = $1', [identifier]);
    if (resq.rows.length === 0) {
      return res.status(404).json({ error: 'No account found with that identifier' });
    }
    // Demo reset token (in production send via email/SMS).
    const token = signToken({ id: resq.rows[0].id, role: 'client' });
    res.json({ message: 'A reset link / code has been generated', resetToken: token, dev: true });
  } catch (err) {
    res.status(500).json({ error: 'Request failed' });
  }
});

router.post('/reset-password', async (req: Request, res: Response) => {
  try {
    const { identifier, newPassword } = req.body || {};
    if (!identifier || !newPassword) return res.status(400).json({ error: 'Identifier and new password are required' });
    if (newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
    const resq = await query('SELECT id FROM users WHERE email = $1 OR phone = $1', [identifier]);
    if (resq.rows.length === 0) return res.status(404).json({ error: 'Account not found' });
    const hash = await hashPassword(newPassword);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, resq.rows[0].id]);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Reset failed' });
  }
});

router.get('/me', async (req: Request, res: Response) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: 'Unauthorized' });
    const token = auth.replace('Bearer ', '');
    const { verifyToken } = require('../utils/jwt');
    const payload = verifyToken(token);
    if (!payload) return res.status(401).json({ error: 'Unauthorized' });
    const user = await fullUserRow(payload.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

export default router;
