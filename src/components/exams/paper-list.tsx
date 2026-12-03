'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { FileText, Loader2, AlertTriangle, Trash2, Sparkles, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/fetcher';
import { Badge, EmptyState, Progress, Skeleton } from '@/components/ui/primitives';
import { ButtonLink } from '@/components/ui/button';
import { cn, pct, timeAgo } from '@/lib/utils';
import { KIND_LABEL, type PaperRow } from './types';

type Row = PaperRow & { attempts: { id: string; status: string; score: number | null; maxScore: number | null; startedAt: string }[] };

export function PaperList() {
  const [papers, setPapers] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => api<{ papers: Row[] }>('/api/exams').then((r) => setPapers(r.papers)).catch((e) => setError(e.message)), []);

  useEffect(() => {
    load();
  }, [load]);
  // Poll while anything is generating.
  useEffect(() => {
    if (!papers?.some((p) => p.status === 'generating')) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [papers, load]);

  async function remove(id: string) {
    if (!confirm('Delete this paper and all attempts at it?')) return;
    await api(`/api/exams/${id}`, { method: 'DELETE' });
    setPapers((p) => p?.filter((x) => x.id !== id) ?? null);
  }

  if (error) return <p className="text-sm text-rose-400">{error}</p>;
  if (!papers) return <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>;
  if (!papers.length)
    return (
      <EmptyState icon={<Sparkles className="size-5" />} title="No papers yet" action={<ButtonLink href="/exams/new">Generate your first paper</ButtonLink>}>
        Generate an original practice paper in the exact 9EC0 format, with a matching mark scheme.
      </EmptyState>
    );

  return (
    <ul className="space-y-3">
      {papers.map((p, i) => {
        const last = p.attempts[0];
        const marked = p.attempts.find((a) => a.status === 'marked');
        return (
          <motion.li key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <div className="card group flex items-center gap-4 p-4 sm:p-5">
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl ring-1', p.status === 'failed' ? 'bg-rose-400/10 text-rose-400 ring-rose-400/20' : 'bg-gradient-to-br from-brand-500/25 to-cyan-400/10 text-white ring-white/10')}>
                {p.status === 'generating' ? <Loader2 className="size-5 animate-spin" /> : p.status === 'failed' ? <AlertTriangle className="size-5" /> : <FileText className="size-5" />}
              </span>
              <Link href={`/exams/${p.id}`} className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone="cyan">{KIND_LABEL[p.kind] ?? p.kind}</Badge>
                  {p.difficulty && <Badge>{p.difficulty}</Badge>}
                  {p.seriesId && <Badge tone="brand">Mock series</Badge>}
                </span>
                <span className="mt-1.5 block truncate font-medium text-white group-hover:text-brand-200">{p.title}</span>
                {p.status === 'generating' ? (
                  <span className="mt-2 block">
                    <Progress label="Generation progress" value={p.progress.pct} />
                    <span className="mt-1 block text-xs text-ink-400">{p.progress.stage}…</span>
                  </span>
                ) : p.status === 'failed' ? (
                  <span className="mt-1 block text-xs text-rose-400">{p.error ?? 'Generation failed.'}</span>
                ) : (
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-ink-400">
                    <span>{p.totalMarks} marks</span><span>{p.durationMinutes} min</span><span>{timeAgo(p.createdAt)}</span>
                    {marked ? <span className="flex items-center gap-1 text-mint-400"><CheckCircle2 className="size-3.5" />{marked.score}/{marked.maxScore} ({pct(marked.score ?? 0, marked.maxScore ?? 1)}%)</span> : last ? <span className="text-amber-400">{last.status === 'in_progress' ? 'In progress' : last.status}</span> : null}
                  </span>
                )}
              </Link>
              <button onClick={() => remove(p.id)} aria-label={`Delete ${p.title}`} className="grid size-9 shrink-0 place-items-center rounded-full text-ink-400 transition hover:bg-rose-400/10 hover:text-rose-400">
                <Trash2 className="size-4" />
              </button>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
