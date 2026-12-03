'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Star, BookOpen, Lightbulb, GitBranch, Scale, PenLine, Layers, Sparkles, MessageCircle, ChevronDown, AlertTriangle, CheckCircle2, ArrowLeft } from 'lucide-react';
import type { TopicContent, Leveled } from '@/content/types';
import type { DiagramSpec } from '@/content/diagrams/types';
import type { TopicRef } from '@/content';
import { cn } from '@/lib/utils';
import { api } from '@/lib/fetcher';
import { Badge, Card } from '@/components/ui/primitives';
import { Button, ButtonLink } from '@/components/ui/button';
import { Rich } from '@/components/ui/rich';
import { DiagramPlayer } from '@/components/diagrams/diagram-player';
import { rovingKeyDown, rovingTabIndex } from '@/lib/a11y';

const TABS = [
  { id: 'knowledge', label: 'Knowledge', icon: BookOpen },
  { id: 'understanding', label: 'Understanding', icon: Lightbulb },
  { id: 'analysis', label: 'Analysis', icon: GitBranch },
  { id: 'evaluation', label: 'Evaluation', icon: Scale },
  { id: 'exam', label: 'Exam prep', icon: PenLine },
] as const;
type Tab = (typeof TABS)[number]['id'];
type Level = keyof Leveled;
const LEVELS: { id: Level; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'standard', label: 'A level' },
  { id: 'advanced', label: 'Advanced' },
];

export function TopicView({ topic, content, diagrams, prev, next }: { topic: TopicRef; content: TopicContent; diagrams: DiagramSpec[]; prev?: TopicRef; next?: TopicRef }) {
  const [tab, setTab] = useState<Tab>('knowledge');
  const [level, setLevel] = useState<Level>('standard');
  const [status, setStatus] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('eq-level') as Level | null;
    if (saved && ['simple', 'standard', 'advanced'].includes(saved)) setLevel(saved);
    api<{ progress: { status: string }[]; bookmarks: string[] }>(`/api/progress/topic?code=${topic.code}`).then((d) => {
      setStatus(d.progress[0]?.status ?? null);
      setBookmarked(d.bookmarks.includes(topic.code));
    }).catch(() => {});
  }, [topic.code]);

  useEffect(() => {
    api('/api/progress/topic', { method: 'POST', json: { topicCode: topic.code, sectionViewed: tab } }).catch(() => {});
  }, [tab, topic.code]);

  const chooseLevel = (l: Level) => { setLevel(l); localStorage.setItem('eq-level', l); };
  const rate = async (s: 'learning' | 'revised' | 'confident') => {
    setStatus(s);
    await api('/api/progress/topic', { method: 'POST', json: { topicCode: topic.code, status: s } }).catch(() => {});
  };
  const toggleBookmark = async () => {
    const on = !bookmarked;
    setBookmarked(on);
    await api('/api/bookmarks', { method: 'POST', json: { topicCode: topic.code, on } }).catch(() => setBookmarked(!on));
  };

  return (
    <article>
      <Link href="/revision" className="mb-5 inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-white"><ArrowLeft className="size-4" /> Specification</Link>
      <header className="mb-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone="brand" className="font-mono">{topic.code}</Badge>
          <Badge>Theme {topic.themeId}</Badge>
          {topic.papers.map((p) => <Badge key={p} tone="cyan">Paper {p}</Badge>)}
        </div>
        <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-white sm:text-[42px]">{topic.title}</h1>
        <p className="mt-2 text-sm text-ink-400">{topic.sectionCode} {topic.sectionTitle}</p>
        <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-ink-200">{content.summary}</p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={toggleBookmark} aria-pressed={bookmarked}>
            <Star className={cn('size-4', bookmarked && 'fill-amber-400 text-amber-400')} /> {bookmarked ? 'Saved' : 'Save'}
          </Button>
          <ButtonLink href={`/exams/new?topics=${topic.code}`} variant="secondary" size="sm"><Sparkles className="size-4" /> Practice questions</ButtonLink>
          <ButtonLink href={`/revision/flashcards?topic=${topic.code}`} variant="secondary" size="sm"><Layers className="size-4" /> Flashcards</ButtonLink>
          <ButtonLink href={`/tutor?topic=${topic.code}`} variant="secondary" size="sm"><MessageCircle className="size-4" /> Ask the tutor</ButtonLink>
        </div>
      </header>

      <SpecOutcomes outcomes={content.specOutcomes} code={topic.code} />

      <div ref={tabsRef} className="sticky top-[calc(3.5rem+var(--safe-top))] z-20 -mx-4 mb-6 border-b hairline bg-ink-950/85 px-4 backdrop-blur-xl sm:mx-0 sm:px-0 lg:top-0">
        <div className="flex items-center justify-between gap-3">
          <div className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label="Topic sections" onKeyDown={(e) => rovingKeyDown(e, TABS.map((t) => t.id), tab, setTab)}>
            {TABS.map((t, i) => (
              <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={tab === t.id ? `panel-${t.id}` : undefined} tabIndex={rovingTabIndex(tab === t.id, i, true)}
                onClick={() => { setTab(t.id); tabsRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }}
                className={cn('relative flex items-center gap-2 whitespace-nowrap px-3 py-3.5 text-sm transition', tab === t.id ? 'text-white' : 'text-ink-400 hover:text-ink-200')}>
                <t.icon className="size-4" aria-hidden /> {t.label}
                {tab === t.id && <motion.span layoutId="topic-tab" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-brand-400 to-cyan-400" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {(tab === 'knowledge' || tab === 'understanding') && (
        <div className="mb-5 flex items-center gap-3">
          <span className="text-xs text-ink-400">Depth</span>
          <div className="flex rounded-full bg-white/5 p-1 text-xs" role="radiogroup" aria-label="Explanation depth" onKeyDown={(e) => rovingKeyDown(e, LEVELS.map((l) => l.id), level, chooseLevel)}>
            {LEVELS.map((l, i) => (
              <button key={l.id} role="radio" aria-checked={level === l.id} tabIndex={rovingTabIndex(level === l.id, i, true)} onClick={() => chooseLevel(l.id)} className={cn('rounded-full px-3 py-1.5 transition', level === l.id ? 'bg-white text-ink-950' : 'text-ink-300 hover:text-white')}>{l.label}</button>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          {tab === 'knowledge' && <KnowledgePanel c={content} level={level} />}
          {tab === 'understanding' && <UnderstandingPanel c={content} level={level} diagrams={diagrams} />}
          {tab === 'analysis' && <AnalysisPanel c={content} />}
          {tab === 'evaluation' && <EvaluationPanel c={content} />}
          {tab === 'exam' && <ExamPanel c={content} />}
        </motion.div>
      </AnimatePresence>

      <Card className="mt-10">
        <p className="font-medium text-white">How confident are you with {topic.code}?</p>
        <p className="mt-1 text-sm text-ink-400">Your rating feeds your dashboard and revision suggestions.</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {([['learning', 'Still learning', 'amber'], ['revised', 'Revised', 'cyan'], ['confident', 'Confident', 'mint']] as const).map(([s, label, tone]) => (
            <button key={s} onClick={() => rate(s)} aria-pressed={status === s} className={cn('rounded-xl px-3 py-3 text-sm ring-1 transition', status === s ? { amber: 'bg-amber-400/10 text-amber-400 ring-amber-400/40', cyan: 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/40', mint: 'bg-mint-400/10 text-mint-400 ring-mint-400/40' }[tone] : 'text-ink-200 ring-white/10 hover:bg-white/5')}>{label}</button>
          ))}
        </div>
      </Card>

      <nav className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="Adjacent topics">
        {prev ? <Link href={`/revision/${prev.slug}`} className="card p-4 text-sm hover:bg-white/[0.03]"><span className="text-ink-400">← Previous</span><span className="mt-1 block text-white">{prev.code} {prev.title}</span></Link> : <span />}
        {next && <Link href={`/revision/${next.slug}`} className="card p-4 text-right text-sm hover:bg-white/[0.03]"><span className="text-ink-400">Next →</span><span className="mt-1 block text-white">{next.code} {next.title}</span></Link>}
      </nav>
    </article>
  );
}

function SpecOutcomes({ outcomes, code }: { outcomes: TopicContent['specOutcomes']; code: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-6 rounded-2xl border hairline bg-white/[0.02]">
      <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left">
        <span className="text-sm"><span className="font-medium text-white">Specification {code}</span><span className="text-ink-400"> · what you need to know ({outcomes.length})</span></span>
        <ChevronDown className={cn('size-4 text-ink-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="space-y-2 border-t hairline px-5 py-4 text-sm text-ink-200">
          {outcomes.map((o) => <li key={o.ref} className="flex gap-3"><span className="font-mono text-ink-400">{o.ref})</span><span>{o.text}</span></li>)}
          <li className="pt-1 text-xs text-ink-400">Paraphrased from the official Pearson Edexcel 9EC0 specification.</li>
        </ul>
      )}
    </div>
  );
}

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mb-3 mt-8 text-lg font-semibold tracking-tight text-white first:mt-0">{children}</h2>;

function KnowledgePanel({ c, level }: { c: TopicContent; level: Level }) {
  const k = c.knowledge;
  return (
    <div>
      <Card><Rich text={k.notes[level]} className="prose-eq text-[15.5px]" /></Card>
      <H>Key definitions</H>
      <dl className="grid gap-3 sm:grid-cols-2">
        {k.definitions.map((d) => (
          <div key={d.term} className="rounded-2xl border hairline bg-white/[0.02] p-4">
            <dt className="font-medium text-white">{d.term}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-ink-300">{d.definition}</dd>
          </div>
        ))}
      </dl>
      {k.equations.length > 0 && (<><H>Equations</H><div className="space-y-3">{k.equations.map((e) => (
        <div key={e.name} className="rounded-2xl border border-brand-500/20 bg-brand-500/[0.05] p-4">
          <p className="text-xs uppercase tracking-wider text-brand-300">{e.name}</p>
          <p className="mt-1.5 overflow-x-auto font-mono text-[15px] text-white">{e.formula}</p>
          {e.notes && <p className="mt-2 text-sm text-ink-300">{e.notes}</p>}
        </div>))}</div></>)}
      {k.theories.length > 0 && (<><H>Theories</H><div className="space-y-3">{k.theories.map((t) => <Card key={t.name} className="p-4 sm:p-5"><p className="font-medium text-white">{t.name}</p><Rich text={t.explanation} className="prose-eq mt-1.5 text-sm" /></Card>)}</div></>)}
      {k.assumptions.length > 0 && (<><H>Key assumptions</H><ul className="space-y-2 text-[15px] text-ink-200">{k.assumptions.map((a, i) => <li key={i} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan-400" />{a}</li>)}</ul></>)}
    </div>
  );
}

function UnderstandingPanel({ c, level, diagrams }: { c: TopicContent; level: Level; diagrams: DiagramSpec[] }) {
  const u = c.understanding;
  return (
    <div>
      <Card><Rich text={u.explanation[level]} className="prose-eq text-[15.5px]" /></Card>
      <H>Step by step</H>
      <ol className="space-y-3">
        {u.steps.map((s, i) => (
          <li key={i} className="flex gap-4 rounded-2xl border hairline bg-white/[0.02] p-4">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-xs text-white">{i + 1}</span>
            <Rich text={s} className="prose-eq text-[15px]" />
          </li>
        ))}
      </ol>
      {diagrams.length > 0 && (<><H>Diagrams</H><div className="space-y-5">{diagrams.map((d) => <div key={d.id}><p className="mb-2 text-sm font-medium text-ink-200">{d.title}</p><DiagramPlayer spec={d} compact /></div>)}</div></>)}
      <H>Examples</H>
      <div className="grid gap-3 sm:grid-cols-2">
        {u.examples.map((e) => (
          <Card key={e.title} className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2"><p className="font-medium text-white">{e.title}</p><Badge tone={e.kind === 'real-world' ? 'mint' : 'amber'}>{e.kind === 'real-world' ? 'Real world' : 'Illustrative'}</Badge></div>
            <Rich text={e.body} className="prose-eq mt-2 text-sm" />
          </Card>
        ))}
      </div>
    </div>
  );
}

function AnalysisPanel({ c }: { c: TopicContent }) {
  const a = c.analysis;
  return (
    <div>
      <H>Chains of reasoning</H>
      <div className="space-y-4">
        {a.chains.map((ch) => (
          <Card key={ch.title}>
            <p className="font-medium text-white">{ch.title}</p>
            <ol className="mt-4 space-y-0">
              {ch.steps.map((s, i) => (
                <li key={i} className="relative flex gap-4 pb-4 last:pb-0">
                  {i < ch.steps.length - 1 && <span className="absolute left-[11px] top-6 h-full w-px bg-gradient-to-b from-brand-400/60 to-transparent" aria-hidden />}
                  <span className="relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-500/20 text-[11px] text-brand-300 ring-1 ring-brand-400/40">{i + 1}</span>
                  <span className="text-[15px] leading-relaxed text-ink-200">{s}</span>
                </li>
              ))}
            </ol>
          </Card>
        ))}
      </div>
      <H>Short run vs long run</H>
      <Card><Rich text={a.shortVsLongRun} className="prose-eq text-[15px]" /></Card>
      <H>Links across the specification</H>
      <ul className="space-y-2">{a.microMacroLinks.map((l, i) => <li key={i} className="rounded-2xl border hairline bg-white/[0.02] p-4 text-[15px] text-ink-200">{l}</li>)}</ul>
    </div>
  );
}

function EvaluationPanel({ c }: { c: TopicContent }) {
  const e = c.evaluation;
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        {e.points.map((p) => <Card key={p.title} className="p-4 sm:p-5"><p className="font-medium text-white">{p.title}</p><Rich text={p.body} className="prose-eq mt-1.5 text-sm" /></Card>)}
      </div>
      <H>Stakeholders</H>
      <div className="overflow-hidden rounded-2xl border hairline">
        {e.stakeholders.map((s, i) => (
          <div key={s.group} className={cn('grid gap-1 p-4 sm:grid-cols-[180px_1fr] sm:gap-4', i % 2 && 'bg-white/[0.02]')}>
            <p className="font-medium text-white">{s.group}</p><p className="text-sm text-ink-300">{s.impact}</p>
          </div>
        ))}
      </div>
      <H>Limitations of the theory or policy</H>
      <ul className="space-y-2 text-[15px] text-ink-200">{e.limitations.map((l, i) => <li key={i} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-400" />{l}</li>)}</ul>
      <H>What a top-band judgement looks like</H>
      <Card className="border-brand-500/20 bg-brand-500/[0.04]"><Rich text={e.advanced} className="prose-eq text-[15px]" /></Card>
    </div>
  );
}

function ExamPanel({ c }: { c: TopicContent }) {
  const x = c.exam;
  return (
    <div>
      <div className="space-y-4">{x.questions.map((q) => <ExamQuestionCard key={q.id} q={q} />)}</div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <p className="flex items-center gap-2 font-medium text-white"><CheckCircle2 className="size-4 text-mint-400" /> Examiner advice</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-200">{x.examinerAdvice.map((a, i) => <li key={i}>• {a}</li>)}</ul>
        </Card>
        <Card>
          <p className="flex items-center gap-2 font-medium text-white"><AlertTriangle className="size-4 text-amber-400" /> Common mistakes</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-200">{x.commonMistakes.map((a, i) => <li key={i}>• {a}</li>)}</ul>
        </Card>
      </div>
    </div>
  );
}

function ExamQuestionCard({ q }: { q: TopicContent['exam']['questions'][number] }) {
  const [show, setShow] = useState<'none' | 'scheme' | 'model'>('none');
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <Badge tone="brand">{q.commandWord}</Badge>
        <span className="font-mono text-sm text-ink-300">({q.marks} mark{q.marks > 1 ? 's' : ''})</span>
      </div>
      <Rich text={q.question} className="prose-eq mt-3 text-[16px] text-white" />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant={show === 'scheme' ? 'primary' : 'secondary'} onClick={() => setShow(show === 'scheme' ? 'none' : 'scheme')}>Mark scheme</Button>
        <Button size="sm" variant={show === 'model' ? 'primary' : 'secondary'} onClick={() => setShow(show === 'model' ? 'none' : 'model')}>Model answer</Button>
      </div>
      {show === 'scheme' && <ul className="mt-4 space-y-1.5 rounded-xl bg-white/[0.03] p-4 text-sm text-ink-200">{q.markScheme.map((m, i) => <li key={i}>• {m}</li>)}</ul>}
      {show === 'model' && <div className="mt-4 rounded-xl bg-white/[0.03] p-4"><Rich text={q.modelAnswer} className="prose-eq text-sm" /></div>}
      {q.examinerTip && <p className="mt-4 text-sm text-ink-400"><span className="text-cyan-300">Examiner tip:</span> {q.examinerTip}</p>}
    </Card>
  );
}
