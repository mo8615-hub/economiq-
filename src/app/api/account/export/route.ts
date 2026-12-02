import { NextResponse } from 'next/server';
import { asc, eq, inArray } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { handler } from '@/lib/api';
import { BRAND } from '@/config/brand';

/** Download of everything we hold about the signed-in user (UK GDPR right of access / portability). */
export const GET = handler({}, async ({ user }) => {
  const uid = user.id;
  const [u] = await db
    .select({
      id: schema.users.id, email: schema.users.email, displayName: schema.users.displayName, plan: schema.users.plan, isDemo: schema.users.isDemo,
      preferences: schema.users.preferences, createdAt: schema.users.createdAt, lastActiveAt: schema.users.lastActiveAt,
    })
    .from(schema.users)
    .where(eq(schema.users.id, uid));

  const [topicProgress, bookmarks, flashcardReviews, papers, attempts, mistakes, activity, aiUsage, tutorMessages] = await Promise.all([
    db.select().from(schema.topicProgress).where(eq(schema.topicProgress.userId, uid)),
    db.select().from(schema.bookmarks).where(eq(schema.bookmarks.userId, uid)),
    db.select().from(schema.flashcardReviews).where(eq(schema.flashcardReviews.userId, uid)),
    db.select().from(schema.papers).where(eq(schema.papers.userId, uid)).orderBy(asc(schema.papers.createdAt)),
    db.select().from(schema.attempts).where(eq(schema.attempts.userId, uid)).orderBy(asc(schema.attempts.startedAt)),
    db.select().from(schema.mistakes).where(eq(schema.mistakes.userId, uid)).orderBy(asc(schema.mistakes.createdAt)),
    db.select().from(schema.activity).where(eq(schema.activity.userId, uid)).orderBy(asc(schema.activity.createdAt)),
    db.select().from(schema.aiUsage).where(eq(schema.aiUsage.userId, uid)).orderBy(asc(schema.aiUsage.createdAt)),
    db.select().from(schema.tutorMessages).where(eq(schema.tutorMessages.userId, uid)).orderBy(asc(schema.tutorMessages.createdAt)),
  ]);

  const paperIds = papers.map((p) => p.id);
  const questions = paperIds.length
    ? await db.select().from(schema.questions).where(inArray(schema.questions.paperId, paperIds)).orderBy(asc(schema.questions.sortOrder))
    : [];
  const questionIds = questions.map((q) => q.id);
  const markSchemes = questionIds.length ? await db.select().from(schema.markSchemes).where(inArray(schema.markSchemes.questionId, questionIds)) : [];

  const attemptIds = attempts.map((a) => a.id);
  const answers = attemptIds.length ? await db.select().from(schema.answers).where(inArray(schema.answers.attemptId, attemptIds)) : [];
  const marks = attemptIds.length ? await db.select().from(schema.marks).where(inArray(schema.marks.attemptId, attemptIds)) : [];
  const markIds = marks.map((m) => m.id);
  const feedback = markIds.length ? await db.select().from(schema.feedback).where(inArray(schema.feedback.markId, markIds)) : [];

  const schemeByQ = new Map(markSchemes.map((m) => [m.questionId, m.content]));
  const feedbackByMark = new Map(feedback.map((f) => [f.markId, f.content]));

  const data = {
    exportedAt: new Date().toISOString(),
    service: BRAND.name,
    note: 'All personal and study data held for this account. Passwords are stored only as one-way hashes and are not included. Session tokens are not included.',
    user: u,
    topicProgress,
    bookmarks,
    flashcardReviews,
    papers: papers.map((p) => ({
      ...p,
      questions: questions.filter((q) => q.paperId === p.id).map((q) => ({ ...q, markScheme: schemeByQ.get(q.id) ?? null })),
    })),
    attempts: attempts.map((a) => ({
      ...a,
      answers: answers.filter((x) => x.attemptId === a.id),
      marks: marks.filter((m) => m.attemptId === a.id).map((m) => ({ ...m, feedback: feedbackByMark.get(m.id) ?? null })),
    })),
    mistakes,
    activity,
    aiUsage,
    tutorMessages,
  };

  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(data, null, 2), {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="economiq-export-${date}.json"`,
      'cache-control': 'no-store',
    },
  });
});
