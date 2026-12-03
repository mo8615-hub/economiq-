'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Sparkles, Layers } from 'lucide-react';
import { api } from '@/lib/fetcher';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge, EmptyState, Notice, Progress, Skeleton } from '@/components/ui/primitives';
import { SPEC_THEMES } from '@/content/spec';

type CardT = { id: string; front: string; back: string; topicCode: string; topicTitle: string; isNew: boolean };
type Stats = { total: number; poolSize: number; due: number; unseen: number; seen: number; mastered: number };
const GRADES = [
  { g: 0, label: 'Again', hint: '10 min', cls: 'ring-rose-400/40 text-rose-400 hover:bg-rose-400/10' },
  { g: 1, label: 'Hard', hint: 'soon', cls: 'ring-amber-400/40 text-amber-400 hover:bg-amber-400/10' },
  { g: 2, label: 'Good', hint: 'later', cls: 'ring-cyan-400/40 text-cyan-300 hover:bg-cyan-400/10' },
  { g: 3, label: 'Easy', hint: 'much later', cls: 'ring-mint-400/40 text-mint-400 hover:bg-mint-400/10' },
] as const;

export function FlashcardTrainer() {
  const sp = useSearchParams();
  const [scope, setScope] = useState<{ topic?: string; theme?: string }>(() => ({ topic: sp.get('topic') ?? undefined, theme: sp.get('theme') ?? undefined }));
  const [queue, setQueue] = useState<CardT[] | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const refocus = useRef(false);

  const [reloadKey, setReloadKey] = useState(0);
  /** Resets the session; called from event handlers so the effect below only fetches. */
  const restart = useCallback((next?: { topic?: string; theme?: string }) => {
    setQueue(null);
    setI(0);
    setFlipped(false);
    setError(null);
    if (next) setScope(next);
    else setReloadKey((k) => k + 1);
  }, []);
  useEffect(() => {
    let alive = true; // ignore responses for a scope the student has already left
    const qs = new URLSearchParams({ ...(scope.topic ? { topic: scope.topic } : {}), ...(scope.theme ? { theme: scope.theme } : {}) });
    api<{ queue: CardT[]; stats: Stats }>(`/api/flashcards?${qs}`)
      .then((d) => { if (alive) { setQueue(d.queue); setStats(d.stats); } })
      .catch((e) => { if (alive) { setError((e as Error).message); setQueue([]); } });
    return () => { alive = false; };
  }, [scope, reloadKey]);

  const card = queue?.[i];
  const grade = async (g: 0 | 1 | 2 | 3) => {
    if (!card) return;
    setFlipped(false);
    setReviewed((r) => r + 1);
    // The rating buttons disable themselves once the next card shows, so move keyboard focus onto that card.
    refocus.current = document.activeElement?.closest('[data-grade]') != null;
    // "Again" cards return to the end of this session's queue.
    if (g === 0) setQueue((q) => (q ? [...q, card] : q));
    setI((v) => v + 1);
    api('/api/flashcards', { method: 'POST', json: { cardId: card.id, grade: g } }).catch((e) => setError((e as Error).message));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      // Never hijack typing.
      if (t?.closest('input, textarea, select, [contenteditable="true"]')) return;
      // A focused button or link handles Space itself (the card button flips on its own click), so handling it
      // here too would double-fire. Digit shortcuts still work wherever focus is.
      if (e.key === ' ') {
        if (t?.closest('button, a')) return;
        e.preventDefault();
        setFlipped((f) => !f);
      }
      if (flipped && ['1', '2', '3', '4'].includes(e.key)) grade((Number(e.key) - 1) as 0 | 1 | 2 | 3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        <ScopeChip active={!scope.topic && !scope.theme} onClick={() => restart({})}>All topics</ScopeChip>
        {SPEC_THEMES.map((t) => <ScopeChip key={t.id} active={scope.theme === String(t.id)} onClick={() => restart({ theme: String(t.id) })}>Theme {t.id}</ScopeChip>)}
        {scope.topic && <ScopeChip active onClick={() => {}}>Topic {scope.topic}</ScopeChip>}
      </div>
      {stats && (
        <div className="mb-5 grid grid-cols-3 gap-3 text-center">
          {[['Due now', stats.due], ['New', stats.unseen], ['Mastered', stats.mastered]].map(([l, v]) => (
            <div key={l} className="rounded-2xl border hairline bg-white/[0.02] py-3"><p className="text-xl font-semibold tabular-nums text-white">{v}</p><p className="text-xs text-ink-400">{l}</p></div>
          ))}
        </div>
      )}
      {error && <Notice tone="error" className="mb-4">{error}</Notice>}
      {queue === null ? (
        <Skeleton className="h-80" />
      ) : !card ? (
        reviewed > 0 ? (
          <EmptyState icon={<Sparkles className="size-5" />} title={`Session complete — ${reviewed} review${reviewed === 1 ? '' : 's'}`} action={<Button variant="secondary" onClick={() => { setReviewed(0); restart(); }}><RotateCcw className="size-4" /> Load more</Button>}>
            Spaced repetition will bring cards back just before you are likely to forget them.
          </EmptyState>
        ) : (
          <EmptyState icon={<Layers className="size-5" />} title="Nothing due right now">You are up to date for this selection. Choose another theme, or come back later.</EmptyState>
        )
      ) : (
        <>
          <Progress label="Session progress" value={(i / queue.length) * 100} className="mb-4" />
          <div className="relative h-[22rem] [perspective:1400px] sm:h-[24rem]">
            <AnimatePresence mode="popLayout">
              <motion.button
                key={card.id + i}
                ref={(el) => { if (el && refocus.current) { refocus.current = false; el.focus({ preventScroll: true }); } }}
                initial={{ opacity: 0, y: 30, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -60, rotate: -4 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setFlipped((f) => !f)}
                aria-describedby="card-hint"
                className="absolute inset-0 w-full text-left"
              >
                <motion.div className="relative size-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
                  <Face hidden={flipped}>
                    <div className="flex items-center justify-between"><Badge className="font-mono">{card.topicCode}</Badge>{card.isNew && <Badge tone="brand">New</Badge>}</div>
                    <p className="my-auto py-6 text-center text-xl font-medium leading-snug text-white sm:text-2xl">{card.front}</p>
                    <p className="text-center text-xs text-ink-400">Tap to reveal · Space</p>
                  </Face>
                  <Face back hidden={!flipped}>
                    <p className="text-xs text-ink-400">{card.topicTitle}</p>
                    <p className="my-auto py-6 text-center text-lg leading-relaxed text-white sm:text-xl">{card.back}</p>
                    <p className="text-center text-xs text-ink-400">How well did you know it?</p>
                  </Face>
                </motion.div>
              </motion.button>
            </AnimatePresence>
          </div>
          <p className="sr-only" aria-live="polite">{flipped ? `Answer: ${card.back}` : ''}</p>
          <p id="card-hint" className="sr-only">{flipped ? 'Showing the answer. Activate to show the question again, then rate yourself below.' : 'Activate to reveal the answer.'}</p>
          <div className={cn('mt-5 grid grid-cols-4 gap-2 transition-opacity', flipped ? 'opacity-100' : 'pointer-events-none opacity-30')} role="group" aria-label="How well did you know it?">
            {GRADES.map((x) => (
              <button key={x.g} data-grade onClick={() => grade(x.g)} disabled={!flipped} className={cn('rounded-2xl py-3 text-sm font-medium ring-1 transition', x.cls)}>
                {x.label}<span className="block text-[10px] font-normal text-ink-400">{x.hint}</span>
              </button>
            ))}
          </div>
          {scope.topic && <p className="mt-6 text-center text-sm"><Link href="/revision/flashcards" className="text-ink-400 hover:text-white">Study all topics instead</Link></p>}
        </>
      )}
    </div>
  );
}

function Face({ children, back, hidden }: { children: React.ReactNode; back?: boolean; hidden: boolean }) {
  // The face turned away is only visually hidden by backface-visibility, so hide it from assistive tech too
  // (otherwise screen readers read the answer together with the question).
  return (
    <div aria-hidden={hidden} className={cn('card absolute inset-0 flex flex-col p-6 [backface-visibility:hidden] sm:p-8', back && '[transform:rotateY(180deg)] bg-gradient-to-br from-brand-600/20 to-ink-850')}>{children}</div>
  );
}

function ScopeChip({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} aria-pressed={active} className={cn('whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm ring-1 transition', active ? 'bg-white text-ink-950 ring-white' : 'text-ink-300 ring-white/10 hover:text-white')}>{children}</button>;
}
