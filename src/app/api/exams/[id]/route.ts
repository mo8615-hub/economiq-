import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { assertUuid, handler, json } from '@/lib/api';
import { ownedPaper, paperQuestions } from '@/lib/exams/queries';
import { failStaleJobs } from '@/lib/ai/generate';

type P = { id: string };

/** Paper for display: questions WITHOUT mark schemes. */
export const GET = handler<unknown, P>({}, async ({ user, params }) => {
  const id = assertUuid(params.id);
  await failStaleJobs(user.id);
  const paper = await ownedPaper(user.id, id);
  const qs = paper.status === 'ready' ? await paperQuestions(id) : [];
  return json({ paper: { ...paper, config: undefined, difficulty: (paper.config as { difficulty?: string }).difficulty }, questions: qs });
});

export const PATCH = handler<{ saved: boolean }, P>({ mutate: true, schema: z.object({ saved: z.boolean() }) }, async ({ user, params, body }) => {
  const id = assertUuid(params.id);
  await ownedPaper(user.id, id);
  await db.update(schema.papers).set({ saved: body.saved }).where(eq(schema.papers.id, id));
  return json({ ok: true });
});

export const DELETE = handler<unknown, P>({ mutate: true }, async ({ user, params }) => {
  const id = assertUuid(params.id);
  await ownedPaper(user.id, id);
  await db.delete(schema.papers).where(eq(schema.papers.id, id));
  return json({ ok: true });
});
