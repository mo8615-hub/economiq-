import 'server-only';
import type { z } from 'zod';
import { groqModelFor, groqSupportsReasoningEffort, type AiFeature } from './models';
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

const LIMIT_MSG = 'The free AI service is busy or has reached its limit for now. Please try again in a few minutes, or later today.';

/** POSTs to Groq, waiting and retrying briefly on rate limits and server errors. */
async function post(body: Record<string, unknown>): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(URL_BASE, {
      method: 'POST',
      headers: { authorization: `Bearer ${key()}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return res;
    if (res.status === 401 || res.status === 403) throw new AiOutputError('The Groq API key was rejected. Check GROQ_API_KEY in the server settings.');
    if (res.status === 413) throw new AiOutputError('This request is too large for the free AI plan. Try a shorter paper or answer.');
    const retryable = res.status === 429 || res.status >= 500;
    const wait = res.status === 429 ? retryAfterSeconds(res.headers) : 2 * (attempt + 1);
    if (retryable && attempt < 2 && wait !== null) {
      await res.body?.cancel();
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (res.status === 429) throw new AiOutputError(LIMIT_MSG);
    const detail = await res.text().catch(() => '');
    const e = new Error(`Groq ${res.status}: ${detail.slice(0, 300)}`) as Error & { status?: number };
    e.status = res.status;
    throw e;
  }
}

type Completion = {
  choices: { message: { content: string | null }; finish_reason: string }[];
  usage?: { prompt_tokens: number; completion_tokens: number };
};

/** Schemas Groq refused in strict mode; later calls go straight to best-effort JSON. */
const strictRejected = new WeakSet<object>();

export async function groqStructured<S extends z.ZodType>(opts: {
  feature: AiFeature;
  schema: S;
  system: string;
  content: string | readonly unknown[];
  effort?: 'low' | 'medium' | 'high';
  maxTokens?: number;
}): Promise<{ data: z.infer<S>; usage: Usage }> {
  const model = groqModelFor(opts.feature);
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
    const strict = !strictRejected.has(opts.schema);
    const body = {
      model,
      messages,
      max_completion_tokens: opts.maxTokens ?? 16000,
      response_format: { type: 'json_schema', json_schema: { name: 'result', strict, schema } },
      ...(groqSupportsReasoningEffort(model) ? { reasoning_effort: opts.effort ?? 'medium' } : {}),
    };
    let res: Response;
    try {
      res = await post(body);
    } catch (e) {
      // Strict mode isn't available on every model: fall back to best-effort JSON once.
      if (strict && (e as { status?: number }).status === 400 && /strict|schema/i.test((e as Error).message)) {
        strictRejected.add(opts.schema);
        attempt--;
        continue;
      }
      if (e instanceof AiOutputError || e instanceof AiUnavailableError) throw e;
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
    // One repair attempt: show the model what was wrong.
    messages.push({ role: 'assistant', content: choice?.message?.content ?? '' });
    messages.push({ role: 'user', content: `That JSON did not match the schema: ${ok.error.issues.slice(0, 8).map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`).join('; ')}. Reply again with the corrected JSON object only.` });
  }
  throw new AiOutputError('The AI returned output in an unexpected format.');
}

/** Streams a plain chat reply (the tutor). Yields text pieces; returns token usage at the end. */
export async function* groqStream(opts: { feature: AiFeature; system: string; history: { role: 'user' | 'assistant'; content: string }[] }): AsyncGenerator<string, Usage> {
  const model = groqModelFor(opts.feature);
  const res = await post({
    model,
    stream: true,
    stream_options: { include_usage: true },
    max_completion_tokens: 8000,
    messages: [{ role: 'system', content: opts.system }, ...opts.history],
    ...(groqSupportsReasoningEffort(model) ? { reasoning_effort: 'medium' } : {}),
  });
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
      if (data === '[DONE]') return usage;
      let ev: { choices?: { delta?: { content?: string | null } }[]; usage?: Completion['usage']; x_groq?: { usage?: Completion['usage'] } };
      try { ev = JSON.parse(data); } catch { continue; }
      const u = ev.usage ?? ev.x_groq?.usage;
      if (u) { usage.inputTokens = u.prompt_tokens; usage.outputTokens = u.completion_tokens; }
      const t = ev.choices?.[0]?.delta?.content;
      if (t) yield t;
    }
  }
  return usage;
}
