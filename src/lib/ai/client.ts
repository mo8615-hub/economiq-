import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';

import { aiProvider, modelFor, supportsServerFallback, FREE_PLAN, type AiFeature } from './models';

/** Request fields for server-side refusal fallbacks, only on models that support them. */
export function fallbackFields(model: string) {
  return supportsServerFallback(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {};
}

/**
 * Test-only fixture mode: exercises the full pipeline (validation, storage, UI) without calling the API.
 * It requires BOTH flags so it can never switch on by accident, and the UI shows a TEST MODE banner.
 */
export const fixtureMode = () => process.env.AI_FIXTURES === '1' && process.env.E2E_TEST === '1';
export const aiConfigured = () => aiProvider() !== null || fixtureMode();
/** Limits that apply on the free Groq plan, or null when they don't. */
export const freePlan = () => (!fixtureMode() && aiProvider() === 'groq' ? FREE_PLAN : null);
/** Live web search for the tutor only works with Claude. */
export const aiWebSearchAvailable = () => aiProvider() === 'anthropic';

export class AiUnavailableError extends Error {
  constructor() {
    super('AI features are not configured on this server yet (no AI key set).');
  }
}
export class AiOutputError extends Error {
  /** fatal: retrying soon won't help (e.g. daily allowance used up, key rejected). */
  constructor(message: string, readonly fatal = false) {
    super(message);
  }
}

let client: Anthropic | null = null;
export function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) throw new AiUnavailableError();
  client ??= new Anthropic({ maxRetries: 3, timeout: 10 * 60_000 });
  return client;
}

export type Usage = { inputTokens: number; outputTokens: number };

/**
 * One structured-output call. Uses server-side refusal fallbacks (beta) and validates the parsed result
 * against the Zod schema. Throws AiOutputError on refusal, truncation or schema mismatch.
 */
export async function structured<S extends z.ZodType>(opts: {
  feature: AiFeature;
  schema: S;
  system: string;
  content: Anthropic.Beta.BetaContentBlockParam[] | string;
  effort?: 'low' | 'medium' | 'high';
  maxTokens?: number;
}): Promise<{ data: z.infer<S>; usage: Usage; backup?: boolean }> {
  if (aiProvider() === 'groq') {
    const { groqStructured } = await import('./groq');
    return groqStructured(opts);
  }
  const model = modelFor(opts.feature);
  const res = await getClient().beta.messages.parse({
    model,
    max_tokens: opts.maxTokens ?? 16000,
    ...fallbackFields(model),
    system: opts.system,
    messages: [{ role: 'user', content: opts.content }],
    output_config: { effort: opts.effort ?? 'medium', format: betaZodOutputFormat(opts.schema) },
  });
  if (res.stop_reason === 'refusal') throw new AiOutputError('The AI declined this request. Please adjust it and try again.');
  if (res.stop_reason === 'max_tokens') throw new AiOutputError('The AI response was too long and was cut off.');
  const parsed = opts.schema.safeParse(res.parsed_output);
  if (!parsed.success) throw new AiOutputError('The AI returned output in an unexpected format.');
  return { data: parsed.data, usage: { inputTokens: res.usage.input_tokens, outputTokens: res.usage.output_tokens } };
}
