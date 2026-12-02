import 'server-only';
import { and, count, eq, gt, lt } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { hashKey } from './session';

/** DB-backed sliding window limiter for auth endpoints (works across server instances). */
export async function tooManyAttempts(rawKey: string, max = 8, windowMinutes = 15) {
  const key = hashKey(rawKey);
  const since = new Date(Date.now() - windowMinutes * 60_000);
  const [row] = await db.select({ n: count() }).from(schema.loginAttempts).where(and(eq(schema.loginAttempts.key, key), gt(schema.loginAttempts.createdAt, since)));
  return (row?.n ?? 0) >= max;
}
export async function recordAttempt(rawKey: string) {
  await db.insert(schema.loginAttempts).values({ key: hashKey(rawKey) });
  await db.delete(schema.loginAttempts).where(lt(schema.loginAttempts.createdAt, new Date(Date.now() - 864e5)));
}
export async function clearAttempts(rawKey: string) {
  await db.delete(schema.loginAttempts).where(eq(schema.loginAttempts.key, hashKey(rawKey)));
}
