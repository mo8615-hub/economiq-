/**
 * Feature flags and usage limits. Everything core is free at launch; limits exist only to protect the
 * service from abuse and keep AI costs predictable. Override any value with environment variables.
 * Future premium tiers can raise limits per plan without code changes elsewhere.
 */
export type Plan = 'free' | 'premium';

const num = (v: string | undefined, d: number) => (v && !Number.isNaN(Number(v)) ? Number(v) : d);

export const LIMITS: Record<Plan, { papersPerDay: number; markingsPerDay: number; tutorMessagesPerDay: number; ocrPerDay: number; savedPapers: number }> = {
  free: {
    papersPerDay: num(process.env.LIMIT_FREE_PAPERS_PER_DAY, 5),
    markingsPerDay: num(process.env.LIMIT_FREE_MARKINGS_PER_DAY, 8),
    tutorMessagesPerDay: num(process.env.LIMIT_FREE_TUTOR_PER_DAY, 60),
    ocrPerDay: num(process.env.LIMIT_FREE_OCR_PER_DAY, 20),
    savedPapers: num(process.env.LIMIT_FREE_SAVED_PAPERS, 100),
  },
  premium: { papersPerDay: 25, markingsPerDay: 40, tutorMessagesPerDay: 300, ocrPerDay: 100, savedPapers: 1000 },
};

export const FEATURES = {
  /** Payments are not part of the free launch. Keep false until a billing provider is integrated. */
  payments: false,
  premiumPlans: false,
  /** Lets the tutor search a short allow-list of official economic sources (ONS, BoE, OBR...). */
  tutorWebSearch: process.env.FEATURE_TUTOR_WEB_SEARCH !== 'false',
  handwritingOcr: true,
  pdfUpload: true,
} as const;

/**
 * Per-student daily limits while the site runs on the free Groq AI plan (its daily allowance is shared by
 * everyone, so these are lower). Sized for about 30 students: roughly one question set plus its marking each,
 * with headroom because not everyone revises every day. Override with the same LIMIT_FREE_* variables.
 */
export const FREE_AI_LIMITS: (typeof LIMITS)['free'] = {
  papersPerDay: num(process.env.LIMIT_FREE_PAPERS_PER_DAY, 2),
  markingsPerDay: num(process.env.LIMIT_FREE_MARKINGS_PER_DAY, 2),
  tutorMessagesPerDay: num(process.env.LIMIT_FREE_TUTOR_PER_DAY, 15),
  ocrPerDay: num(process.env.LIMIT_FREE_OCR_PER_DAY, 5),
  savedPapers: num(process.env.LIMIT_FREE_SAVED_PAPERS, 100),
};

export type UsageKind = 'paper' | 'marking' | 'tutor' | 'ocr';
export const LIMIT_KEY: Record<UsageKind, keyof (typeof LIMITS)['free']> = {
  paper: 'papersPerDay',
  marking: 'markingsPerDay',
  tutor: 'tutorMessagesPerDay',
  ocr: 'ocrPerDay',
};
