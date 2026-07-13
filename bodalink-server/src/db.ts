import { SCHEMA_SQL } from './schema';

type RowResult = { rows: any[] };

let mode: 'pg' | 'pglite' = 'pglite';
let pool: any = null;
let pglite: any = null;

export function getMode() {
  return mode;
}

export async function initDb() {
  const url = process.env.DATABASE_URL;
  if (url && url.length > 0) {
    mode = 'pg';
    const { Pool } = await import('pg');
    pool = new Pool({ connectionString: url, ssl: url.includes('localhost') ? false : { rejectUnauthorized: false } });
    await pool.query('SELECT 1');
    console.log('[db] Connected to PostgreSQL');
  } else {
    mode = 'pglite';
    const { PGlite } = await import('@electric-sql/pglite');
    pglite = new PGlite(process.env.PGLITE_DIR || './.pglite-data');
    if ((pglite as any).waitReady) await (pglite as any).waitReady;
    console.log('[db] Using embedded PGlite database');
  }
  await runSchema();
}

async function runSchema() {
  const statements = SCHEMA_SQL.split(';').map((s) => s.trim()).filter((s) => s.length > 0);
  for (const stmt of statements) {
    await query(stmt);
  }
}

export async function query(text: string, params: any[] = []): Promise<RowResult> {
  if (mode === 'pg') {
    return pool.query(text, params);
  }
  const res = await pglite.query(text, params);
  return res as RowResult;
}

export async function closeDb() {
  if (mode === 'pg' && pool) await pool.end();
  if (mode === 'pglite' && pglite) await pglite.close();
}
