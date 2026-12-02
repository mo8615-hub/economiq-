/** Shared animation timings so motion feels consistent everywhere. */
export const EASE = [0.16, 1, 0.3, 1] as const;
export const DUR = { fast: 0.18, base: 0.35, slow: 0.7 } as const;
export const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE } },
};
export const stagger = (s = 0.06) => ({ hidden: {}, show: { transition: { staggerChildren: s } } });
