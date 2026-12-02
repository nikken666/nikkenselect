// Database access. With DATABASE_URL set (production, e.g. Neon/Vercel Postgres) it uses that Postgres;
// without it, an embedded Postgres (PGlite) stored in ./.pglite so the app runs locally with no setup.
import 'server-only';
import { SCHEMA_SQL } from './schema';
import { seedIfEmpty } from './seed';
import { ensureMalaysianCars, ensureGearboxes, syncCarList } from './vehicles-my';

type Row = Record<string, any>;
export interface DB { query<T = Row>(sql: string, params?: unknown[]): Promise<T[]>; }

let ready: Promise<DB> | null = null;

async function open(): Promise<DB> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  let db: DB;
  if (url) {
    const postgres = (await import('postgres')).default;
    const sql = postgres(url, { max: 5, idle_timeout: 20, prepare: false });
    db = { query: (q, p = []) => sql.unsafe(q, p as any[]) as any };
  } else {
    const { PGlite } = await import('@electric-sql/pglite');
    const g = globalThis as any;
    g.__pglite ??= new PGlite(process.env.PGLITE_DIR || './.pglite');
    const pg = g.__pglite;
    db = { query: async (q, p = []) => (await pg.query(q, p)).rows as any };
  }
  for (const stmt of SCHEMA_SQL.split(/;\s*\n/).map(s => s.trim()).filter(Boolean)) await db.query(stmt);
  await seedIfEmpty(db);
  await ensureMalaysianCars(db);
  await ensureGearboxes(db);
  await syncCarList(db);
  return db;
}

export function getDb(): Promise<DB> {
  const g = globalThis as any;
  if (!g.__dbReady) g.__dbReady = open().catch(e => { g.__dbReady = null; throw e; });
  ready = g.__dbReady;
  return ready!;
}

export async function q<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await getDb()).query<T>(sql, params);
}
export async function one<T = Row>(sql: string, params: unknown[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
