'use client';
import Link from 'next/link';
import { useUser } from '@/components/shell/user-context';
import { useOverview } from '@/components/progress/use-overview';
import { ActivityHeatmap, CoverageBars, ScoreTrend, StatTile, THEME_NAMES } from '@/components/progress/charts';
import { DemoBanner } from '@/components/progress/demo-banner';
import { Card, Notice, PageHeader } from '@/components/ui/primitives';
import { CATEGORY_LABEL } from '@/lib/analytics';
import { cn } from '@/lib/utils';

const AO = [
  { k: 'ao1', label: 'AO1 Knowledge' }, { k: 'ao2', label: 'AO2 Application' },
  { k: 'ao3', label: 'AO3 Analysis' }, { k: 'ao4', label: 'AO4 Evaluation' },
];
const STATUS_CLS: Record<string, string> = { confident: 'bg-mint-400', revised: 'bg-cyan-400', learning: 'bg-amber-400/70', not_started: 'bg-white/[0.07]' };

export default function ProgressPage() {
  useUser();
  const { data, error } = useOverview();
  return (
    <div>
      <PageHeader eyebrow="Progress" title="Your analytics" description="Every figure here comes from your own revision, flashcards and marked papers. Nothing is estimated or padded."
        actions={<Link href="/progress/mistakes" className="rounded-full bg-white/[0.06] px-4 py-2 text-sm text-ink-200 hover:bg-white/10">Mistake bank</Link>} />
      {error && <Notice tone="error" title="Couldn't load your analytics">{error}</Notice>}
      {!data && !error && <div className="card h-64 animate-pulse" aria-busy="true" />}
      {data && (
        <>
          {data.isDemo && <DemoBanner />}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Average paper score" value={data.totals.averagePct === null ? '—' : `${data.totals.averagePct}%`} sub={`${data.totals.papersMarked} marked paper${data.totals.papersMarked === 1 ? '' : 's'}`} />
            <StatTile label="Topics revised" value={`${data.totals.done}/${data.totals.topics}`} />
            <StatTile label="Open mistakes" value={data.totals.openMistakes} href="/progress/mistakes" />
            <StatTile label="Study streak" value={data.streak} sub="consecutive days" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Card><h2 className="mb-3 text-lg font-semibold text-white">Paper scores over time</h2><ScoreTrend points={data.history} /></Card>
            <Card>
              <h2 className="text-lg font-semibold text-white">Assessment objectives</h2>
              <p className="mt-1 text-xs text-ink-400">Marks awarded out of marks available across all marked papers.</p>
              <div className="mt-4 space-y-3.5">
                {AO.map(({ k, label }) => {
                  const a = data.ao.awarded[k] ?? 0, m = data.ao.max[k] ?? 0;
                  const pct = m ? Math.round((a / m) * 100) : 0;
                  return (
                    <div key={k}>
                      <div className="mb-1 flex justify-between text-xs"><span className="text-ink-200">{label}</span><span className="font-mono text-ink-400">{m ? `${a}/${m} · ${pct}%` : 'no data yet'}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]" role="img" aria-label={`${label}: ${m ? `${pct}%` : 'no data'}`}><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-400" style={{ width: `${pct}%` }} /></div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card><h2 className="mb-4 text-lg font-semibold text-white">Specification coverage</h2><CoverageBars coverage={data.coverage} /></Card>
            <Card><h2 className="mb-4 text-lg font-semibold text-white">Study activity</h2><ActivityHeatmap days={data.activity} /></Card>
          </div>

          <Card className="mt-6">
            <h2 className="text-lg font-semibold text-white">Marks lost by mistake type</h2>
            {Object.keys(data.mistakeByCat).length === 0 ? <p className="mt-2 text-sm text-ink-400">No open mistakes. They appear here after a paper is marked.</p> : (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {Object.entries(data.mistakeByCat).sort((a, b) => b[1].marks - a[1].marks).map(([cat, v]) => (
                  <li key={cat}><Link href={`/progress/mistakes?category=${cat}`} className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3.5 py-2.5 text-sm hover:bg-white/[0.06]"><span className="text-ink-200">{CATEGORY_LABEL[cat] ?? cat}</span><span className="font-mono text-ink-400">{v.marks} marks · {v.count}×</span></Link></li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="mt-6">
            <h2 className="text-lg font-semibold text-white">Topic mastery</h2>
            <p className="mt-1 text-xs text-ink-400">Revision status for every 9EC0 topic, with your exam score where you&apos;ve answered questions on it.</p>
            {[1, 2, 3, 4].map((th) => (
              <div key={th} className="mt-5">
                <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-400">Theme {th} · {THEME_NAMES[th]}</h3>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {data.topicMastery.filter((t) => t.theme === th).map((t) => {
                    const pct = t.exam && t.exam.max ? Math.round((t.exam.awarded / t.exam.max) * 100) : null;
                    return (
                      <li key={t.code}>
                        <Link href={`/revision/${t.slug}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-white/[0.04]">
                          <span className={cn('size-2.5 shrink-0 rounded-full', STATUS_CLS[t.status] ?? STATUS_CLS.not_started)} aria-label={t.status.replace('_', ' ')} />
                          <span className="font-mono text-xs text-ink-400">{t.code}</span>
                          <span className="min-w-0 flex-1 truncate text-ink-200">{t.title}</span>
                          {pct !== null && <span className={cn('font-mono text-xs', pct >= 70 ? 'text-mint-400' : pct >= 50 ? 'text-amber-400' : 'text-rose-400')}>{pct}%</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}
