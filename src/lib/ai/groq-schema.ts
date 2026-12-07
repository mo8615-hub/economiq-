import { z } from 'zod';

/**
 * Turns a Zod schema into a JSON Schema that Groq's strict structured-output mode accepts:
 * every object lists all its properties as required and forbids extra ones, and keywords strict
 * mode doesn't support (numeric bounds, $schema) are removed. Validation still happens with Zod afterwards.
 */
export function strictJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const out = clean(z.toJSONSchema(schema)) as Record<string, unknown>;
  delete out.$schema;
  return out;
}

const DROP = new Set(['minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'minLength', 'maxLength', 'minItems', 'maxItems', 'pattern', 'format']);

function clean(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(clean);
  if (!node || typeof node !== 'object') return node;
  const o: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) if (!DROP.has(k)) o[k] = clean(v);
  if (o.type === 'object' && o.properties && typeof o.properties === 'object') {
    o.required = Object.keys(o.properties);
    o.additionalProperties = false;
  }
  return o;
}

/** Content blocks the app builds (Anthropic shape) converted to OpenAI-compatible message parts for Groq. */
export type InBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; source: { type: 'base64'; media_type: string; data: string } }
  | { type: 'document'; source: { type: 'base64'; media_type: string; data: string } };

export type GroqPart = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };

export class UnsupportedContentError extends Error {}

export function toGroqContent(content: string | readonly unknown[]): string | GroqPart[] {
  if (typeof content === 'string') return content;
  return (content as InBlock[]).map((b): GroqPart => {
    if (b.type === 'text') return { type: 'text', text: b.text };
    if (b.type === 'image') return { type: 'image_url', image_url: { url: `data:${b.source.media_type};base64,${b.source.data}` } };
    throw new UnsupportedContentError('PDF files can’t be read with the free AI. Please upload photos of the pages instead.');
  });
}

/** Seconds to wait from a Groq 429 response, capped so a request never hangs for long. */
export function retryAfterSeconds(headers: Headers, cap = 20): number | null {
  const raw = headers.get('retry-after');
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return n <= cap ? n : null;
}
