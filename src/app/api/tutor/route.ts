import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import type Anthropic from '@anthropic-ai/sdk';
import { db, schema } from '@/lib/db';
import { ApiError, assertUuid, handler, json } from '@/lib/api';
import { aiConfigured, aiWebSearchAvailable, fixtureMode } from '@/lib/ai/client';
import { streamTutor, withSources, SOURCES_MARK, type TutorEvent } from '@/lib/ai/tutor';
import { assertWithinLimit, recordUsage, addTokens, refundUsage } from '@/lib/usage';
import { FEATURES } from '@/config/features';
import { TOPIC_BY_CODE, getTopicContent } from '@/content';
import { logActivity } from '@/lib/activity';

const HISTORY = 20;

/** GET → conversation list. GET ?c=<id> → that conversation's messages. */
export const GET = handler({}, async ({ user, req }) => {
  const c = new URL(req.url).searchParams.get('c');
  if (c) {
    assertUuid(c);
    const rows = await db.select({ id: schema.tutorMessages.id, role: schema.tutorMessages.role, content: schema.tutorMessages.content, createdAt: schema.tutorMessages.createdAt })
      .from(schema.tutorMessages).where(and(eq(schema.tutorMessages.userId, user.id), eq(schema.tutorMessages.conversationId, c))).orderBy(asc(schema.tutorMessages.createdAt));
    return json({ messages: rows });
  }
  const convs = await db.execute(sql`
    select conversation_id as id, max(created_at) as "updatedAt",
      (array_agg(content order by created_at asc))[1] as "firstMessage", count(*)::int as count
    from tutor_messages where user_id = ${user.id} group by conversation_id order by max(created_at) desc limit 50`);
  return json({ conversations: convs, webSearch: FEATURES.tutorWebSearch && (aiWebSearchAvailable() || fixtureMode()), configured: aiConfigured(), testMode: fixtureMode() });
});

export const DELETE = handler({ mutate: true }, async ({ user, req }) => {
  const c = new URL(req.url).searchParams.get('c') ?? '';
  assertUuid(c);
  const gone = await db.delete(schema.tutorMessages).where(and(eq(schema.tutorMessages.userId, user.id), eq(schema.tutorMessages.conversationId, c))).returning({ id: schema.tutorMessages.id });
  if (!gone.length) throw new ApiError(404, 'Conversation not found.');
  return json({ ok: true });
});

const Body = z.object({
  conversationId: z.string().uuid().nullable().optional(),
  message: z.string().trim().min(1, 'Type a question first.').max(6000, 'Please keep your message under 6,000 characters.'),
  web: z.boolean().default(false),
  topicCode: z.string().max(10).optional(),
});

/** Sends a message and streams the reply as NDJSON events. */
export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  if (!aiConfigured()) throw new ApiError(503, 'The AI tutor is not configured on this server yet (no AI key set).', 'ai_not_configured');
  await assertWithinLimit(user, 'tutor');
  const conversationId = body.conversationId ?? crypto.randomUUID();
  const past = body.conversationId
    ? (await db.select().from(schema.tutorMessages).where(and(eq(schema.tutorMessages.userId, user.id), eq(schema.tutorMessages.conversationId, conversationId))).orderBy(desc(schema.tutorMessages.createdAt)).limit(HISTORY)).reverse()
    : [];
  // A conversation id must belong to one of the student's own existing conversations.
  if (body.conversationId && !past.length) throw new ApiError(404, 'Conversation not found.');
  const history: Anthropic.Beta.BetaMessageParam[] = past.map((m) => ({ role: m.role, content: m.role === 'assistant' ? m.content.split(SOURCES_MARK)[0] : m.content }));
  if (history[0]?.role === 'assistant') history.shift(); // history must start with a user turn

  // Optional topic context from a revision page, sent to the model but not stored as the student's words.
  const topic = body.topicCode ? TOPIC_BY_CODE.get(body.topicCode) : undefined;
  const ctx = topic ? `[Context: the student is revising ${topic.code} ${topic.title}. Spec outcomes: ${getTopicContent(topic.code)?.specOutcomes.map((o) => o.text).join('; ') ?? ''}]\n\n` : '';
  history.push({ role: 'user', content: ctx + body.message });

  await db.insert(schema.tutorMessages).values({ userId: user.id, conversationId, role: 'user', content: body.message });
  const usageId = await recordUsage(user.id, 'tutor');
  await logActivity(user.id, 'tutor_message', conversationId);
  const web = body.web && FEATURES.tutorWebSearch && aiWebSearchAvailable();

  const enc = new TextEncoder();
  // If the student closes the tab mid-reply we keep going: the tokens are being spent either way, so the usage
  // stays counted (no refund) and the full reply is saved to the conversation for when they come back.
  let clientGone = false;
  const stream = new ReadableStream({
    cancel() { clientGone = true; },
    async start(controller) {
      const send = (e: TutorEvent) => {
        if (clientGone) return;
        try { controller.enqueue(enc.encode(JSON.stringify(e) + '\n')); } catch { clientGone = true; }
      };
      try {
        let text = '';
        let sources: { url: string; title: string }[] = [];
        if (fixtureMode()) {
          const canned = '**TEST MODE** — sample tutor reply. **Theory:** in the standard supply and demand model, a rise in demand raises price and quantity. **Illustrative example:** if demand rises, price might go from £10 to £12. Quick check: what happens to price if supply rises?';
          for (const w of canned.split(/(?<= )/)) { text += w; send({ t: 'text', v: w }); }
        } else {
          const gen = streamTutor({ history, web });
          let r = await gen.next();
          while (!r.done) { send(r.value); r = await gen.next(); }
          text = r.value.text; sources = r.value.sources;
          await addTokens(usageId, r.value.usage);
        }
        if (sources.length) send({ t: 'sources', v: sources });
        const [row] = await db.insert(schema.tutorMessages).values({ userId: user.id, conversationId, role: 'assistant', content: withSources(text, sources) }).returning({ id: schema.tutorMessages.id });
        send({ t: 'done', id: row.id, conversationId });
      } catch (e) {
        console.error('[tutor]', e);
        // Only a model/API failure reaches here (send never throws), so the student isn't charged for it.
        await refundUsage(usageId).catch(() => {});
        send({ t: 'error', v: 'The tutor could not reply just now. Please try again.' });
      } finally {
        if (!clientGone) try { controller.close(); } catch { /* already closed */ }
      }
    },
  });
  return new Response(stream, { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-conversation-id': conversationId } });
});
