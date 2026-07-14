import { createApp } from '../src/app';
import { initDb, query } from '../src/db';
import { runSeed } from '../src/seed';

const app = createApp();
let ready: Promise<void> | null = null;

// Vercel serverless function entry. Initializes the database (and seeds it if
// empty) once per cold start. Failures are caught and returned as JSON so the
// real cause (e.g. a database connection error) is visible instead of a generic
// FUNCTION_INVOCATION_FAILED.
async function ensureReady() {
  if (!ready) {
    ready = (async () => {
      await initDb();
      const r = await query('SELECT count(*) FROM users');
      if (parseInt(r.rows[0].count) === 0) await runSeed();
      console.log('[handler] database ready');
    })().catch((err) => {
      ready = null; // allow a later invocation to retry initialization
      console.error('[handler] initialization failed:', err);
      throw err;
    });
  }
  return ready;
}

export default async function handler(req: any, res: any) {
  try {
    await ensureReady();
    return app(req, res);
  } catch (err: any) {
    console.error('[handler] request failed:', err);
    if (!res.headersSent) {
      res
        .status(500)
        .json({ error: 'Server initialization failed', detail: err?.message || String(err) });
    }
    return;
  }
}
