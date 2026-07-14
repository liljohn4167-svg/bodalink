import 'dotenv/config';
import http from 'http';
import { createApp } from './app';
import { initDb } from './db';
import { initWs } from './ws/server';

const PORT = parseInt(process.env.PORT || '4000', 10);

async function start() {
  try {
    await initDb();
    const app = createApp();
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

export default createApp;
