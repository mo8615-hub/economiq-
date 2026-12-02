import 'server-only';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not set. See README "Setup".');

const g = globalThis as unknown as { __economiqSql?: ReturnType<typeof postgres> };
const sql = g.__economiqSql ?? postgres(url, { max: 10, prepare: false });
if (process.env.NODE_ENV !== 'production') g.__economiqSql = sql;

export const db = drizzle(sql, { schema });
export { schema };
