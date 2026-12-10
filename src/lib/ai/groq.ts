import 'server-only';
import type { z } from 'zod';
import { groqModelChain, groqSupportsReasoningEffort, type AiFeature } from './models';
import { retryAfterSeconds, strictJsonSchema, toGroqContent, UnsupportedContentError } from './groq-schema';
import { AiOutputError, AiUnavailableError, type Usage } from './client';

const URL_BASE = 'https://api.groq.com/openai/v1/chat/completions';
const TIMEOUT_MS = 280_000;

type Msg = { role: 'system' | 'user' | 'assistant'; content: unknown };

function key() {
  const k = process.env.GROQ_API_KEY;
  if (!k) throw new AiUnavailableError();
  return k;
}

const LIMIT_MSG = 'The free AI service is busy right now. Please try again in a few minutes.';
const DAILY_MSG = 'The free AI allowance shared by everyone on this site has been used up for now. It refills gradually through the day, so please try again later.';

/** Longest we keep waiting out per-minute limits for one call, so a request still ends before the host's time limit. */
const MAX_WAIT_MS = 150_000;
/**
 * Groq refuses ("request too large") any request whose input plus allowed reply could exceed the per-minute
 * allowance, so the allowed reply is capped to fit. Input is estimated from its length (~3 characters a token,
 * erring high). Reasoning is kept low on the free plan because it uses most of the reply allowance.
 */
const TPM_BUDGET = 7600;
export function replyCap(messages: unknown, wanted: number) {
  const inputEst = Math.ceil(JSON.stringify(messages).length / 3);
  return Math.max(800, Math.min(wanted, TPM_BUDGET - inputEst));
}
/** Reasoning per feature: checking and marking need it most; the tutor needs speed. */
const FREE_EFFORT: Record<AiFeature, 'low' | 'medium' | 'high'> = { exams: 'medium', review: 'medium', marking: 'medium', ocr: 'low', tutor: 'low' };
/** Only ask for a JSON fix when the original request and reply were small. */
const REPAIR_MAX_TOKENS = 5500;

/** POSTs to Groq. Waits out per-minute rate limits (the free plan has a small tokens-per-minute allowance). */
async function post(body: Record<string, unknown>): Promise<Response> {
  const started = Date.now();
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(URL_BASE, {
      method: 'POST',
      headers: { authorization: `Bearer ${key()}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return res;
    if (res.status === 401 || res.status === 403) throw new AiOutputError('The Groq API key was rejected. Check GROQ_API_KEY in the server settings.', true);
    if (res.status === 413) throw new AiOutputError('This request is too large for the free AI plan. Try a shorter paper or answer.');
    const detail = await res.text().catch(() => '');
    if (res.status === 429) {
      if (/per day|\(TPD\)|\(RPD\)/i.test(detail)) throw new AiOutputError(DAILY_MSG, true);
      // No hint: wait a little. A hint longer than we can wait: tell the student now instead of hanging.
      const wait = res.headers.has('retry-after') ? retryAfterSeconds(res.headers, 65) : 20;
      if (wait === null) throw new AiOutputError(LIMIT_MSG);
      if (Date.now() - started + wait * 1000 > MAX_WAIT_MS) throw new AiOutputError(LIMIT_MSG);
      await new Promise((r) => setTimeout(r, wait * 1000 + 250));
      continue;
    }
    if (res.status >= 500 && attempt < 2) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      continue;
    }
    const e = new Error(`Groq ${res.status}: ${detail.slice(0, 300)}`) as Error & { status?: number };
    e.status = res.status;
    throw e;
  }
}

type Completion = {
  choices: { message: { content: string | null }; finish_reason: string }[];
  usage?: { prompt_tokens: number; completion_tokens: number };
};

/** Per model: schemas Groq refused in strict mode; later calls go straight to best-effort JSON. */
const strictRejected = new Map<string, WeakSet<object>>();

const isDaily = (e: unknown) => e instanceof AiOutputError && e.message === DAILY_MSG;

type StructuredOpts<S extends z.ZodType> = {
  feature: AiFeature;
  schema: S;
  system: string;
  content: string | readonly unknown[];
  effort?: 'low' | 'medium' | 'high';
  maxTokens?: number;
};

/**
 * One structured call. Uses the feature's main model; if that model's daily allowance is used up, moves on to
 * the backup models. `backup` is true when a backup model produced the result, so the UI can say so.
 */
export async function groqStructured<S extends z.ZodType>(opts: StructuredOpts<S>): Promise<{ data: z.infer<S>; usage: Usage; backup: boolean }> {
  const chain = groqModelChain(opts.feature);
  for (const [i, model] of chain.entries()) {
    try {
      return { ...(await structuredWith(model, opts)), backup: i > 0 };
    } catch (e) {
      if (!isDaily(e) || i === chain.length - 1) throw e;
    }
  }
  throw new AiOutputError(DAILY_MSG, true);
}

async function structuredWith<S extends z.ZodType>(model: string, opts: StructuredOpts<S>): Promise<{ data: z.infer<S>; usage: Usage }> {
  let rejected = strictRejected.get(model);
  if (!rejected) strictRejected.set(model, (rejected = new WeakSet()));
  let content: unknown;
  try {
    content = toGroqContent(opts.content);
  } catch (e) {
    if (e instanceof UnsupportedContentError) throw new AiOutputError(e.message);
    throw e;
  }
  const schema = strictJsonSchema(opts.schema);
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  const messages: Msg[] = [
    { role: 'system', content: `${opts.system}\n\nReply with a single JSON object that matches the required schema exactly. No other text.` },
    { role: 'user', content },
  ];

  for (let attempt = 0; attempt < 2; attempt++) {
    const strict = !rejected.has(opts.schema);
    const body = {
      model,
      messages,
      max_completion_tokens: replyCap(messages, opts.maxTokens ?? 16000),
      response_format: { type: 'json_schema', json_schema: { name: 'result', strict, schema } },
      ...(groqSupportsReasoningEffort(model) ? { reasoning_effort: FREE_EFFORT[opts.feature] } : {}),
    };
    let res: Response;
    try {
      res = await post(body);
    } catch (e) {
      // Strict mode isn't available on every model: fall back to best-effort JSON once.
      if (strict && (e as { status?: number }).status === 400 && /strict|schema/i.test((e as Error).message)) {
        rejected.add(opts.schema);
        attempt--;
        continue;
      }
      if (e instanceof AiOutputError || e instanceof AiUnavailableError) throw e;
      // The model ran out of reply allowance (usually spent on reasoning) before finishing the JSON.
      if ((e as { status?: number }).status === 400 && /json_validate_failed/.test((e as Error).message)) throw new AiOutputError('The AI response was too long and was cut off.');
      console.error('[groq]', e);
      throw new AiOutputError('The free AI service returned an error. Please try again.');
    }
    const r = (await res.json()) as Completion;
    usage.inputTokens += r.usage?.prompt_tokens ?? 0;
    usage.outputTokens += r.usage?.completion_tokens ?? 0;
    const choice = r.choices?.[0];
    if (choice?.finish_reason === 'length') throw new AiOutputError('The AI response was too long and was cut off.');
    let parsed: unknown;
    try {
      parsed = JSON.parse(choice?.message?.content ?? '');
    } catch {
      parsed = undefined;
    }
    const ok = opts.schema.safeParse(parsed);
    if (ok.success) return { data: ok.data, usage };
    // A repair resends the whole reply; for long replies that would exceed the free per-minute allowance.
    if ((r.usage?.prompt_tokens ?? 0) + (r.usage?.completion_tokens ?? 0) > REPAIR_MAX_TOKENS) break;
    // One repair attempt: show the model what was wrong.
    messages.push({ role: 'assistant', content: choice?.message?.content ?? '' });
    messages.push({ role: 'user', content: `That JSON did not match the schema: ${ok.error.issues.slice(0, 8).map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; ')}. Reply again with the corrected JSON object only.` });
  }
  throw new AiOutputError('The AI returned output in an unexpected format.');
}

export const BACKUP_TUTOR_NOTE = "\n\n*Answered by the backup AI because today's main AI allowance is used up. Double-check key facts.*";

/** Streams a plain chat reply (the tutor). Yields text pieces; returns token usage at the end. */
export async function* groqStream(opts: { feature: AiFeature; system: string; history: { role: 'user' | 'assistant'; content: string }[] }): AsyncGenerator<string, Usage> {
  const request = (model: string) => post({
    model,
    stream: true,
    stream_options: { include_usage: true },
    max_completion_tokens: replyCap([opts.system, opts.history], 8000),
    messages: [{ role: 'system', content: opts.system }, ...opts.history],
    ...(groqSupportsReasoningEffort(model) ? { reasoning_effort: FREE_EFFORT[opts.feature] } : {}),
  });
  // When a model's daily allowance is used up, carry on with the next one (each has its own allowance).
  const chain = groqModelChain(opts.feature);
  let res: Response | undefined;
  let backup = false;
  for (const [i, model] of chain.entries()) {
    try {
      res = await request(model);
      backup = i > 0;
      break;
    } catch (e) {
      if (!isDaily(e) || i === chain.length - 1) throw e;
    }
  }
  if (!res) throw new AiOutputError(DAILY_MSG, true);
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let nl: number;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') {
        if (backup) yield BACKUP_TUTOR_NOTE;
        return usage;
      }
      let ev: { choices?: { delta?: { content?: string | null } }[]; usage?: Completion['usage']; x_groq?: { usage?: Completion['usage'] } };
      try { ev = JSON.parse(data); } catch { continue; }
      const u = ev.usage ?? ev.x_groq?.usage;
      if (u) { usage.inputTokens = u.prompt_tokens; usage.outputTokens = u.completion_tokens; }
      const t = ev.choices?.[0]?.delta?.content;
      if (t) yield t;
    }
  }
  if (backup) yield BACKUP_TUTOR_NOTE;
  return usage;
}
