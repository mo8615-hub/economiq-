/** SM-2 style scheduling. grade: 0 = again, 1 = hard, 2 = good, 3 = easy. Pure and unit-testable. */
export type CardState = { ease: number; intervalDays: number; reps: number; lapses: number };
export function schedule(prev: CardState, grade: 0 | 1 | 2 | 3, now = new Date()): CardState & { dueAt: Date } {
  let { ease, intervalDays, reps, lapses } = prev;
  if (grade === 0) {
    reps = 0;
    lapses += 1;
    intervalDays = 0; // see again this session (10 minutes)
    ease = Math.max(1.3, ease - 0.2);
  } else {
    reps += 1;
    if (reps === 1) intervalDays = grade === 3 ? 3 : 1;
    else if (reps === 2) intervalDays = grade === 1 ? 2 : grade === 3 ? 7 : 4;
    else intervalDays = Math.round(intervalDays * (grade === 1 ? 1.2 : grade === 3 ? ease * 1.3 : ease));
    ease = Math.max(1.3, ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0));
  }
  const dueAt = new Date(now.getTime() + (intervalDays === 0 ? 10 * 60_000 : intervalDays * 864e5));
  return { ease, intervalDays, reps, lapses, dueAt };
}
