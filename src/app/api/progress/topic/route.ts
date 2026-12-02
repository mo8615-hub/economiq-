import { z } from 'zod';
import { and, eq, gt } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { TOPIC_BY_CODE } from '@/content';
import { logActivity } from '@/lib/activity';

const Body = z.object({
  topicCode: z.string().max(10),
  status: z.enum(['learning', 'revised', 'confident']).optional(),
  sectionViewed: z.enum(['knowledge', 'understanding', 'analysis', 'evaluation', 'exam']).optional(),
});

/** Records a topic view, a section view or an explicit self-rating. */
export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  if (!TOPIC_BY_CODE.has(body.topicCode)) throw new ApiError(404, 'Unknown topic.');
  const [existing] = await db.select().from(schema.topicProgress).where(and(eq(schema.topicProgress.userId, user.id), eq(schema.topicProgress.topicCode, body.topicCode)));
  const sections = new Set(existing?.sectionsViewed ?? []);
  if (body.sectionViewed) sections.add(body.sectionViewed);
  const status = body.status ?? existing?.status ?? (sections.size >= 5 ? 'revised' : 'learning');
  await db
    .insert(schema.topicProgress)
    .values({ userId: user.id, topicCode: body.topicCode, status, sectionsViewed: [...sections] })
    .onConflictDoUpdate({ target: [schema.topicProgress.userId, schema.topicProgress.topicCode], set: { status, sectionsViewed: [...sections], lastViewedAt: new Date(), updatedAt: new Date() } });
  // Log at most one view per topic per hour to keep the activity history meaningful.
  if (!body.status) {
    const recent = await db.select({ id: schema.activity.id }).from(schema.activity).where(and(eq(schema.activity.userId, user.id), eq(schema.activity.kind, 'topic_view'), eq(schema.activity.ref, body.topicCode), gt(schema.activity.createdAt, new Date(Date.now() - 3600e3)))).limit(1);
    if (!recent.length) await logActivity(user.id, 'topic_view', body.topicCode);
  } else await logActivity(user.id, 'topic_rated', body.topicCode, { status });
  return json({ ok: true, status, sectionsViewed: [...sections] });
});

export const GET = handler({}, async ({ user, req }) => {
  const code = new URL(req.url).searchParams.get('code');
  const rows = await db.select().from(schema.topicProgress).where(code ? and(eq(schema.topicProgress.userId, user.id), eq(schema.topicProgress.topicCode, code)) : eq(schema.topicProgress.userId, user.id));
  const marks = await db.select({ code: schema.bookmarks.topicCode }).from(schema.bookmarks).where(eq(schema.bookmarks.userId, user.id));
  return json({ progress: rows.map((r) => ({ topicCode: r.topicCode, status: r.status, sectionsViewed: r.sectionsViewed, lastViewedAt: r.lastViewedAt })), bookmarks: marks.map((m) => m.code) });
});
