'use client';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Brain, FileText, Flame, Layers, MessageSquareText, Target } from 'lucide-react';
import { useUser } from '@/components/shell/user-context';
import { useOverview } from '@/components/progress/use-overview';
import { ActivityHeatmap, CoverageBars, StatTile } from '@/components/progress/charts';
import { DemoBanner } from '@/components/progress/demo-banner';
import { Card, Notice } from '@/components/ui/primitives';

const REC_ICON: Record<string, React.ElementType> = { 'exam-weak': Target, mistake: Brain, flashcards: Layers, 'first-paper': FileText, 'not-started': BookOpen, 'revise-again': BookOpen };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function HomePage() {
  const user = useUser();
  const { data, error } = useOverview();
  const first = user.displayName.split(' ')[0];

  return (
    <div>
      <header className="mb-6 sm:mb-8">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-brand-300">Dashboard</p>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-white sm:text-4xl" suppressHydrationWarning>{greeting()}, {first}</h1>
        <p className="mt-2 text-[15px] text-ink-300">Here&apos;s where your 9EC0 revision stands, based only on what you&apos;ve done in ECONOMIQ.</p>
      </header>

      {error && <Notice tone="error" title="Couldn't load your progress">{error}</Notice>}
      {!data && !error && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">{[0, 1, 2, 3].map((i) => <div key={i} className="card h-24 animate-pulse" />)}</div>}

      {data && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          {data.isDemo && <DemoBanner />}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Study streak" value={<span className="flex items-center gap-1.5">{data.streak}<Flame className="size-5 text-amber-400" aria-hidden /></span>} sub={data.streak === 1 ? 'day' : 'days in a row'} href="/progress" />
            <StatTile label="Topics revised" value={`${data.totals.done}/${data.totals.topics}`} sub={`${data.totals.started} started`} href="/revision" />
            <StatTile label="Papers marked" value={data.totals.papersMarked} sub={data.totals.averagePct === null ? 'No marked papers yet' : `Average ${data.totals.averagePct}%`} href="/exams" />
            <StatTile label="Flashcards due" value={data.totals.flashcards.due} sub={`${data.totals.flashcards.reviewed} of ${data.totals.flashcards.total} seen`} href="/revision/flashcards" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Card>
              <h2 className="text-lg font-semibold text-white">What to do next</h2>
              <p className="mt-1 text-sm text-ink-400">Recommendations from your marked papers, mistakes and revision progress.</p>
              <ul className="mt-4 space-y-2">
                {data.recommendations.length === 0 && <li className="text-sm text-ink-400">You&apos;re all caught up. Try a mock series to test yourself under exam conditions.</li>}
                {data.recommendations.map((r, i) => {
                  const Icon = REC_ICON[r.kind] ?? Target;
                  return (
                    <li key={i}>
                      <Link href={r.href} className="group flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3.5 transition hover:border-brand-500/40 hover:bg-brand-500/[0.06]">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-300"><Icon className="size-4" aria-hidden /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-white">{r.title}</span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">{r.reason}</span>
                        </span>
                        <ArrowRight className="mt-2 size-4 shrink-0 text-ink-500 transition group-hover:translate-x-0.5 group-hover:text-brand-300" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>

            <div className="space-y-6">
              <Card>
                <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold text-white">Specification coverage</h2><Link href="/revision" className="text-xs text-brand-300 hover:underline">Checklist</Link></div>
                <CoverageBars coverage={data.coverage} />
              </Card>
              <Card>
                <h2 className="mb-4 text-lg font-semibold text-white">Last 12 weeks</h2>
                <ActivityHeatmap days={data.activity} />
              </Card>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Card>
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold text-white">Recent papers</h2><Link href="/progress" className="text-xs text-brand-300 hover:underline">All analytics</Link></div>
              {data.history.length === 0 ? (
                <p className="text-sm text-ink-400">No marked papers yet. <Link href="/exams/new" className="text-brand-300 hover:underline">Generate your first practice paper</Link>.</p>
              ) : (
                <ul className="divide-y divide-white/[0.06]">
                  {data.history.slice(-4).reverse().map((h) => (
                    <li key={h.id}>
                      <Link href={`/exams/attempt/${h.id}/results`} className="flex items-center justify-between gap-3 py-3 hover:text-white">
                        <span className="min-w-0 truncate text-sm text-ink-200">{h.title}</span>
                        <span className="shrink-0 font-mono text-sm text-white">{h.score}/{h.max} <span className="text-ink-400">({h.pct}%)</span></span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card className="flex flex-col justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Stuck on something?</h2>
                <p className="mt-1 text-sm text-ink-400">Ask the AI tutor to explain a concept, plan an essay or check a chain of analysis.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/tutor" className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-400"><MessageSquareText className="size-4" aria-hidden />Ask the tutor</Link>
                <Link href="/progress/mistakes" className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2 text-sm text-ink-200 hover:bg-white/10"><Brain className="size-4" aria-hidden />Mistake bank ({data.totals.openMistakes})</Link>
              </div>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}
