import { z } from 'zod';

/** Shared (client + server) definition of the editable profile preferences. */
export const EXAM_YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'] as const;
export const DIFFICULTIES = ['foundation', 'standard', 'challenging', 'advanced'] as const;
export const REVISION_LEVELS = ['simple', 'standard', 'advanced'] as const;

export const PreferencesSchema = z
  .object({
    examYear: z.enum(EXAM_YEARS, { message: 'Choose an exam year between 2025 and 2030.' }),
    defaultDifficulty: z.enum(DIFFICULTIES, { message: 'Choose a valid difficulty.' }),
    revisionLevel: z.enum(REVISION_LEVELS, { message: 'Choose a valid revision depth.' }),
    reducedMotion: z.boolean(),
    dailyGoalMinutes: z.number().int('Daily goal must be a whole number of minutes.').min(10, 'Daily goal must be at least 10 minutes.').max(240, 'Daily goal must be 240 minutes or less.'),
  })
  .partial()
  .strict();

export type ProfilePreferences = z.infer<typeof PreferencesSchema>;

export const AccountPatchSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Choose a display name.').max(40, 'Keep your display name under 40 characters.').optional(),
    preferences: PreferencesSchema.optional(),
  })
  .strict();

export type AccountData = {
  profile: { id: string; email: string; displayName: string; examYear: string | null; plan: 'free' | 'premium'; isDemo: boolean; createdAt: string };
  preferences: ProfilePreferences & Record<string, unknown>;
  usage: Record<'paper' | 'marking' | 'tutor' | 'ocr', { used: number; limit: number }>;
  counts: { papers: number; attempts: number; flashcardReviews: number; mistakes: number };
};
