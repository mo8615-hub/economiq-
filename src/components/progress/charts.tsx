'use client';
import Link from 'next/link';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export type Overview = {
  isDemo: boolean;
  coverage: { theme: number; total: number; learning: number; revised: number; confident: number }[];
  totals: { topics: number; started: number; done: number; flashcards: { total: number; reviewed: number; due: number }; papersMarked: number; averagePct: number | null; openMistakes: number };
  ao: { awarded: Record<string, number>; max: Record<string, number> };
  history: { id: string; paperId: string; title: string; kind: string; score: number; max: number; pct: number; at: string }[];
  topicMastery: { code: string; title: string; slug: string; theme: number; status: string; exam: { awarded: number; max: number } | null }[];
  mistakeByCat: Record<string, { count: number; marks: number }>;
  streak: number;
  activity: { day: string; count: number }[];
  recommendations: { kind: string; title: string; reason: string; href: string; topicCode?: string }[];
};

export const THEME_NAMES: Record<number, string> = { 1: 'Markets & market failure', 2: 'UK economy', 3: 'Business behaviour', 4: 'Global perspective' };

export function StatTile({ label, value, sub, href }: { label: string; value: React.ReactNode; sub?: React.ReactNode; href?: string }) {
  const body = (
    <>
      <p className="text-xs text-ink-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-white">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-400">{sub}</p>}
    </>
  );
  return href ? <Link href={href} className="card block p-4 transition hover:bg-white/[0.05]">{body}</Link> : <div className="card p-4">{body}</div>;
}

/** 12-week activity heatmap, Monday-first columns. */
export function ActivityHeatmap({ days }: { days: { day: string; count: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const first = new Date(days[0]?.day + 'T12:00:00Z');
  const pad = (first.getUTCDay() + 6) % 7; // Monday = 0
  const cells = [...Array(pad).fill(null), ...days];
  const weeks: (typeof days[number] | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const active = days.filter((d) => d.count > 0).length;
  return (
    <div>
      <div className="flex gap-[3px] overflow-x-auto pb-1" role="img" aria-label={`Study activity: active on ${active} of the last ${days.length} days`}>
        {weeks.map((w, i) => (
          <div key={i} className="flex flex-col gap-[3px]">
            {w.map((d, j) => (
              <span key={j} title={d ? `${d.day}: ${d.count} activit${d.count === 1 ? 'y' : 'ies'}` : undefined}
                className={cn('size-3 rounded-[3px] sm:size-3.5', !d ? 'bg-transparent' : d.count === 0 ? 'bg-white/[0.05]' : '')}
                style={d && d.count > 0 ? { background: `rgba(124,92,255,${0.25 + 0.75 * (d.count / max)})` } : undefined} />
            ))}
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-400">Active on {active} of the last {days.length} days</p>
    </div>
  );
}

/** Line chart of paper percentages over time. */
export function ScoreTrend({ points }: { points: { pct: number; title: string; at: string }[] }) {
  const W = 600, H = 180, P = 24;
  if (points.length < 2) return <p className="py-8 text-center text-sm text-ink-400">Your score trend appears after two marked papers.</p>;
  const x = (i: number) => P + (i / (points.length - 1)) * (W - 2 * P);
  const y = (p: number) => H - P - (p / 100) * (H - 2 * P);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.pct)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Score trend: ${points.map((p) => `${p.pct}%`).join(', ')}`}>
      <defs>
        <linearGradient id="trend" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#7c5cff" stopOpacity=".35" /><stop offset="1" stopColor="#7c5cff" stopOpacity="0" /></linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((g) => <g key={g}><line x1={P} x2={W - P} y1={y(g)} y2={y(g)} stroke="rgba(255,255,255,.06)" /><text x={4} y={y(g) + 4} fill="#7d8497" fontSize="10">{g}</text></g>)}
      <path d={`${d} L${x(points.length - 1)},${H - P} L${x(0)},${H - P} Z`} fill="url(#trend)" />
      <motion.path d={d} fill="none" stroke="#a594ff" strokeWidth="2.5" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
      {points.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.pct)} r="4" fill="#05060a" stroke="#22d3ee" strokeWidth="2"><title>{`${p.title}: ${p.pct}%`}</title></circle>)}
    </svg>
  );
}

export function CoverageBars({ coverage }: { coverage: Overview['coverage'] }) {
  return (
    <div className="space-y-3">
      {coverage.map((c) => (
        <div key={c.theme}>
          <div className="mb-1 flex justify-between text-xs"><span className="text-ink-200">T{c.theme} {THEME_NAMES[c.theme]}</span><span className="font-mono text-ink-400">{c.revised + c.confident}/{c.total}</span></div>
          <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.06]" role="img" aria-label={`Theme ${c.theme}: ${c.confident} confident, ${c.revised} revised, ${c.learning} learning of ${c.total}`}>
            <span className="bg-mint-400" style={{ width: `${(c.confident / c.total) * 100}%` }} />
            <span className="bg-cyan-400" style={{ width: `${(c.revised / c.total) * 100}%` }} />
            <span className="bg-amber-400/70" style={{ width: `${(c.learning / c.total) * 100}%` }} />
          </div>
        </div>
      ))}
      <div className="flex gap-4 pt-1 text-[11px] text-ink-400">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-mint-400" />Confident</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-cyan-400" />Revised</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-400/70" />Learning</span>
      </div>
    </div>
  );
}
