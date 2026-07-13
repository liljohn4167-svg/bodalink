import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { initDb } from './db';
import { initWs } from './ws/server';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import rideRoutes from './routes/rides';
import trackingRoutes from './routes/tracking';
import walletRoutes from './routes/wallet';
import notificationRoutes from './routes/notifications';
import chatRoutes from './routes/chat';
import adminRoutes from './routes/admin';

const app = express();
const PORT = parseInt(process.env.PORT || '4000', 10);

app.use(cors({ origin: (process.env.CORS_ORIGIN || '*').split(','), credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

// 404 for unknown API routes
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

async function start() {
  try {
    await initDb();
    const server = http.createServer(app);
    initWs(server);
    server.listen(PORT, () => {
      console.log(`[server] Bodalink API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();

export default app;
