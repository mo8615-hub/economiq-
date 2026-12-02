import { clsx, type ClassValue } from 'clsx';
export const cn = (...c: ClassValue[]) => clsx(c);
export const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);
export function timeAgo(d: string | Date) {
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  const dd = Math.round(h / 24); if (dd < 30) return `${dd} day${dd > 1 ? 's' : ''} ago`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
/** Edexcel-style indicative grade boundaries are NOT published as fixed; this is a rough guide only. */
export function roughGrade(p: number) {
  if (p >= 80) return 'A*'; if (p >= 70) return 'A'; if (p >= 60) return 'B'; if (p >= 50) return 'C'; if (p >= 40) return 'D'; if (p >= 30) return 'E'; return 'U';
}
