/**
 * Which Claude model each AI feature uses. Set in the host's environment variables (no code change needed):
 *   ECONOMIQ_MODEL           one model for every feature
 *   ECONOMIQ_MODEL_EXAMS     exam paper generation and checking
 *   ECONOMIQ_MODEL_MARKING   marking answers
 *   ECONOMIQ_MODEL_OCR       reading handwritten / photographed answers
 *   ECONOMIQ_MODEL_TUTOR     AI tutor chat
 * A per-feature value beats ECONOMIQ_MODEL. Accepts "haiku", "sonnet", "opus" or a full model id.
 * Default is the low-cost Haiku model so a free launch stays cheap.
 */
export type AiFeature = 'exams' | 'marking' | 'ocr' | 'tutor';

export const MODEL_ALIASES: Record<string, string> = {
  haiku: 'claude-haiku-5-5',
  sonnet: 'claude-sonnet-5-5',
  opus: 'claude-opus-5-5',
};
export const DEFAULT_MODEL = MODEL_ALIASES.haiku;

function resolve(value: string | undefined): string | undefined {
  const v = value?.trim();
  if (!v) return undefined;
  return MODEL_ALIASES[v.toLowerCase()] ?? v;
}

export function modelFor(feature: AiFeature, env: Record<string, string | undefined> = process.env): string {
  return resolve(env[`ECONOMIQ_MODEL_${feature.toUpperCase()}`]) ?? resolve(env.ECONOMIQ_MODEL) ?? DEFAULT_MODEL;
}

/** Haiku models have no server-side refusal fallback; sending the field would be rejected. */
export function supportsServerFallback(model: string): boolean {
  return !model.startsWith('claude-haiku');
}

/** The dynamic-filtering web search tool isn't available on Haiku; it uses the basic version. */
export function webSearchToolType(model: string): 'web_search_20260209' | 'web_search_20250305' {
  return model.startsWith('claude-haiku') ? 'web_search_20250305' : 'web_search_20260209';
}
