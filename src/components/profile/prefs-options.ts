/** Option lists for the profile preferences. Kept free of zod so the client form doesn't ship the validator. */
export const EXAM_YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'] as const;
export const DIFFICULTIES = ['foundation', 'standard', 'challenging', 'advanced'] as const;
export const REVISION_LEVELS = ['simple', 'standard', 'advanced'] as const;
