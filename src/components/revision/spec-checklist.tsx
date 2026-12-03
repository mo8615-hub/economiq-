'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Star, ChevronDown, Layers, Activity, CheckCircle2, Circle, CircleDot } from 'lucide-react';
import { cn, pct } from '@/lib/utils';
import { Badge, Progress } from '@/components/ui/primitives';
import { useTopicProgress, type TopicStatus } from './use-progress';
import type { SpecTheme } from '@/content/types';

const STATUS: Record<TopicStatus | 'none', { label: string; cls: string; Icon: typeof Circle }> = {
  none: { label: 'Not started', cls: 'text-ink-400', Icon: Circle },
  learning: { label: 'Learning', cls: 'text-amber-400', Icon: CircleDot },
  revised: { label: 'Revised', cls: 'text-cyan-300', Icon: CircleDot },
  confident: { label: 'Confident', cls: 'text-mint-400', Icon: CheckCircle2 },
};

export function SpecChecklist({ themes }: { themes: SpecTheme[] }) {
  const { progress, bookmarks } = useTopicProgress();
  const [paper, setPaper] = useState<0 | 1 | 2 | 3>(0);
  const [q, setQ] = useState('');
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [open, setOpen] = useState<Set<number>>(new Set([1]));

  const visibleThemes = useMemo(() => themes.filter((t) => paper === 0 || t.papers.includes(paper)), [themes, paper]);
  const allCodes = visibleThemes.flatMap((t) => t.sections.flatMap((s) => s.subtopics.map((x) => x.code)));
  const done = allCodes.filter((c) => ['revised', 'confident'].includes(progress?.get(c)?.status ?? '')).length;
  const query = q.trim().toLowerCase();

  return (
    <div>
      <div className="card mb-6 grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-ink-300">{paper === 0 ? 'Whole specification' : `Paper ${paper} content`}</p>
            <p className="font-mono text-sm text-white">{progress ? `${done}/${allCodes.length}` : '—'}</p>
          </div>
          <Progress label="Topics complete" value={pct(done, allCodes.length)} className="mt-2" />
          <p className="mt-2 text-xs text-ink-400">Topics count as complete when you mark them revised or confident, or have studied all five sections.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/revision/flashcards" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white hover:bg-white/10"><Layers className="size-4" /> Flashcards</Link>
          <Link href="/revision/diagrams" className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white hover:bg-white/10"><Activity className="size-4" /> Diagrams</Link>
        </div>
      </div>

      <div className="sticky top-[calc(3.5rem+var(--safe-top))] z-20 -mx-4 mb-4 bg-ink-950/80 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:px-0 lg:top-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex gap-1 overflow-x-auto rounded-full bg-white/5 p-1 text-sm" role="group" aria-label="Filter by paper">
            {([0, 1, 2, 3] as const).map((p) => (
              <button key={p} aria-pressed={paper === p} onClick={() => setPaper(p)} className={cn('relative whitespace-nowrap rounded-full px-3.5 py-1.5 transition', paper === p ? 'text-ink-950' : 'text-ink-300 hover:text-white')}>
                {paper === p && <motion.span layoutId="paper-pill" className="absolute inset-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative">{p === 0 ? 'All' : `Paper ${p}`}</span>
              </button>
            ))}
          </div>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics, e.g. elasticity" aria-label="Search topics" className="w-full rounded-full border border-white/10 bg-white/[0.03] py-2 pl-10 pr-4 text-white placeholder:text-ink-400 outline-none focus:border-brand-400/60" />
          </div>
          <button onClick={() => setOnlyBookmarks((v) => !v)} aria-pressed={onlyBookmarks} className={cn('inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-sm ring-1', onlyBookmarks ? 'bg-amber-400/10 text-amber-400 ring-amber-400/30' : 'text-ink-300 ring-white/10 hover:text-white')}>
            <Star className="size-4" /> Saved
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {visibleThemes.map((t) => {
          const codes = t.sections.flatMap((s) => s.subtopics.map((x) => x.code));
          const tDone = codes.filter((c) => ['revised', 'confident'].includes(progress?.get(c)?.status ?? '')).length;
          const isOpen = open.has(t.id) || !!query || onlyBookmarks;
          return (
            <section key={t.id} className="card overflow-hidden p-0" aria-labelledby={`theme-${t.id}`}>
              <button onClick={() => setOpen((o) => { const n = new Set(o); if (n.has(t.id)) n.delete(t.id); else n.add(t.id); return n; })} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-5 text-left">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/25 to-cyan-400/10 font-mono text-sm text-white ring-1 ring-white/10">T{t.id}</span>
                <span className="min-w-0 flex-1">
                  <span id={`theme-${t.id}`} className="block font-semibold text-white">{t.title}</span>
                  <span className="mt-1 flex items-center gap-3 text-xs text-ink-400"><span>Papers {t.papers.join(' & ')}</span><span>{tDone}/{codes.length} complete</span></span>
                </span>
                <ChevronDown className={cn('size-5 shrink-0 text-ink-400 transition-transform', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <div className="border-t hairline px-2 pb-3 sm:px-3">
                  {t.sections.map((s) => {
                    const items = s.subtopics.filter((st) => (!query || `${st.code} ${st.title} ${s.title}`.toLowerCase().includes(query)) && (!onlyBookmarks || bookmarks.has(st.code)));
                    if (!items.length) return null;
                    return (
                      <div key={s.code} className="pt-3">
                        <p className="px-3 pb-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-400">{s.code} {s.title}</p>
                        <ul>
                          {items.map((st) => {
                            const p = progress?.get(st.code);
                            const S = STATUS[p?.status ?? 'none'];
                            return (
                              <li key={st.code}>
                                <Link href={`/revision/${st.slug}`} className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/[0.04]">
                                  <S.Icon className={cn('size-[18px] shrink-0', S.cls)} aria-label={S.label} />
                                  <span className="w-12 shrink-0 font-mono text-xs text-ink-400">{st.code}</span>
                                  <span className="min-w-0 flex-1 text-[15px] text-ink-100 group-hover:text-white">{st.title}</span>
                                  {bookmarks.has(st.code) && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" aria-label="Saved" />}
                                  {p && <span className="hidden text-xs text-ink-400 sm:inline">{p.sectionsViewed.length}/5</span>}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-ink-400">Topic codes and titles follow the Pearson Edexcel A level Economics A specification (Issue 2). <Badge className="ml-1">9EC0</Badge></p>
    </div>
  );
}
