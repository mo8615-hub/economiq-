import { z } from 'zod';
import { and, eq, inArray } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { ALL_FLASHCARDS, FLASHCARD_BY_ID, TOPIC_BY_CODE } from '@/content';
import { schedule } from '@/lib/srs/sm2';
import { logActivity } from '@/lib/activity';

/** GET ?topic=1.2.3 | ?theme=2 | (none) → a study queue: due cards first, then unseen cards. */
export const GET = handler({}, async ({ user, req }) => {
  const sp = new URL(req.url).searchParams;
  const topic = sp.get('topic');
  const theme = sp.get('theme');
  const pool = ALL_FLASHCARDS.filter((c) => (topic ? c.topicCode === topic : theme ? c.topicCode.startsWith(theme + '.') : true));
  const states = await db.select().from(schema.flashcardReviews).where(eq(schema.flashcardReviews.userId, user.id));
  const byId = new Map(states.map((s) => [s.cardId, s]));
  const now = Date.now();
  const due = pool.filter((c) => byId.has(c.id) && byId.get(c.id)!.dueAt.getTime() <= now).sort((a, b) => byId.get(a.id)!.dueAt.getTime() - byId.get(b.id)!.dueAt.getTime());
  const unseen = pool.filter((c) => !byId.has(c.id));
  const limit = Math.min(50, Number(sp.get('limit') ?? 20));
  const queue = [...due, ...unseen].slice(0, limit);
  const allSeen = states.length;
  const mastered = states.filter((s) => s.intervalDays >= 21).length;
  return json({
    queue: queue.map((c) => ({ id: c.id, front: c.front, back: c.back, topicCode: c.topicCode, topicTitle: c.topicTitle, isNew: !byId.has(c.id) })),
    stats: { total: ALL_FLASHCARDS.length, poolSize: pool.length, due: due.length, unseen: unseen.length, seen: allSeen, mastered },
  });
});

const Body = z.object({ cardId: z.string().max(40), grade: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]) });
export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  const card = FLASHCARD_BY_ID.get(body.cardId);
  if (!card || !TOPIC_BY_CODE.has(card.topicCode)) throw new ApiError(404, 'Unknown card.');
  const [prev] = await db.select().from(schema.flashcardReviews).where(and(eq(schema.flashcardReviews.userId, user.id), inArray(schema.flashcardReviews.cardId, [body.cardId])));
  const next = schedule(prev ?? { ease: 2.5, intervalDays: 0, reps: 0, lapses: 0 }, body.grade);
  const values = { userId: user.id, cardId: body.cardId, topicCode: card.topicCode, ...next, lastReviewedAt: new Date() };
  await db.insert(schema.flashcardReviews).values(values).onConflictDoUpdate({ target: [schema.flashcardReviews.userId, schema.flashcardReviews.cardId], set: values });
  await logActivity(user.id, 'flashcard_review', body.cardId, { grade: body.grade, topicCode: card.topicCode });
  return json({ ok: true, dueAt: next.dueAt, intervalDays: next.intervalDays });
});
