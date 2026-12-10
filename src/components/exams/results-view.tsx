'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, BookOpen, CheckCircle2, ChevronDown, ChevronLeft, Flag, Lightbulb, Sparkles, Target, ThumbsUp, TrendingUp, Wand2, XCircle } from 'lucide-react';
import { api } from '@/lib/fetcher';
import { SPEC_THEMES } from '@/content/spec';
import { DISCLAIMERS } from '@/config/brand';
import { Button, ButtonLink } from '@/components/ui/button';
import { Badge, Card, Notice, Progress, Ring, Skeleton } from '@/components/ui/primitives';
import { Rich } from '@/components/ui/rich';
import { cn, pct, roughGrade } from '@/lib/utils';
import { TestModeBanner } from './test-mode-banner';
import type { AnswerRow, AttemptRow, PaperContent, Question } from './types';
import type { Scheme } from './mark-scheme-view';

type Feedback = {
  awarded: number; levelReached: string | null; aoAwarded: Record<string, number>; assessment: string; strengths: string[];
  lostMarks: { issue: string; category: string; topicCode: string | null; marksLost: number }[]; improvements: string[]; improvedAnswer: string;
  examinerInsight: string; calculationCheck: { studentAnswer: string; correctAnswer: string; methodCorrect: boolean; unitsCorrect: boolean; comment: string } | null;
  diagramCheck: string | null; confidence: 'high' | 'medium' | 'low'; needsReview: boolean; reviewReason: string | null; source?: string; backupAI?: boolean;
};
type MarkRow = { id: string; questionId: string; awarded: number; maxMarks: number; flagged: boolean; flagReason: string | null; markedBy: 'ai' | 'auto'; feedback: Feedback | null };
type Summary = {
  progress?: { done: number; total: number };
  ao?: Record<string, number>; aoMax?: Record<string, number>; bySection?: Record<string, { awarded: number; max: number }>;
  byTopic?: Record<string, { awarded: number; max: number }>; byCategory?: Record<string, number>; flagged?: number; testMode?: boolean;
};
type Data = { attempt: AttemptRow & { summary: Summary | null; error: string | null }; paper: { id: string; title: string; content: PaperContent; totalMarks: number }; questions: Question[]; answers: AnswerRow[]; marks: MarkRow[]; schemes: { questionId: string; content: Scheme }[] };

const TOPICS = new Map(SPEC_THEMES.flatMap((t) => t.sections.flatMap((s) => s.subtopics.map((x) => [x.code, x] as const))));
const CATEGORY: Record<string, string> = {
  missing_knowledge: 'Missing knowledge', incorrect_definition: 'Incorrect definition', weak_application: 'Weak application', underdeveloped_analysis: 'Underdeveloped analysis',
  weak_evaluation: 'Weak evaluation', calculation_error: 'Calculation error', diagram_error: 'Diagram error', exam_technique: 'Exam technique', command_word: 'Misread command word',
};
const AO_LABEL: Record<string, string> = { ao1: 'AO1 Knowledge', ao2: 'AO2 Application', ao3: 'AO3 Analysis', ao4: 'AO4 Evaluation' };

export function ResultsView({ id }: { id: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const load = useCallback(() => api<Data>(`/api/attempts/${id}/results`).then(setData).catch((e) => setError(e.message)), [id]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (data?.attempt.status !== 'marking') return;
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [data?.attempt.status, load]);

  async function mark() {
    setStarting(true);
    setError(null);
    try {
      await api(`/api/attempts/${id}/mark`, { method: 'POST' });
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setStarting(false);
    }
  }

  if (!data) return error ? <Notice tone="error">{error}</Notice> : <div className="space-y-4"><Skeleton className="h-48" /><Skeleton className="h-64" /></div>;
  const { attempt, paper } = data;
  const back = <Link href={`/exams/${paper.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-ink-400 hover:text-white"><ChevronLeft className="size-4" />{paper.title}</Link>;

  if (attempt.status === 'in_progress') {
    return <div className="mx-auto max-w-xl">{back}<Notice title="This attempt is still open"><Link className="underline" href={`/exams/attempt/${id}`}>Return to the exam</Link> to finish and submit it.</Notice></div>;
  }

  if (attempt.status === 'submitted' || attempt.status === 'failed') {
    const answered = data.answers.filter((a) => a.text.trim() || a.selectedOption).length;
    const handwritten = data.answers.filter((a) => a.source !== 'typed').length;
    return (
      <div className="mx-auto max-w-xl">
        {back}
        <Card className="text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-cyan-400"><Wand2 className="size-6 text-white" /></div>
          <h1 className="text-xl font-semibold text-white">{attempt.status === 'failed' ? 'Marking didn’t finish' : 'Paper submitted'}</h1>
          <p className="mt-2 text-sm text-ink-300">{answered} answer{answered === 1 ? '' : 's'} saved{handwritten ? `, including ${handwritten} from handwriting (as you corrected them)` : ''}.</p>
          {attempt.status === 'failed' && <Notice tone="error" className="mt-4 text-left">{attempt.error}</Notice>}
          {error && <Notice tone="error" className="mt-4 text-left">{error}</Notice>}
          <Button size="lg" className="mt-6 w-full" onClick={mark} loading={starting}><Sparkles className="size-4" />{attempt.status === 'failed' ? 'Try marking again' : 'Mark my paper'}</Button>
          <p className="mt-4 text-xs text-ink-400">Multiple-choice is marked automatically; written answers are marked by AI against this paper’s mark scheme. {DISCLAIMERS.marking}</p>
        </Card>
      </div>
    );
  }

  if (attempt.status === 'marking') {
    const p = attempt.summary?.progress;
    return (
      <div className="mx-auto max-w-xl">
        {back}
        <Card className="text-center">
          <motion.div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-cyan-400" animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.6, repeat: Infinity }}><Sparkles className="size-6 text-white" /></motion.div>
          <h1 className="text-xl font-semibold text-white">Marking your paper</h1>
          <p className="mt-1 text-sm text-ink-300" aria-live="polite">{p ? `${p.done} of ${p.total} questions marked` : 'Starting…'}</p>
          <Progress label="Marking progress" value={p ? pct(p.done, p.total) : 3} className="mt-5" />
          <p className="mt-4 text-xs text-ink-400">Each answer is checked against the mark scheme and level descriptors. This usually takes a minute or two.</p>
        </Card>
      </div>
    );
  }

  return <Report data={data} back={back} />;
}

function Report({ data, back }: { data: Data; back: React.ReactNode }) {
  const { attempt } = data;
  const s = attempt.summary ?? {};
  const score = attempt.score ?? 0;
  const max = attempt.maxScore ?? 1;
  const p = pct(score, max);
  const marksByQ = new Map(data.marks.map((m) => [m.questionId, m]));
  const backupMarked = data.marks.filter((m) => m.feedback?.backupAI).length;
  const marked = data.questions.filter((q) => marksByQ.has(q.id));
  const weakest = useMemo(
    () => Object.entries(s.byTopic ?? {}).filter(([, v]) => v.max > 0).sort((a, b) => a[1].awarded / a[1].max - b[1].awarded / b[1].max).slice(0, 4),
    [s.byTopic],
  );
  const categories = Object.entries(s.byCategory ?? {}).sort((a, b) => b[1] - a[1]);

  return (
    <div className="mx-auto max-w-3xl">
      {back}
      <TestModeBanner show={!!s.testMode} />
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row">
          <Ring value={p} size={148} stroke={12} label={`${score}/${max}`} sub={`${p}%`} />
          <div className="text-center sm:text-left">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-300">Your result</p>
            <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">{data.paper.title}</h1>
            <p className="mt-2 text-sm text-ink-300">Indicative grade on this paper: <span className="font-semibold text-white">{roughGrade(p)}</span> <span className="text-ink-400">(rough guide only; real grade boundaries vary by series)</span></p>
            {!!s.flagged && <p className="mt-2 flex items-center justify-center gap-1.5 text-sm text-amber-400 sm:justify-start"><Flag className="size-4" />{s.flagged} answer{s.flagged > 1 ? 's' : ''} flagged for caution. See below.</p>}
            {!!backupMarked && <p className="mt-2 flex items-start justify-center gap-1.5 text-sm text-amber-400 sm:justify-start"><Flag className="mt-0.5 size-4 shrink-0" /><span>{backupMarked} answer{backupMarked > 1 ? 's' : ''} marked by the backup AI. Double-check {backupMarked > 1 ? 'them' : 'it'}.</span></p>}
          </div>
        </div>
        <p className="relative mt-6 rounded-xl bg-white/[0.03] p-3 text-xs text-ink-400">{DISCLAIMERS.marking}</p>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="mb-4 text-sm font-medium text-white">Assessment objectives</p>
          <div className="space-y-3">
            {(['ao1', 'ao2', 'ao3', 'ao4'] as const).map((k) => {
              const a = s.ao?.[k] ?? 0, m = s.aoMax?.[k] ?? 0;
              return m ? (
                <div key={k}>
                  <div className="mb-1 flex justify-between text-xs"><span className="text-ink-200">{AO_LABEL[k]}</span><span className="font-mono text-ink-300">{a}/{m}</span></div>
                  <Progress label={AO_LABEL[k]} value={pct(a, m)} tone={pct(a, m) >= 60 ? 'mint' : pct(a, m) >= 40 ? 'brand' : 'amber'} />
                </div>
              ) : null;
            })}
          </div>
        </Card>
        <Card>
          <p className="mb-4 text-sm font-medium text-white">Where marks were lost</p>
          {categories.length ? (
            <ul className="space-y-2">{categories.slice(0, 5).map(([c, n]) => <li key={c} className="flex items-center justify-between text-sm"><span className="text-ink-200">{CATEGORY[c] ?? c}</span><Badge tone="rose">−{n}</Badge></li>)}</ul>
          ) : <p className="text-sm text-mint-400">No marks lost. Outstanding.</p>}
          <Link href="/progress/mistakes" className="mt-4 inline-flex items-center gap-1 text-xs text-brand-300 hover:text-white">Open mistake bank →</Link>
        </Card>
      </div>

      {weakest.length > 0 && (
        <Card className="mt-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-medium text-white"><Target className="size-4 text-cyan-300" />Targeted practice</p>
          <ul className="space-y-2">
            {weakest.map(([code, v]) => {
              const t = TOPICS.get(code);
              return (
                <li key={code} className="flex items-center gap-3">
                  <span className="w-10 font-mono text-xs text-ink-400">{code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-100">{t?.title ?? code}</span>
                  <span className="font-mono text-xs text-ink-300">{v.awarded}/{v.max}</span>
                  {t && <Link href={`/revision/${t.slug}`} className="grid size-8 place-items-center rounded-full text-ink-300 hover:bg-white/5 hover:text-white" aria-label={`Revise ${t.title}`}><BookOpen className="size-4" /></Link>}
                </li>
              );
            })}
          </ul>
          <ButtonLink href={`/exams/new?topics=${weakest.map(([c]) => c).join(',')}`} variant="secondary" size="sm" className="mt-4"><TrendingUp className="size-4" />Practise these topics</ButtonLink>
        </Card>
      )}

      <h2 className="mb-3 mt-10 text-lg font-semibold text-white">Question by question</h2>
      <ol className="space-y-3">
        {marked.map((q) => (
          <QuestionFeedback key={q.id} q={q} mark={marksByQ.get(q.id)!} answer={data.answers.find((a) => a.questionId === q.id)} scheme={data.schemes.find((x) => x.questionId === q.id)?.content} />
        ))}
      </ol>
      <p className="mt-8 text-center text-xs text-ink-400">{DISCLAIMERS.generatedPaper}</p>
    </div>
  );
}

function Block({ title, icon, children, tone = 'neutral' }: { title: string; icon?: React.ReactNode; children: React.ReactNode; tone?: 'neutral' | 'good' | 'bad' | 'tip' }) {
  const cls = { neutral: '', good: 'border-l-2 border-mint-400/50 pl-3', bad: 'border-l-2 border-rose-400/50 pl-3', tip: 'border-l-2 border-cyan-400/50 pl-3' }[tone];
  return (
    <div className={cls}>
      <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">{icon}{title}</p>
      <div className="text-[15px] leading-relaxed text-ink-100">{children}</div>
    </div>
  );
}

function QuestionFeedback({ q, mark, answer, scheme }: { q: Question; mark: MarkRow; answer?: AnswerRow; scheme?: Scheme }) {
  const [open, setOpen] = useState(false);
  const f = mark.feedback;
  const ratio = mark.awarded / mark.maxMarks;
  const studentText = q.content.options ? (answer?.selectedOption ? `${answer.selectedOption}: ${q.content.options.find((o) => o.key === answer.selectedOption)?.text ?? ''}` : '') : (answer?.text ?? '');
  return (
    <li className="card overflow-hidden p-0">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left sm:p-5">
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl font-mono text-sm', ratio >= 0.7 ? 'bg-mint-400/10 text-mint-400' : ratio >= 0.4 ? 'bg-amber-400/10 text-amber-400' : 'bg-rose-400/10 text-rose-400')}>{q.number}</span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-1 text-sm text-ink-100">{q.content.stem}</span>
          <span className="mt-0.5 flex items-center gap-2 text-xs text-ink-400">{q.commandWord}{mark.flagged && <span className="flex items-center gap-1 text-amber-400"><Flag className="size-3" />flagged</span>}{mark.markedBy === 'auto' && <span>auto-marked</span>}</span>
        </span>
        <span className="font-mono text-sm text-white">{mark.awarded}<span className="text-ink-400">/{mark.maxMarks}</span></span>
        <ChevronDown className={cn('size-4 shrink-0 text-ink-400 transition', open && 'rotate-180')} />
      </button>
      {open && f && (
        <div className="space-y-5 border-t hairline p-4 sm:p-5">
          {mark.flagged && <Notice tone="warn" title="Treat this mark with caution">{mark.flagReason}</Notice>}
          {mark.feedback?.backupAI && <Notice tone="warn" title="Marked by the backup AI">Today&apos;s main AI allowance was used up, so a less accurate backup AI marked this answer. Double-check the mark against the mark scheme, or ask your teacher.</Notice>}
          <Block title="Question"><Rich text={q.content.stem} /></Block>
          <Block title={`Your response${answer?.source && answer.source !== 'typed' ? ` (from ${answer.source})` : ''}`}>
            {studentText.trim() ? <div className="max-h-72 overflow-y-auto rounded-xl bg-white/[0.03] p-3 text-sm"><Rich text={studentText} /></div> : <p className="text-ink-400">No answer given.</p>}
          </Block>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Mark awarded" value={String(mark.awarded)} />
            <Stat label="Maximum" value={String(mark.maxMarks)} />
            {f.levelReached && <div className="col-span-2 rounded-xl bg-white/[0.03] p-3"><p className="text-[11px] uppercase tracking-wider text-ink-400">Level</p><p className="mt-0.5 text-sm text-white">{f.levelReached}</p></div>}
          </div>
          <Block title="Assessment"><Rich text={f.assessment} /></Block>
          {f.calculationCheck && (
            <Block title="Calculation check" tone={f.calculationCheck.methodCorrect ? 'good' : 'bad'}>
              <p className="text-sm">Your answer: <span className="font-mono">{f.calculationCheck.studentAnswer || '—'}</span> · Correct: <span className="font-mono text-mint-400">{f.calculationCheck.correctAnswer}</span></p>
              <p className="mt-1 flex gap-3 text-xs">{f.calculationCheck.methodCorrect ? <span className="text-mint-400">Method ✓</span> : <span className="text-rose-400">Method ✗</span>}{f.calculationCheck.unitsCorrect ? <span className="text-mint-400">Units ✓</span> : <span className="text-rose-400">Units ✗</span>}</p>
              <p className="mt-1 text-sm text-ink-300">{f.calculationCheck.comment}</p>
            </Block>
          )}
          {f.diagramCheck && <Block title="Diagram check"><Rich text={f.diagramCheck} /></Block>}
          {f.strengths.length > 0 && <Block title="What you did well" icon={<ThumbsUp className="size-3.5 text-mint-400" />} tone="good"><ul className="space-y-1">{f.strengths.map((x, i) => <li key={i} className="flex gap-2"><CheckCircle2 className="mt-1 size-3.5 shrink-0 text-mint-400" />{x}</li>)}</ul></Block>}
          {f.lostMarks.length > 0 && (
            <Block title="Where you lost marks" icon={<XCircle className="size-3.5 text-rose-400" />} tone="bad">
              <ul className="space-y-1.5">{f.lostMarks.map((l, i) => <li key={i} className="flex flex-wrap items-baseline gap-2"><span className="flex-1">{l.issue}</span><Badge tone="rose">{CATEGORY[l.category] ?? l.category}{l.marksLost ? ` −${l.marksLost}` : ''}</Badge></li>)}</ul>
            </Block>
          )}
          {f.improvements.length > 0 && <Block title="How to improve" icon={<TrendingUp className="size-3.5 text-cyan-300" />} tone="tip"><ul className="list-disc space-y-1 pl-5">{f.improvements.map((x, i) => <li key={i}>{x}</li>)}</ul></Block>}
          <Block title="Improved model answer" icon={<Sparkles className="size-3.5 text-brand-300" />}><div className="rounded-xl bg-brand-500/5 p-4 ring-1 ring-inset ring-brand-500/20"><Rich text={f.improvedAnswer} className="space-y-3" /></div></Block>
          <Block title="Examiner insight" icon={<Lightbulb className="size-3.5 text-amber-400" />}><Rich text={f.examinerInsight} /></Block>
          {scheme && (
            <details className="rounded-xl bg-white/[0.02] p-3 text-sm">
              <summary className="cursor-pointer text-ink-300">Mark scheme for {q.number}</summary>
              <div className="mt-3 space-y-2 text-ink-200">
                <Rich text={scheme.answerSummary} />
                {scheme.correctOption && <p>Correct option: <strong>{scheme.correctOption}</strong></p>}
                {scheme.calculation && <p className="font-mono">{scheme.calculation.workings} = {scheme.calculation.finalAnswer} {scheme.calculation.units}</p>}
                {[...scheme.pointMarking, ...scheme.analysis, ...scheme.evaluation].slice(0, 10).map((x, i) => <p key={i}>• {x}</p>)}
              </div>
            </details>
          )}
          {mark.markedBy === 'ai' && <p className="flex items-center gap-1.5 text-[11px] text-ink-400"><AlertTriangle className="size-3" />AI-marked · confidence {f.confidence}. Indicative only.</p>}
        </div>
      )}
    </li>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-white/[0.03] p-3"><p className="text-[11px] uppercase tracking-wider text-ink-400">{label}</p><p className="mt-0.5 font-mono text-lg text-white">{value}</p></div>;
}

