'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCcw, Target } from 'lucide-react';
import { CATEGORY_LABEL } from '@/lib/analytics';
import { api } from '@/lib/fetcher';
import { Button } from '@/components/ui/button';
import { Notice } from '@/components/ui/primitives';
import { useUser } from '@/components/shell/user-context';
import { DemoBanner } from './demo-banner';
import { cn } from '@/lib/utils';

type Mistake = { id: string; category: string; topicCode: string | null; description: string; marksLost: number; createdAt: string; attemptId: string | null; questionNumber: string | null; questionStem: string | null; paperTitle: string | null };

export function MistakeBank() {
  const user = useUser();
  const sp = useSearchParams();
  const router = useRouter();
  const category = sp.get('category') ?? 'all';
  const state = sp.get('state') === 'resolved' ? 'resolved' : 'open';
  const [loaded, setLoaded] = useState<{ state: string; items: Mistake[] } | null>(null);
  const items = loaded?.state === state ? loaded.items : null;
  const setItems = (fn: (cur: Mistake[] | null) => Mistake[] | null) => setLoaded((l) => (l ? { ...l, items: fn(l.items) ?? [] } : l));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    api<{ mistakes: Mistake[] }>(`/api/mistakes?state=${state}`)
      .then((d) => { if (alive) setLoaded({ state, items: d.mistakes }); })
      .catch((e) => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, [state]);

  const setParam = (k: string, v: string | null) => {
    const p = new URLSearchParams(sp);
    if (v === null) p.delete(k); else p.set(k, v);
    router.replace(`/progress/mistakes${p.size ? `?${p}` : ''}`, { scroll: false });
  };

  const cats = useMemo(() => {
    const m = new Map<string, { n: number; marks: number }>();
    for (const x of items ?? []) m.set(x.category, { n: (m.get(x.category)?.n ?? 0) + 1, marks: (m.get(x.category)?.marks ?? 0) + x.marksLost });
    return [...m.entries()].sort((a, b) => b[1].marks - a[1].marks);
  }, [items]);
  const shown = (items ?? []).filter((x) => category === 'all' || x.category === category);
  const practiceTopics = [...new Set(shown.map((x) => x.topicCode).filter(Boolean))].slice(0, 6);

  async function toggle(ids: string[], resolved: boolean) {
    setBusy(ids.join());
    try {
      await api('/api/mistakes', { method: 'PATCH', json: { ids, resolved } });
      setItems((cur) => cur?.filter((x) => !ids.includes(x.id)) ?? null);
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  return (
    <div>
      {user.isDemo && <DemoBanner />}
      {error && <Notice tone="error" className="mb-4">{error}</Notice>}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Mistake state" className="flex rounded-full bg-white/[0.05] p-1">
          {(['open', 'resolved'] as const).map((s) => (
            <button key={s} aria-pressed={state === s} onClick={() => setParam('state', s === 'open' ? null : s)} className={cn('rounded-full px-3.5 py-1.5 text-sm capitalize transition', state === s ? 'bg-white text-ink-950' : 'text-ink-300 hover:text-white')}>{s === 'open' ? 'To fix' : 'Fixed'}</button>
          ))}
        </div>
      </div>

      <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by mistake type">
        <Chip active={category === 'all'} onClick={() => setParam('category', null)}>All {items ? `(${items.length})` : ''}</Chip>
        {cats.map(([c, v]) => <Chip key={c} active={category === c} onClick={() => setParam('category', c)}>{CATEGORY_LABEL[c] ?? c} ({v.n})</Chip>)}
      </div>

      {state === 'open' && practiceTopics.length > 0 && (
        <div className="card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-300"><span className="font-medium text-white">Targeted practice:</span> a custom paper on the {practiceTopics.length} topic{practiceTopics.length > 1 ? 's' : ''} behind these mistakes ({practiceTopics.join(', ')}).</p>
          <Link href={`/exams/new?topics=${practiceTopics.join(',')}`} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-400"><Target className="size-4" aria-hidden />Practise these</Link>
        </div>
      )}

      {!items && !error && <div className="space-y-2" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="card h-24 animate-pulse" />)}</div>}
      {items && shown.length === 0 && (
        <div className="card p-8 text-center text-sm text-ink-400">
          {state === 'open' ? <>Nothing to fix here. Mistakes are recorded automatically when a paper is marked. <Link href="/exams/new" className="text-brand-300 hover:underline">Sit a practice paper</Link>.</> : 'No fixed mistakes yet.'}
        </div>
      )}
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {shown.map((m) => (
            <motion.li key={m.id} layout exit={{ opacity: 0, x: 40 }} className="card p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-rose-400/10 px-2 py-0.5 text-rose-400">{CATEGORY_LABEL[m.category] ?? m.category}</span>
                {m.topicCode && <span className="font-mono text-ink-400">{m.topicCode}</span>}
                <span className="text-ink-400">−{m.marksLost} mark{m.marksLost === 1 ? '' : 's'}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-100">{m.description}</p>
              {m.paperTitle && <p className="mt-1.5 truncate text-xs text-ink-400">Q{m.questionNumber} · {m.paperTitle}{m.questionStem ? ` — ${m.questionStem}` : ''}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" loading={busy === m.id} onClick={() => toggle([m.id], state === 'open')}>
                  {state === 'open' ? <><Check className="size-4" aria-hidden />Mark fixed</> : <><RotateCcw className="size-4" aria-hidden />Reopen</>}
                </Button>
                {m.attemptId && <Link href={`/exams/attempt/${m.attemptId}/results`} className="rounded-full px-3 py-1.5 text-sm text-ink-300 hover:bg-white/[0.06] hover:text-white">View feedback</Link>}
                {m.topicCode && <Link href={`/tutor?topic=${m.topicCode}`} className="rounded-full px-3 py-1.5 text-sm text-ink-300 hover:bg-white/[0.06] hover:text-white">Ask the tutor</Link>}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button aria-pressed={active} onClick={onClick} className={cn('shrink-0 rounded-full px-3 py-1.5 text-xs transition', active ? 'bg-brand-500 text-white' : 'bg-white/[0.05] text-ink-300 hover:text-white')}>{children}</button>;
}
