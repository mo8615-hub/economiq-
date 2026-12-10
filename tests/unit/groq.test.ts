import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';
import { strictJsonSchema, toGroqContent, retryAfterSeconds } from '@/lib/ai/groq-schema';
import { aiProvider, groqModelFor, groqModelChain } from '@/lib/ai/models';
import { groqStructured, groqStream, replyCap, BACKUP_TUTOR_NOTE } from '@/lib/ai/groq';
import { AiOutputError } from '@/lib/ai/client';

const Schema = z.object({ score: z.number().int(), note: z.string().nullable(), tags: z.array(z.string()) });

const ok = (content: string, usage = { prompt_tokens: 10, completion_tokens: 5 }) =>
  new Response(JSON.stringify({ choices: [{ message: { content }, finish_reason: 'stop' }], usage }), { status: 200 });

let calls: { url: string; body: Record<string, unknown> }[] = [];
function mockFetch(...responses: (Response | (() => Response))[]) {
  calls = [];
  const queue = [...responses];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    const r = queue.shift();
    if (!r) throw new Error('unexpected fetch');
    return typeof r === 'function' ? r() : r;
  }));
}

beforeEach(() => { vi.stubEnv('GROQ_API_KEY', 'gsk_test'); vi.stubEnv('ANTHROPIC_API_KEY', ''); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.useRealTimers(); });

describe('provider choice', () => {
  it('uses Groq when only a Groq key is set, Claude when both are, and respects AI_PROVIDER', () => {
    expect(aiProvider({ GROQ_API_KEY: 'g' })).toBe('groq');
    expect(aiProvider({ GROQ_API_KEY: 'g', ANTHROPIC_API_KEY: 'a' })).toBe('anthropic');
    expect(aiProvider({ GROQ_API_KEY: 'g', ANTHROPIC_API_KEY: 'a', AI_PROVIDER: 'groq' })).toBe('groq');
    expect(aiProvider({ AI_PROVIDER: 'groq' })).toBeNull();
    expect(aiProvider({})).toBeNull();
  });
  it('picks a vision model for handwriting and allows overrides', () => {
    expect(groqModelFor('ocr', {})).toBe('qwen/qwen3.8-27b');
    expect(groqModelFor('exams', {})).toBe('openai/gpt-oss-120b');
    expect(groqModelFor('tutor', { GROQ_MODEL: 'x/y' })).toBe('x/y');
    expect(groqModelFor('ocr', { GROQ_MODEL: 'x/y', GROQ_MODEL_OCR: 'v/w' })).toBe('v/w');
  });
});

describe('schema and content conversion', () => {
  it('makes a strict-mode schema: all fields required, no extras, no numeric bounds', () => {
    const s = strictJsonSchema(Schema) as { required: string[]; additionalProperties: boolean; properties: Record<string, Record<string, unknown>>; $schema?: string };
    expect(s.$schema).toBeUndefined();
    expect(s.required).toEqual(['score', 'note', 'tags']);
    expect(s.additionalProperties).toBe(false);
    expect(s.properties.score.minimum).toBeUndefined();
  });
  it('turns images into data URLs and rejects PDFs', () => {
    expect(toGroqContent([{ type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'AAA' } }, { type: 'text', text: 'hi' }])).toEqual([
      { type: 'image_url', image_url: { url: 'data:image/png;base64,AAA' } },
      { type: 'text', text: 'hi' },
    ]);
    expect(() => toGroqContent([{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'A' } }])).toThrow(/PDF/);
  });
  it('reads short retry-after values only', () => {
    expect(retryAfterSeconds(new Headers({ 'retry-after': '3' }))).toBe(3);
    expect(retryAfterSeconds(new Headers({ 'retry-after': '600' }))).toBeNull();
    expect(retryAfterSeconds(new Headers())).toBeNull();
  });
});

describe('groqStructured', () => {
  const call = () => groqStructured({ feature: 'marking', schema: Schema, system: 'sys', content: 'mark this', effort: 'high', maxTokens: 900 });

  it('sends a strict JSON-schema request and returns validated data with usage', async () => {
    mockFetch(ok('{"score":3,"note":null,"tags":["a"]}'));
    const r = await call();
    expect(r.data).toEqual({ score: 3, note: null, tags: ['a'] });
    expect(r.usage).toEqual({ inputTokens: 10, outputTokens: 5 });
    expect(calls[0].url).toBe('https://api.groq.com/openai/v1/chat/completions');
    const b = calls[0].body as { model: string; reasoning_effort: string; max_completion_tokens: number; response_format: { json_schema: { strict: boolean } } };
    expect(b.model).toBe('openai/gpt-oss-120b');
    expect(b.reasoning_effort).toBe('medium'); // free plan: fixed per feature, not the caller's 'high'
    expect(b.max_completion_tokens).toBe(900);
    expect(b.response_format.json_schema.strict).toBe(true);
  });

  it('asks once for a fix when the JSON does not match, adding up usage', async () => {
    mockFetch(ok('{"score":"three"}'), ok('{"score":3,"note":"x","tags":[]}'));
    const r = await call();
    expect(r.data.score).toBe(3);
    expect(r.usage.inputTokens).toBe(20);
    const msgs = calls[1].body.messages as { role: string; content: string }[];
    expect(msgs.at(-1)!.content).toMatch(/did not match/);
  });

  it('gives up with a clear error after the repair also fails', async () => {
    mockFetch(ok('nope'), ok('still nope'));
    await expect(call()).rejects.toThrow(/unexpected format/);
  });

  it('falls back to best-effort JSON when strict mode is refused', async () => {
    const S2 = z.object({ a: z.string() });
    mockFetch(new Response('{"error":{"message":"strict mode is not supported for this model"}}', { status: 400 }), ok('{"a":"b"}'));
    const r = await groqStructured({ feature: 'exams', schema: S2, system: 's', content: 'c' });
    expect(r.data).toEqual({ a: 'b' });
    expect((calls[1].body.response_format as { json_schema: { strict: boolean } }).json_schema.strict).toBe(false);
  });

  it('waits and retries after a short rate limit', async () => {
    mockFetch(new Response('', { status: 429, headers: { 'retry-after': '0' } }), ok('{"score":1,"note":null,"tags":[]}'));
    expect((await call()).data.score).toBe(1);
    expect(calls).toHaveLength(2);
  });

  it('explains a long rate limit instead of hanging', async () => {
    mockFetch(new Response('', { status: 429, headers: { 'retry-after': '3600' } }));
    await expect(call()).rejects.toThrow(/busy/);
  });

  it('marks a daily-limit refusal and a rejected key as not worth retrying soon', async () => {
    const tpd = () => new Response('{"error":{"message":"Rate limit reached on tokens per day (TPD): Limit 200000"}}', { status: 429 });
    mockFetch(tpd(), tpd(), tpd()); // main model and both backups
    await expect(call()).rejects.toMatchObject({ fatal: true, message: expect.stringMatching(/used up for now/) });
    mockFetch(new Response('', { status: 401 }));
    await expect(call()).rejects.toMatchObject({ fatal: true });
  });

  it('treats a reply that ran out of room as cut off, not a service error', async () => {
    mockFetch(new Response('{"error":{"code":"json_validate_failed","message":"Failed to validate JSON"}}', { status: 400 }));
    await expect(call()).rejects.toThrow(/cut off/);
  });

  it('caps the allowed reply so input plus reply fits the per-minute allowance', async () => {
    mockFetch(ok('{"score":1,"note":null,"tags":[]}'));
    await groqStructured({ feature: 'exams', schema: Schema, system: 's', content: 'x'.repeat(9000), maxTokens: 20000 });
    const max = calls[0].body.max_completion_tokens as number;
    expect(max).toBeLessThan(20000);
    expect(max + 9000 / 3).toBeLessThanOrEqual(7600);
    expect(replyCap('short', 900)).toBe(900);
    expect(replyCap('x'.repeat(60000), 20000)).toBe(800); // never below a usable minimum
  });

  it('uses a separate model for checking', async () => {
    mockFetch(ok('{"score":1,"note":null,"tags":[]}'));
    await groqStructured({ feature: 'review', schema: Schema, system: 's', content: 'c' });
    expect(calls[0].body.model).toBe('openai/gpt-oss-20b');
  });

  it('reports a rejected key and cut-off output', async () => {
    mockFetch(new Response('', { status: 401 }));
    await expect(call()).rejects.toThrow(/key was rejected/);
    mockFetch(new Response(JSON.stringify({ choices: [{ message: { content: '{"sc' }, finish_reason: 'length' }] }), { status: 200 }));
    await expect(call()).rejects.toBeInstanceOf(AiOutputError);
  });

  it('turns a PDF into a friendly error without calling Groq', async () => {
    mockFetch();
    await expect(groqStructured({ feature: 'ocr', schema: Schema, system: 's', content: [{ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'A' } }] })).rejects.toThrow(/photos/);
    expect(calls).toHaveLength(0);
  });

  it('uses the vision model for handwriting and leaves out reasoning effort there', async () => {
    mockFetch(ok('{"score":1,"note":null,"tags":[]}'));
    await groqStructured({ feature: 'ocr', schema: Schema, system: 's', content: [{ type: 'text', text: 't' }] });
    expect(calls[0].body.model).toBe('qwen/qwen3.8-27b');
    expect(calls[0].body.reasoning_effort).toBeUndefined();
  });
});

describe('groqStream', () => {
  it('yields text pieces across split chunks and returns usage', async () => {
    const sse = [
      'data: {"choices":[{"delta":{"content":"Hel"}}]}\n\ndata: {"choices":[{"del',
      'ta":{"content":"lo"}}]}\n\n',
      'data: {"choices":[],"usage":{"prompt_tokens":7,"completion_tokens":2}}\n\ndata: [DONE]\n\n',
    ];
    const body = new ReadableStream({ start(c) { for (const s of sse) c.enqueue(new TextEncoder().encode(s)); c.close(); } });
    mockFetch(new Response(body, { status: 200 }));
    const gen = groqStream({ feature: 'tutor', system: 'sys', history: [{ role: 'user', content: 'hi' }] });
    let text = '';
    let r = await gen.next();
    while (!r.done) { text += r.value; r = await gen.next(); }
    expect(text).toBe('Hello');
    expect(r.value).toEqual({ inputTokens: 7, outputTokens: 2 });
    expect((calls[0].body.messages as { role: string }[])[0].role).toBe('system');
    expect(calls[0].body.stream).toBe(true);
  });

  it('switches the tutor to the smaller model when the main model is out of daily allowance', async () => {
    const body = new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('data: {"choices":[{"delta":{"content":"Hi"}}]}\n\ndata: [DONE]\n\n')); c.close(); } });
    mockFetch(new Response('{"error":{"message":"Rate limit reached on tokens per day (TPD)"}}', { status: 429 }), new Response(body, { status: 200 }));
    const gen = groqStream({ feature: 'tutor', system: 's', history: [{ role: 'user', content: 'hi' }] });
    let text = '';
    for (let r = await gen.next(); !r.done; r = await gen.next()) text += r.value;
    expect(text).toBe('Hi' + BACKUP_TUTOR_NOTE);
    expect(calls.map((x) => x.body.model)).toEqual(['openai/gpt-oss-120b', 'openai/gpt-oss-20b']);
  });

});

describe('backup models', () => {
  const daily = () => new Response('{"error":{"message":"Rate limit reached on tokens per day (TPD)"}}', { status: 429 });
  const call = (feature: 'marking' | 'review' | 'ocr' = 'marking') => groqStructured({ feature, schema: Schema, system: 's', content: feature === 'ocr' ? [{ type: 'text', text: 'c' }] : 'c' });

  it('tries the main model, then the backups, each with its own allowance', () => {
    expect(groqModelChain('marking', {})).toEqual(['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b']);
    expect(groqModelChain('review', {})).toEqual(['openai/gpt-oss-20b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-120b']);
    expect(groqModelChain('ocr', {})).toEqual(['qwen/qwen3.8-27b']);
  });

  it('is not used while the main model has allowance', async () => {
    mockFetch(ok('{"score":1,"note":null,"tags":[]}'));
    const r = await call();
    expect(r.backup).toBe(false);
    expect(calls).toHaveLength(1);
  });

  it('switches to a backup when the main model is out for the day, and says so', async () => {
    mockFetch(daily(), ok('{"score":2,"note":null,"tags":[]}'));
    const r = await call();
    expect(r).toMatchObject({ data: { score: 2 }, backup: true });
    expect(calls.map((c) => c.body.model)).toEqual(['openai/gpt-oss-120b', 'openai/gpt-oss-20b']);
  });

  it('works down the whole chain, leaving out settings a model does not take', async () => {
    mockFetch(daily(), daily(), ok('{"score":3,"note":null,"tags":[]}'));
    const r = await call();
    expect(r.backup).toBe(true);
    expect(calls[2].body.model).toBe('qwen/qwen3.8-27b');
    expect(calls[2].body.reasoning_effort).toBeUndefined();
  });

  it('gives the daily message only when every model is out', async () => {
    mockFetch(daily(), daily(), daily());
    await expect(call()).rejects.toThrow(/used up for now/);
    expect(calls).toHaveLength(3);
  });

  it('does not switch models for other errors', async () => {
    mockFetch(new Response('', { status: 401 }));
    await expect(call()).rejects.toThrow(/key was rejected/);
    expect(calls).toHaveLength(1);
  });

  it('has no backup for handwriting', async () => {
    mockFetch(daily());
    await expect(call('ocr')).rejects.toThrow(/used up for now/);
    expect(calls).toHaveLength(1);
  });
});
