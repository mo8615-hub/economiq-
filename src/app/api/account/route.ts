import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { destroySession } from '@/lib/auth/session';
import { verifyPassword } from '@/lib/auth/password';
import { recordAttempt, tooManyAttempts } from '@/lib/auth/rate-limit';
import { usageSummary } from '@/lib/usage';
import { AccountPatchSchema } from '@/components/profile/prefs';

async function loadAccount(userId: string) {
  const [u] = await db
    .select({
      id: schema.users.id, email: schema.users.email, displayName: schema.users.displayName, plan: schema.users.plan,
      isDemo: schema.users.isDemo, preferences: schema.users.preferences, createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.id, userId))
    .limit(1);
  if (!u) throw new ApiError(401, 'Please sign in.', 'unauthenticated');
  const [usage, papers, attempts, flashcardReviews, mistakes] = await Promise.all([
    usageSummary({ id: u.id, plan: u.plan }),
    db.$count(schema.papers, eq(schema.papers.userId, u.id)),
    db.$count(schema.attempts, eq(schema.attempts.userId, u.id)),
    db.$count(schema.flashcardReviews, eq(schema.flashcardReviews.userId, u.id)),
    db.$count(schema.mistakes, eq(schema.mistakes.userId, u.id)),
  ]);
  const prefs = (u.preferences ?? {}) as Record<string, unknown>;
  return {
    profile: {
      id: u.id, email: u.email, displayName: u.displayName, examYear: typeof prefs.examYear === 'string' ? prefs.examYear : null,
      plan: u.plan, isDemo: u.isDemo, createdAt: u.createdAt.toISOString(),
    },
    preferences: prefs,
    usage,
    counts: { papers, attempts, flashcardReviews, mistakes },
  };
}

export const GET = handler({}, async ({ user }) => json(await loadAccount(user.id)));

export const PATCH = handler({ mutate: true, schema: AccountPatchSchema }, async ({ user, body }) => {
  if (body.displayName === undefined && body.preferences === undefined) throw new ApiError(400, 'Nothing to update.', 'invalid_input');
  const [current] = await db.select({ preferences: schema.users.preferences }).from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  const merged: Record<string, unknown> = { ...((current?.preferences ?? {}) as Record<string, unknown>), ...(body.preferences ?? {}) };
  // Keep the older `explanationLevel` key in step so any code reading it sees the same choice.
  if (body.preferences?.revisionLevel) merged.explanationLevel = body.preferences.revisionLevel;
  await db
    .update(schema.users)
    .set({
      ...(body.displayName !== undefined ? { displayName: body.displayName } : {}),
      preferences: merged as typeof schema.users.$inferInsert.preferences,
    })
    .where(eq(schema.users.id, user.id));
  return json(await loadAccount(user.id));
});

const DeleteBody = z.object({
  password: z.string().min(1, 'Enter your password.').max(200),
  confirm: z.literal('DELETE', { message: 'Type DELETE to confirm.' }),
});

export const DELETE = handler({ mutate: true, schema: DeleteBody }, async ({ user, body }) => {
  if (user.isDemo) throw new ApiError(403, 'Demo accounts cannot be deleted.', 'demo_account');
  const key = `account-delete:${user.id}`;
  if (await tooManyAttempts(key, 5, 15)) throw new ApiError(429, 'Too many attempts. Please wait 15 minutes and try again.', 'rate_limited');
  const [row] = await db.select({ passwordHash: schema.users.passwordHash }).from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(row.passwordHash, body.password))) {
    await recordAttempt(key);
    throw new ApiError(400, 'That password is incorrect.', 'bad_password');
  }
  // Delete first, then clear the cookie: if the delete fails the student stays signed in and can retry,
  // instead of being signed out of an account that still exists.
  // Every user-owned table references users.id with ON DELETE CASCADE (sessions, progress, bookmarks,
  // flashcards, papers → questions/mark schemes, attempts → answers/marks/feedback, mistakes, activity,
  // AI usage, tutor messages), so deleting the user row removes all of their data in one statement.
  await db.delete(schema.users).where(eq(schema.users.id, user.id));
  await destroySession(); // the session row is already gone via the cascade; this clears the cookie
  return json({ ok: true });
});
