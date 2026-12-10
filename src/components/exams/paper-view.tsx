'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { AlertTriangle, BookOpenCheck, Clock, FileCheck2, Play, ShieldCheck, Timer, Printer, ChevronLeft, Sparkles } from 'lucide-react';
import { api } from '@/lib/fetcher';
import { Button, ButtonLink } from '@/components/ui/button';
import { Badge, Notice, Progress, Skeleton } from '@/components/ui/primitives';
import { Rich } from '@/components/ui/rich';
import { cn } from '@/lib/utils';
import { ExtractCard } from './extract-card';
import { TestModeBanner } from './test-mode-banner';
import type { PaperRow, Question } from './types';

const PIPELINE = ['Blueprint', 'Write sections', 'Code checks', 'AI review', 'Final checks'];
const stageIndex = (stage: string) =>
  /final/i.test(stage) ? 4 : /checking|review/i.test(stage) ? 3 : /rewriting/i.test(stage) ? 2 : /writing|ready/i.test(stage) ? 1 : 0;

export function PaperView({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<{ paper: PaperRow; questions: Question[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState<null | 'timed' | 'untimed'>(null);
  const load = useCallback(() => api<{ paper: PaperRow; questions: Question[] }>(`/api/exams/${id}`).then(setData).catch((e) => setError(e.message)), [id]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (data?.paper.status !== 'generating') return;
    const t = setInterval(load, 2500);
    return () => clearInterval(t);
  }, [data?.paper.status, load]);

  async function start(timed: boolean) {
    setStarting(timed ? 'timed' : 'untimed');
    try {
      const r = await api<{ id: string }>('/api/attempts', { method: 'POST', json: { paperId: id, timed } });
      router.push(`/exams/attempt/${r.id}`);
    } catch (e) {
      setError((e as Error).message);
      setStarting(null);
    }
  }

  if (error) return <Notice tone="error" title="Couldn't load this paper">{error}</Notice>;
  if (!data) return <div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-64" /></div>;
  const { paper, questions } = data;

  if (paper.status === 'generating') {
    const si = stageIndex(paper.progress.stage);
    return (
      <div className="mx-auto max-w-xl py-6">
        <BackLink />
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-brand-500/20 blur-3xl" />
          <motion.div className="relative mx-auto mb-6 grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-brand-500 to-cyan-400" animate={{ rotate: [0, 8, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
            <Sparkles className="size-7 text-white" />
          </motion.div>
          <h1 className="text-center text-xl font-semibold text-white">Writing your paper</h1>
          <p className="mt-1 text-center text-sm text-ink-300">{paper.title}</p>
          <Progress label="Generation progress" value={paper.progress.pct} className="mt-6" />
          <p className="mt-2 text-center text-sm text-ink-200" aria-live="polite">{paper.progress.stage}…</p>
          <ol className="mt-6 space-y-2">
            {PIPELINE.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-sm">
                <span className={cn('grid size-6 place-items-center rounded-full text-[11px] font-mono ring-1', i < si ? 'bg-mint-400/15 text-mint-400 ring-mint-400/30' : i === si ? 'bg-brand-500/20 text-white ring-brand-400/50' : 'text-ink-400 ring-white/10')}>{i < si ? '✓' : i + 1}</span>
                <span className={i <= si ? 'text-white' : 'text-ink-400'}>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-center text-xs text-ink-400">This usually takes 2–5 minutes. You can leave this page; the paper will appear in your library when it&apos;s ready.</p>
        </div>
      </div>
    );
  }

  if (paper.status === 'failed') {
    return (
      <div className="mx-auto max-w-xl py-6">
        <BackLink />
        <Notice tone="error" title="This paper couldn't be generated">{paper.error ?? 'Something went wrong.'} It hasn&apos;t counted towards your daily limit.</Notice>
        <ButtonLink href="/exams/new" className="mt-4">Try again</ButtonLink>
      </div>
    );
  }

  const content = paper.content!;
  const cover = content.cover;
  return (
    <div className="mx-auto max-w-3xl">
      <BackLink />
      <TestModeBanner show={content.generatedWith === 'fixture'} />
      {content.backupAI && (
        <Notice tone="warn" title="Written by the backup AI" className="mb-4">
          Today&apos;s main AI allowance was used up, so a backup AI wrote these questions. It&apos;s less accurate: if a question or mark scheme looks wrong, trust your notes and ask your teacher.
        </Notice>
      )}
      {/* Front cover */}
      <section className="card relative overflow-hidden p-6 sm:p-8" aria-label="Front cover">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-500/15 blur-3xl" />
        <p className="relative rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-400">{cover.disclaimer}</p>
        <div className="relative mt-6 flex flex-wrap items-center gap-2">
          <Badge tone="cyan">{cover.paperCode}</Badge><Badge>{cover.difficulty}</Badge>
        </div>
        <p className="relative mt-4 text-sm text-ink-300">{cover.qualification}</p>
        <h1 className="relative mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{cover.title}</h1>
        <div className="relative mt-5 flex gap-6 text-sm">
          <span className="flex items-center gap-2 text-ink-200"><Clock className="size-4 text-cyan-300" />{cover.time}</span>
          <span className="flex items-center gap-2 text-ink-200"><FileCheck2 className="size-4 text-cyan-300" />{cover.totalMarks} marks</span>
        </div>
        <div className="relative mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">Instructions</p>
            <ul className="space-y-1.5 text-sm text-ink-200">{cover.instructions.map((x, i) => <li key={i} className="flex gap-2"><span className="text-brand-300">•</span>{x}</li>)}</ul>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">Information</p>
            <ul className="space-y-1.5 text-sm text-ink-200">{cover.information.map((x, i) => <li key={i} className="flex gap-2"><span className="text-brand-300">•</span>{x}</li>)}</ul>
          </div>
        </div>
        <p className="relative mt-6 text-xs text-ink-400">{cover.syntheticData}</p>
        <div className="relative mt-6 flex flex-wrap gap-2 print:hidden">
          <Button onClick={() => start(true)} loading={starting === 'timed'} disabled={!!starting}><Timer className="size-4" /> Start timed ({paper.durationMinutes} min)</Button>
          <Button variant="secondary" onClick={() => start(false)} loading={starting === 'untimed'} disabled={!!starting}><Play className="size-4" /> Practise untimed</Button>
          <ButtonLink href={`/exams/${id}/mark-scheme`} variant="ghost"><BookOpenCheck className="size-4" /> Mark scheme</ButtonLink>
          <Button variant="ghost" onClick={() => window.print()}><Printer className="size-4" /> Print</Button>
        </div>
      </section>

      {paper.validation && (
        <details className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm print:hidden">
          <summary className="flex cursor-pointer items-center gap-2 text-ink-200"><ShieldCheck className="size-4 text-mint-400" /> Quality checks passed</summary>
          <ul className="mt-3 flex flex-wrap gap-1.5">{paper.validation.checks.map((c) => <li key={c}><Badge tone="mint">{c}</Badge></li>)}</ul>
          {paper.validation.sections.map((s) => s.review && <p key={s.id} className="mt-2 text-xs text-ink-400">Section {s.id} reviewer: {s.review.summary}</p>)}
        </details>
      )}

      {content.sections.map((sec) => {
        const qs = questions.filter((q) => q.section === sec.id);
        return (
          <section key={sec.id} className="mt-10" aria-labelledby={`sec-${sec.id}`}>
            <div className="mb-4 flex items-end justify-between border-b hairline pb-3">
              <h2 id={`sec-${sec.id}`} className="text-xl font-semibold text-white">{sec.title}</h2>
              <span className="text-sm text-ink-400">{sec.marks} marks</span>
            </div>
            <p className="mb-5 text-sm italic text-ink-300">{sec.instructions}</p>
            {sec.contextTitle && <h3 className="mb-3 text-lg font-medium text-white">{sec.contextTitle}</h3>}
            <div className="space-y-4">{sec.extracts.map((e) => <ExtractCard key={e.id} extract={e} />)}</div>
            <ol className="mt-6 space-y-3">
              {qs.map((q) => (
                <li key={q.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 font-mono text-sm font-semibold text-brand-300">{q.number}</span>
                    <div className="min-w-0 flex-1">
                      {q.choiceGroup && <Badge tone="amber" className="mb-2">Choice: answer one</Badge>}
                      <Rich text={q.content.stem} className="space-y-2 text-[15px] leading-relaxed text-ink-100" />
                      {q.content.options && (
                        <ul className="mt-3 grid gap-1.5">{q.content.options.map((o) => <li key={o.key} className="flex gap-3 text-sm text-ink-200"><span className="font-mono text-ink-400">{o.key}</span>{o.text}</li>)}</ul>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-ink-400">({q.marks})</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      <p className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-ink-400"><AlertTriangle className="size-3.5" />{cover.disclaimer}</p>
    </div>
  );
}

function BackLink() {
  return <Link href="/exams" className="mb-4 inline-flex items-center gap-1 text-sm text-ink-400 hover:text-white print:hidden"><ChevronLeft className="size-4" />AI Exams</Link>;
}
