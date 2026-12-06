import 'server-only';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

type DB = ReturnType<typeof drizzle<typeof schema>>;
const g = globalThis as unknown as { __economiqSql?: ReturnType<typeof postgres>; __economiqDb?: DB };

/**
 * Connects on first use, not at import. `next build` loads every route module, and a build must not need (or fail
 * without) a database: on a fresh Vercel project DATABASE_URL may not exist yet.
 */
function real(): DB {
  if (g.__economiqDb) return g.__economiqDb;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. See README "Setup".');
  const sql = g.__economiqSql ?? postgres(url, { max: 10, prepare: false });
  g.__economiqSql = sql;
  g.__economiqDb = drizzle(sql, { schema });
  return g.__economiqDb;
}

export const db = new Proxy({} as DB, {
  get(_t, prop) {
    const target = real();
    const v = Reflect.get(target, prop, target);
    return typeof v === 'function' ? v.bind(target) : v;
  },
});
export { schema };
