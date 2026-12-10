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
/** 'review' is the checking pass on newly written exam sections. */
export type AiFeature = 'exams' | 'review' | 'marking' | 'ocr' | 'tutor';
export type AiProvider = 'anthropic' | 'groq';
type Env = Record<string, string | undefined>;

/**
 * Which AI company to use. AI_PROVIDER=groq or anthropic picks one; otherwise it follows whichever key is set,
 * preferring Claude when both are. Returns null when no key is configured.
 */
export function aiProvider(env: Env = process.env): AiProvider | null {
  const want = env.AI_PROVIDER?.trim().toLowerCase();
  if (want === 'groq') return env.GROQ_API_KEY ? 'groq' : null;
  if (want === 'anthropic' || want === 'claude') return env.ANTHROPIC_API_KEY ? 'anthropic' : null;
  if (env.ANTHROPIC_API_KEY) return 'anthropic';
  if (env.GROQ_API_KEY) return 'groq';
  return null;
}

/**
 * Groq (free tier) models. Override with GROQ_MODEL (all text features) or GROQ_MODEL_<FEATURE>.
 * Handwriting needs a model that can read images.
 */
export const GROQ_TEXT_MODEL = 'openai/gpt-oss-120b';
export const GROQ_VISION_MODEL = 'qwen/qwen3.8-27b';
/** Checking runs on a different model so it draws on a separate free per-minute allowance. */
export const GROQ_REVIEW_MODEL = 'openai/gpt-oss-20b';

export function groqModelFor(feature: AiFeature, env: Env = process.env): string {
  const own = env[`GROQ_MODEL_${feature.toUpperCase()}`]?.trim();
  if (own) return own;
  if (feature === 'ocr') return GROQ_VISION_MODEL;
  if (feature === 'review') return GROQ_REVIEW_MODEL;
  return env.GROQ_MODEL?.trim() || GROQ_TEXT_MODEL;
}

/** GPT-OSS models take a reasoning effort setting; others would reject it. */
export function groqSupportsReasoningEffort(model: string): boolean {
  return model.startsWith('openai/gpt-oss');
}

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

export function modelFor(feature: AiFeature, env: Env = process.env): string {
  const own = resolve(env[`ECONOMIQ_MODEL_${feature.toUpperCase()}`]) ?? (feature === 'review' ? resolve(env.ECONOMIQ_MODEL_EXAMS) : undefined);
  return own ?? resolve(env.ECONOMIQ_MODEL) ?? DEFAULT_MODEL;
}

/** Haiku models have no server-side refusal fallback; sending the field would be rejected. */
export function supportsServerFallback(model: string): boolean {
  return !model.startsWith('claude-haiku');
}

/** The dynamic-filtering web search tool isn't available on Haiku; it uses the basic version. */
export function webSearchToolType(model: string): 'web_search_20260209' | 'web_search_20250305' {
  return model.startsWith('claude-haiku') ? 'web_search_20250305' : 'web_search_20260209';
}

/**
 * Limits on the free Groq plan. Its allowance (8,000 tokens a minute, about 200,000 a day per model) is shared by
 * the whole site, so instead of papers students generate short sets of practice questions. Full 100-mark papers
 * are too large for it and get refused. Sets of 6 questions were measured to finish in under a minute.
 */
export const FREE_PLAN = { maxQuestions: 6, maxMarks: 40 } as const;

/**
 * Models to try in order on the free Groq plan. Each has its own daily allowance, so when one runs out the next
 * takes over (a "backup"). Handwriting has no backup: only the vision model can read photos.
 */
export function groqModelChain(feature: AiFeature, env: Env = process.env): string[] {
  const first = groqModelFor(feature, env);
  if (feature === 'ocr') return [first];
  const backups = feature === 'review' ? [GROQ_VISION_MODEL, GROQ_TEXT_MODEL] : [GROQ_REVIEW_MODEL, GROQ_VISION_MODEL];
  return [...new Set([first, ...backups])];
}
