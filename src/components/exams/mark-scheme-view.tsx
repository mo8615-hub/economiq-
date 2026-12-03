'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronLeft, EyeOff, Eye } from 'lucide-react';
import { api } from '@/lib/fetcher';
import { Button } from '@/components/ui/button';
import { Badge, Notice, Skeleton } from '@/components/ui/primitives';
import { Rich } from '@/components/ui/rich';
import { DISCLAIMERS } from '@/config/brand';

export type Scheme = {
  answerSummary: string; knowledge: string[]; application: string[]; analysis: string[]; evaluation: string[]; acceptableAlternatives: string[];
  calculation: { workings: string; finalAnswer: string; units: string } | null; diagramRequirements: string[];
  aoMarks: { ao1: number; ao2: number; ao3: number; ao4: number }; pointMarking: string[]; guidance: string; correctOption: string | null;
  levels: { kaa: { level: number; range: [number, number] }[]; evaluation: { level: number; range: [number, number] }[] } | null;
};
type Row = { questionId: string; number: string; marks: number; commandWord: string; stem: string; scheme: Scheme | null };

const KAA_DESC = ['Isolated knowledge; little or no application or analysis.', 'Accurate knowledge applied to the context; analysis is partial with some chains of reasoning.', 'Precise knowledge, integrated application to the context and fully developed chains of reasoning.'];
const EVAL_DESC = ['Assertions with little support.', 'Evaluation with some support from reasoning or evidence.', 'Well-supported, prioritised evaluation reaching a justified judgement.'];

export function MarkSchemeView({ id }: { id: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reveal() {
    setRevealed(true);
    try {
      setRows((await api<{ schemes: Row[] }>(`/api/exams/${id}/mark-scheme`)).schemes);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/exams/${id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-ink-400 hover:text-white"><ChevronLeft className="size-4" />Back to paper</Link>
      <h1 className="text-2xl font-semibold text-white sm:text-3xl">Mark scheme</h1>
      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-amber-400">{DISCLAIMERS.generatedPaper}</p>
      {!revealed ? (
        <div className="card mt-6 flex flex-col items-center p-8 text-center">
          <EyeOff className="size-8 text-ink-400" />
          <p className="mt-3 font-medium text-white">Haven&apos;t sat this paper yet?</p>
          <p className="mt-1 max-w-sm text-sm text-ink-300">Looking at the mark scheme first makes the practice much less useful. You&apos;ll get it question by question with your feedback after marking.</p>
          <Button className="mt-5" variant="secondary" onClick={reveal}><Eye className="size-4" /> Show mark scheme anyway</Button>
        </div>
      ) : error ? (
        <Notice tone="error" className="mt-6">{error}</Notice>
      ) : !rows ? (
        <div className="mt-6 space-y-3"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
      ) : (
        <ol className="mt-6 space-y-4">
          {rows.map((r) => r.scheme && <SchemeCard key={r.questionId} row={r} />)}
        </ol>
      )}
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">{title}</p>
      <ul className="space-y-1 text-sm text-ink-100">{items.map((x, i) => <li key={i} className="flex gap-2"><span className="text-brand-300">•</span><span>{x}</span></li>)}</ul>
    </div>
  );
}

export function SchemeCard({ row }: { row: Row }) {
  const s = row.scheme!;
  return (
    <li className="card space-y-4 p-5">
      <div className="flex items-start gap-3">
        <span className="font-mono text-sm font-semibold text-brand-300">{row.number}</span>
        <p className="flex-1 text-sm text-ink-200">{row.stem}</p>
        <Badge>{row.marks} marks</Badge>
      </div>
      {s.correctOption && <Notice tone="success" title={`Correct answer: ${s.correctOption}`} />}
      <Rich text={s.answerSummary} className="text-[15px] leading-relaxed text-white" />
      {s.calculation && (
        <div className="rounded-xl bg-white/[0.03] p-4 font-mono text-sm text-ink-100">
          <p className="mb-1 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">Worked answer</p>
          <Rich text={s.calculation.workings} />
          <p className="mt-2 text-mint-400">= {s.calculation.finalAnswer} {s.calculation.units}</p>
        </div>
      )}
      <List title="Mark allocation" items={s.pointMarking} />
      <div className="grid gap-4 sm:grid-cols-2">
        <List title="Knowledge (AO1)" items={s.knowledge} />
        <List title="Application (AO2)" items={s.application} />
        <List title="Analysis (AO3)" items={s.analysis} />
        <List title="Evaluation (AO4)" items={s.evaluation} />
      </div>
      <List title="Diagram should show" items={s.diagramRequirements} />
      <List title="Also accept" items={s.acceptableAlternatives} />
      {s.levels && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">Levels</caption>
            <tbody>
              {s.levels.kaa.map((l) => <tr key={`k${l.level}`} className="border-t hairline"><th scope="row" className="py-2 pr-3 text-left font-medium text-white">KAA L{l.level}</th><td className="py-2 pr-3 font-mono text-ink-300">{l.range[0]}–{l.range[1]}</td><td className="py-2 text-ink-200">{KAA_DESC[l.level - 1]}</td></tr>)}
              {s.levels.evaluation.map((l) => <tr key={`e${l.level}`} className="border-t hairline"><th scope="row" className="py-2 pr-3 text-left font-medium text-white">Eval L{l.level}</th><td className="py-2 pr-3 font-mono text-ink-300">{l.range[0]}–{l.range[1]}</td><td className="py-2 text-ink-200">{(s.levels!.evaluation.length === 2 ? [EVAL_DESC[0], EVAL_DESC[2]] : EVAL_DESC)[l.level - 1]}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-ink-400">AO split: AO1 {s.aoMarks.ao1} · AO2 {s.aoMarks.ao2} · AO3 {s.aoMarks.ao3} · AO4 {s.aoMarks.ao4}</p>
      {s.guidance && <p className="rounded-xl bg-cyan-400/5 p-3 text-sm text-ink-200 ring-1 ring-inset ring-cyan-400/15"><span className="font-medium text-cyan-300">Marker guidance: </span>{s.guidance}</p>}
    </li>
  );
}
