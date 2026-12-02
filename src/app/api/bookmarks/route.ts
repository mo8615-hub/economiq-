import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { TOPIC_BY_CODE } from '@/content';

const Body = z.object({ topicCode: z.string().max(10), on: z.boolean() });
export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  if (!TOPIC_BY_CODE.has(body.topicCode)) throw new ApiError(404, 'Unknown topic.');
  if (body.on) await db.insert(schema.bookmarks).values({ userId: user.id, topicCode: body.topicCode }).onConflictDoNothing();
  else await db.delete(schema.bookmarks).where(and(eq(schema.bookmarks.userId, user.id), eq(schema.bookmarks.topicCode, body.topicCode)));
  return json({ ok: true });
});
