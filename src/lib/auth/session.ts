import 'server-only';
import { cookies, headers } from 'next/headers';
import { connection } from 'next/server';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lt } from 'drizzle-orm';
import { db, schema } from '@/lib/db';

export const SESSION_COOKIE = 'eq_session';
const SESSION_DAYS = 30;

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt });
  // Opportunistic cleanup of expired sessions for this user.
  await db.delete(schema.sessions).where(and(eq(schema.sessions.userId, userId), lt(schema.sessions.expiresAt, new Date())));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export type SessionUser = {
  id: string;
  email: string;
  displayName: string;
  plan: 'free' | 'premium';
  isDemo: boolean;
  preferences: schema_UserPreferences;
};
type schema_UserPreferences = typeof schema.users.$inferSelect['preferences'];

/** Returns the signed-in user or null. Reads request cookies, so callers must be dynamic. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // Session validity depends on the current time, so this must run at request time, never in a prerender.
  await connection();
  if (!token || token.length > 200) return null;
  const rows = await db
    .select({ user: schema.users })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  const u = rows[0]?.user;
  if (!u) return null;
  return { id: u.id, email: u.email, displayName: u.displayName, plan: u.plan, isDemo: u.isDemo, preferences: u.preferences };
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId: string) {
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}

/**
 * CSRF defence for state-changing requests: SameSite=Lax cookies plus a strict Origin check.
 */
export async function assertSameOrigin() {
  const h = await headers();
  const origin = h.get('origin');
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const hashKey = sha256;
