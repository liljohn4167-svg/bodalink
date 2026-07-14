import { createApp } from '../src/app';
import { initDb } from '../src/db';

const app = createApp();
let ready: Promise<void> | null = null;

// Vercel serverless function entry. Initializes the database once per cold start.
export default async function handler(req: any, res: any) {
  if (!ready) ready = initDb();
  await ready;
  return app(req, res);
}
