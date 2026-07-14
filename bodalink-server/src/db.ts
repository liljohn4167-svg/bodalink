import { Pool } from 'pg';
import { SCHEMA_SQL } from './schema';

type RowResult = { rows: any[]; rowCount?: number | null };

let mode: 'pg' | 'pglite' = 'pglite';
let pool: Pool | null = null;
let pglite: any = null;

export function getMode() {
  return mode;
}

export async function initDb(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (url && url.length > 0) {
    mode = 'pg';
    pool = new Pool({
      connectionString: url,
      ssl: url.includes('localhost') || url.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
      max: 5,
    });
    // Verify the connection works before proceeding.
    const client = await pool.connect();
    try {
      await client.query('SELECT 1');
    } finally {
      client.release();
    }
    console.log('[db] Connected to PostgreSQL (DATABASE_URL)');
  } else {
    mode = 'pglite';
    // PGlite is imported dynamically so its WASM bundle is never loaded in
    // serverless environments (Vercel) where a real PostgreSQL is used.
    const { PGlite } = await import('@electric-sql/pglite');
    pglite = new PGlite(process.env.PGLITE_DIR || (process.env.VERCEL ? '/tmp/bodalink-pglite' : './.pglite-data'));
    if ((pglite as any).waitReady) await (pglite as any).waitReady;
    console.log('[db] Using embedded PGlite database');
  }
  await runSchema();
}

async function runSchema(): Promise<void> {
  const statements = SCHEMA_SQL.split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  for (const stmt of statements) {
    await query(stmt);
  }
}

export async function query(text: string, params: any[] = []): Promise<RowResult> {
  if (mode === 'pg') {
    if (!pool) throw new Error('Database not initialized');
    return pool.query(text, params);
  }
  if (!pglite) throw new Error('Database not initialized');
  const res = await pglite.query(text, params);
  return res as RowResult;
}

export async function closeDb(): Promise<void> {
  if (mode === 'pg' && pool) {
    await pool.end();
    pool = null;
  }
  if (mode === 'pglite' && pglite) {
    await pglite.close();
    pglite = null;
  }
}
