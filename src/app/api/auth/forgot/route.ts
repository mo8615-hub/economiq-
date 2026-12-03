import { after } from 'next/server';
import { z } from 'zod';
import { and, eq, isNull } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { clientIp, recordAttempt, tooManyAttempts } from '@/lib/auth/rate-limit';
import { RESET_MINUTES, appUrl, hashResetToken, newResetToken } from '@/lib/auth/reset';
import { emailConfigured, sendEmail } from '@/lib/email/send';
import { resetEmail } from '@/lib/email/templates';

const Body = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(254) });
const SAME_ANSWER = { ok: true, message: 'If an account exists for that email, we have sent a link to reset the password. Check your inbox and spam folder.' };

/** Sends a reset link. Always gives the same answer, so it can't be used to find out who has an account. */
export const POST = handler({ auth: false, mutate: true, schema: Body }, async ({ body, req }) => {
  const base = appUrl(req);
  if (!emailConfigured() || !base) throw new ApiError(503, "Password reset by email isn't set up on this server yet. Ask the site administrator to reset it.", 'reset_unavailable');

  const ip = await clientIp();
  if (await tooManyAttempts(`reset-ip:${ip}`, 10, 60)) throw new ApiError(429, 'Too many reset requests. Please wait an hour and try again.', 'rate_limited');
  await recordAttempt(`reset-ip:${ip}`);
  // Per-address cap: quietly stop sending (same answer) so nobody can flood someone's inbox.
  if (await tooManyAttempts(`reset:${body.email}`, 3, 60)) return json(SAME_ANSWER);
  await recordAttempt(`reset:${body.email}`);

  const [user] = await db.select({ id: schema.users.id, name: schema.users.displayName, isDemo: schema.users.isDemo }).from(schema.users).where(eq(schema.users.email, body.email)).limit(1);
  if (user && !user.isDemo) {
    const token = newResetToken();
    await db.transaction(async (tx) => {
      // Only the newest link works.
      await tx.update(schema.passwordResets).set({ usedAt: new Date() }).where(and(eq(schema.passwordResets.userId, user.id), isNull(schema.passwordResets.usedAt)));
      await tx.insert(schema.passwordResets).values({ userId: user.id, tokenHash: hashResetToken(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) });
    });
    const mail = resetEmail({ name: user.name, link: `${base}/reset-password#token=${token}`, minutes: RESET_MINUTES });
    // Sent after responding, so response time doesn't reveal whether the account exists.
    after(() => sendEmail({ to: body.email, ...mail }).catch((e) => console.error('[reset email]', e)));
  }
  return json(SAME_ANSWER);
});
