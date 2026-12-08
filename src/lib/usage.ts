import 'server-only';
import { and, count, eq, gte } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { FREE_AI_LIMITS, LIMITS, LIMIT_KEY, type Plan, type UsageKind } from '@/config/features';
import { freePlan } from '@/lib/ai/client';
import { ApiError } from '@/lib/api';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Rolling 24-hour usage for one kind of AI action. */
export async function usageToday(userId: string, kind: UsageKind) {
  const [r] = await db
    .select({ n: count() })
    .from(schema.aiUsage)
    .where(and(eq(schema.aiUsage.userId, userId), eq(schema.aiUsage.kind, kind), gte(schema.aiUsage.createdAt, new Date(Date.now() - DAY_MS))));
  return r?.n ?? 0;
}

export function limitFor(plan: Plan, kind: UsageKind) {
  // Free students get lower limits while the site runs on the free AI plan.
  return (plan === 'free' && freePlan() ? FREE_AI_LIMITS : LIMITS[plan])[LIMIT_KEY[kind]];
}

/** Throws 429 when `needed` more actions would exceed the plan's daily limit. */
export async function assertWithinLimit(user: { id: string; plan: Plan }, kind: UsageKind, needed = 1) {
  const used = await usageToday(user.id, kind);
  const limit = limitFor(user.plan, kind);
  if (used + needed > limit) {
    throw new ApiError(429, `You've reached today's free limit (${limit}) for this feature. It resets on a rolling 24-hour basis.`, 'limit_reached');
  }
  return { used, limit };
}

/** Records one action. Returns the row id so token counts can be added or the row refunded on failure. */
export async function recordUsage(userId: string, kind: UsageKind) {
  const [row] = await db.insert(schema.aiUsage).values({ userId, kind }).returning({ id: schema.aiUsage.id });
  return row.id;
}

export async function addTokens(usageId: string, usage: { inputTokens: number; outputTokens: number }) {
  const [row] = await db.select().from(schema.aiUsage).where(eq(schema.aiUsage.id, usageId));
  if (!row) return;
  await db
    .update(schema.aiUsage)
    .set({ inputTokens: row.inputTokens + usage.inputTokens, outputTokens: row.outputTokens + usage.outputTokens })
    .where(eq(schema.aiUsage.id, usageId));
}

/** Gives the action back if it failed for reasons outside the student's control. */
export async function refundUsage(usageId: string) {
  await db.delete(schema.aiUsage).where(eq(schema.aiUsage.id, usageId));
}

export async function usageSummary(user: { id: string; plan: Plan }) {
  const kinds: UsageKind[] = ['paper', 'marking', 'tutor', 'ocr'];
  const out: Record<string, { used: number; limit: number }> = {};
  for (const k of kinds) out[k] = { used: await usageToday(user.id, k), limit: limitFor(user.plan, k) };
  return out;
}
