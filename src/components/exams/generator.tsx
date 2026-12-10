'use client';
import { useUser } from '@/components/shell/user-context';
import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronDown, Clock, FileStack, Layers3, Sparkles, Wand2, Calculator, Timer } from 'lucide-react';
import { SPEC_THEMES } from '@/content/spec';
import { Button } from '@/components/ui/button';
import { Badge, Notice } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import { api } from '@/lib/fetcher';
import { DISCLAIMERS } from '@/config/brand';
import { useAiStatus } from './use-ai-status';
import { TestModeBanner } from './test-mode-banner';
import { rovingKeyDown, rovingTabIndex } from '@/lib/a11y';

type Kind = 'paper1' | 'paper2' | 'paper3' | 'mock' | 'custom';
type Difficulty = 'foundation' | 'standard' | 'challenging' | 'advanced';
type QType = 'multiple-choice' | 'definition' | 'calculation' | 'explain' | 'examine' | 'assess' | 'discuss' | 'evaluate' | 'data-response' | 'extended-essay';

const KINDS: { id: Kind; title: string; sub: string; meta: string; themes: number[] }[] = [
  { id: 'paper1', title: 'Paper 1', sub: 'Markets and business behaviour', meta: 'Themes 1 & 3 · 2h · 100 marks', themes: [1, 3] },
  { id: 'paper2', title: 'Paper 2', sub: 'The national and global economy', meta: 'Themes 2 & 4 · 2h · 100 marks', themes: [2, 4] },
  { id: 'paper3', title: 'Paper 3', sub: 'Microeconomics and macroeconomics', meta: 'All themes · 2h · 100 marks', themes: [1, 2, 3, 4] },
  { id: 'mock', title: 'Full mock', sub: 'Papers 1, 2 and 3 as a series', meta: '3 papers · 6h · 300 marks', themes: [1, 2, 3, 4] },
  { id: 'custom', title: 'Custom', sub: 'Your topics, your question types', meta: 'Choose length & format', themes: [1, 2, 3, 4] },
];
const DIFFS: { id: Difficulty; label: string; hint: string }[] = [
  { id: 'foundation', label: 'Foundation', hint: 'Build confidence with clear data and core reasoning.' },
  { id: 'standard', label: 'Standard', hint: 'Typical 9EC0 demand.' },
  { id: 'challenging', label: 'Challenging', hint: 'Unfamiliar contexts and trickier data.' },
  { id: 'advanced', label: 'Advanced', hint: 'Top-grade stretch with synoptic links.' },
];
const QTYPES: { id: QType; label: string }[] = [
  { id: 'multiple-choice', label: 'Multiple choice' }, { id: 'definition', label: 'Definitions' }, { id: 'calculation', label: 'Calculations' },
  { id: 'explain', label: 'Explain' }, { id: 'examine', label: 'Examine' }, { id: 'assess', label: 'Assess' }, { id: 'discuss', label: 'Discuss' },
  { id: 'evaluate', label: 'Evaluate' }, { id: 'data-response', label: 'Data response' }, { id: 'extended-essay', label: '25-mark essay' },
];

export function ExamGenerator() {
  const router = useRouter();
  const user = useUser();
  const sp = useSearchParams();
  const preset = useMemo(() => (sp.get('topics') ?? '').split(',').filter(Boolean), [sp]);
  const status = useAiStatus();
  const [chosenKind, setKind] = useState<Kind>(preset.length ? 'custom' : 'paper1');
  // On the free AI plan only short custom papers fit within its limits.
  const free = status?.freePlan ?? null;
  const kind: Kind = free ? 'custom' : chosenKind;
  // On the free plan the one available option goes first, so phones don't scroll past greyed-out cards.
  const kinds = free ? [...KINDS].sort((a, b) => Number(b.id === 'custom') - Number(a.id === 'custom')) : KINDS;
  const [difficulty, setDifficulty] = useState<Difficulty>(user.preferences?.defaultDifficulty ?? 'standard');
  const [topics, setTopics] = useState<Set<string>>(new Set(preset));
  const [types, setTypes] = useState<Set<QType>>(new Set(['multiple-choice', 'calculation', 'explain', 'examine', 'evaluate']));
  const [marksPicked, setTotalMarks] = useState(40);
  const [countPicked, setQuestionCount] = useState(6);
  const totalMarks = free ? Math.min(marksPicked, free.maxMarks) : marksPicked;
  const questionCount = free ? Math.min(countPicked, free.maxQuestions) : countPicked;
  const [timed, setTimed] = useState(true);
  const [calc, setCalc] = useState(true);
  const [openTheme, setOpenTheme] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const k = KINDS.find((x) => x.id === kind)!;
  const themes = SPEC_THEMES.filter((t) => k.themes.includes(t.id));
  const validCodes = new Set(themes.flatMap((t) => t.sections.flatMap((s) => s.subtopics.map((x) => x.code))));
  const chosen = [...topics].filter((c) => validCodes.has(c));
  const papersNeeded = kind === 'mock' ? 3 : 1;
  const usage = status?.usage.paper;
  const remaining = usage ? Math.max(0, usage.limit - usage.used) : null;
  const blocked = !status?.configured || (remaining !== null && remaining < papersNeeded) || (kind === 'custom' && (!chosen.length || !types.size));

  const toggle = (code: string) => setTopics((s) => { const n = new Set(s); if (n.has(code)) n.delete(code); else n.add(code); return n; });
  const toggleMany = (codes: string[], on: boolean) => setTopics((s) => { const n = new Set(s); codes.forEach((c) => (on ? n.add(c) : n.delete(c))); return n; });

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const body =
        kind === 'mock'
          ? { kind, difficulty, calculatorFriendly: calc }
          : { kind, difficulty, topics: chosen, calculatorFriendly: calc, timed, ...(kind === 'custom' ? { custom: { types: [...types], totalMarks, questionCount } } : {}) };
      const res = await api<{ ids: string[]; seriesId: string | null }>('/api/exams', { method: 'POST', json: body });
      router.push(`/exams/${res.ids[0]}${res.seriesId ? `?series=${res.seriesId}` : ''}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <TestModeBanner show={!!status?.testMode} />
        {status && !status.configured && (
          <Notice tone="warn" title="AI generation isn't configured yet">
            This server has no AI key set (GROQ_API_KEY or ANTHROPIC_API_KEY), so new papers can&apos;t be generated. Revision notes, flashcards and diagrams still work. Ask the site administrator to add the key.
          </Notice>
        )}

        {free && (
          <Notice tone="info" title="Practice questions">
            This site uses a free AI service shared by everyone, so instead of full papers you generate sets of up to {free.maxQuestions} exam-style questions ({free.maxMarks} marks), marked by the AI. They&apos;re usually ready in under a minute. You can make {status?.usage.paper.limit ?? 4} sets a day. Full 100-mark papers will come when the site moves to the paid AI.
          </Notice>
        )}

        <section aria-labelledby="g-kind">
          <h2 id="g-kind" className="mb-3 text-sm font-medium text-ink-300">1 · Choose a paper</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="radiogroup" aria-labelledby="g-kind" onKeyDown={(e) => rovingKeyDown(e, kinds.map((x) => x.id), kind, setKind)}>
            {kinds.map((x, i) => (
              <button key={x.id} role="radio" aria-checked={kind === x.id} tabIndex={rovingTabIndex(kind === x.id, i, true)} onClick={() => setKind(x.id)}
                disabled={!!free && x.id !== 'custom'}
                className={cn('group relative overflow-hidden rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-45', kind === x.id ? 'border-brand-400/60 bg-brand-500/10' : 'border-white/10 bg-white/[0.02] enabled:hover:border-white/20 enabled:hover:bg-white/[0.04]')}>
                {kind === x.id && <motion.span layoutId="kind-glow" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_0%_0%,rgba(124,92,255,.25),transparent_60%)]" />}
                <span className="relative flex items-start justify-between gap-2">
                  <span>
                    <span className="flex items-center gap-2 font-semibold text-white">{x.id === 'mock' ? <FileStack className="size-4 text-cyan-300" /> : x.id === 'custom' ? <Wand2 className="size-4 text-cyan-300" /> : <Layers3 className="size-4 text-cyan-300" />}{free && x.id === 'custom' ? 'Practice questions' : x.title}</span>
                    <span className="mt-1 block text-sm text-ink-200">{free && x.id === 'custom' ? `Up to ${free.maxQuestions} questions on your topics` : x.sub}</span>
                    <span className="mt-2 block text-xs text-ink-400">{free && x.id !== 'custom' ? 'Not available on the free AI plan' : x.meta}</span>
                  </span>
                  <span className={cn('grid size-5 shrink-0 place-items-center rounded-full ring-1', kind === x.id ? 'bg-white text-ink-950 ring-white' : 'ring-white/20')}>{kind === x.id && <Check className="size-3.5" />}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="g-diff">
          <h2 id="g-diff" className="mb-3 text-sm font-medium text-ink-300">2 · Difficulty</h2>
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white/[0.04] p-1 sm:grid-cols-4" role="radiogroup" aria-labelledby="g-diff" aria-describedby="g-diff-hint" onKeyDown={(e) => rovingKeyDown(e, DIFFS.map((d) => d.id), difficulty, setDifficulty)}>
            {DIFFS.map((d, i) => (
              <button key={d.id} role="radio" aria-checked={difficulty === d.id} tabIndex={rovingTabIndex(difficulty === d.id, i, true)} onClick={() => setDifficulty(d.id)} className={cn('relative rounded-xl px-3 py-2.5 text-sm transition', difficulty === d.id ? 'text-ink-950' : 'text-ink-300 hover:text-white')}>
                {difficulty === d.id && <motion.span layoutId="diff-pill" className="absolute inset-0 rounded-xl bg-white" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                <span className="relative font-medium">{d.label}</span>
              </button>
            ))}
          </div>
          <p id="g-diff-hint" className="mt-2 text-xs text-ink-400">{DIFFS.find((d) => d.id === difficulty)?.hint}</p>
        </section>

        {kind !== 'mock' && (
          <section aria-labelledby="g-topics">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 id="g-topics" className="text-sm font-medium text-ink-300">3 · {kind === 'custom' ? 'Topics to assess' : 'Focus topics (optional)'}</h2>
              {chosen.length > 0 && <button className="text-xs text-ink-400 hover:text-white" onClick={() => setTopics(new Set())}>Clear {chosen.length}</button>}
            </div>
            {kind !== 'custom' && <p className="mb-3 text-xs text-ink-400">The paper always covers its full themes like the real exam. Picked topics are weighted more heavily.</p>}
            <div className="space-y-2">
              {themes.map((t) => {
                const codes = t.sections.flatMap((s) => s.subtopics.map((x) => x.code));
                const n = codes.filter((c) => topics.has(c)).length;
                const open = openTheme === t.id;
                return (
                  <div key={t.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
                    <button onClick={() => setOpenTheme(open ? null : t.id)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                      <span className="font-mono text-xs text-cyan-300">T{t.id}</span>
                      <span className="flex-1 text-sm font-medium text-white">{t.title}</span>
                      {n > 0 && <Badge tone="brand">{n}</Badge>}
                      <ChevronDown className={cn('size-4 text-ink-400 transition', open && 'rotate-180')} />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                          <div className="border-t hairline px-2 pb-3">
                            {t.sections.map((s) => {
                              const sc = s.subtopics.map((x) => x.code);
                              const all = sc.every((c) => topics.has(c));
                              return (
                                <div key={s.code} className="pt-3">
                                  <div className="flex items-center justify-between px-2 pb-1">
                                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-400">{s.code} {s.title}</p>
                                    <button onClick={() => toggleMany(sc, !all)} className="text-[11px] text-brand-300 hover:text-white">{all ? 'None' : 'All'}<span className="sr-only"> in {s.code} {s.title}</span></button>
                                  </div>
                                  {s.subtopics.map((st) => (
                                    <label key={st.code} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-white/[0.04]">
                                      <input type="checkbox" className="peer sr-only" checked={topics.has(st.code)} onChange={() => toggle(st.code)} />
                                      <span className={cn('grid size-5 shrink-0 place-items-center rounded-md ring-1 transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400', topics.has(st.code) ? 'bg-brand-500 ring-brand-400' : 'ring-white/20')}>{topics.has(st.code) && <Check className="size-3.5 text-white" />}</span>
                                      <span className="w-11 shrink-0 font-mono text-xs text-ink-400">{st.code}</span>
                                      <span className="text-sm text-ink-100">{st.title}</span>
                                    </label>
                                  ))}
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {kind === 'custom' && (
          <section aria-labelledby="g-custom" className="space-y-5">
            <h2 id="g-custom" className="text-sm font-medium text-ink-300">4 · Question types and length</h2>
            <div className="flex flex-wrap gap-2">
              {QTYPES.map((t) => (
                <button key={t.id} aria-pressed={types.has(t.id)} onClick={() => setTypes((s) => { const n = new Set(s); if (n.has(t.id)) n.delete(t.id); else n.add(t.id); return n; })}
                  className={cn('rounded-full px-3.5 py-2 text-sm ring-1 transition', types.has(t.id) ? 'bg-white text-ink-950 ring-white' : 'text-ink-200 ring-white/15 hover:ring-white/30')}>{t.label}</button>
              ))}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="flex justify-between text-sm text-ink-200"><span>Total marks</span><span className="font-mono text-white">{totalMarks}</span></span>
                <input type="range" min={5} max={free?.maxMarks ?? 100} step={5} value={totalMarks} onChange={(e) => setTotalMarks(Number(e.target.value))} className="mt-3 w-full accent-[#7c5cff]" />
              </label>
              <label className="block">
                <span className="flex justify-between text-sm text-ink-200"><span>Number of questions</span><span className="font-mono text-white">{questionCount}</span></span>
                <input type="range" min={1} max={free?.maxQuestions ?? 20} value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} className="mt-3 w-full accent-[#7c5cff]" />
              </label>
            </div>
          </section>
        )}

        <section aria-labelledby="g-settings">
          <h2 id="g-settings" className="mb-3 text-sm font-medium text-ink-300">Settings</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {kind !== 'mock' && <Toggle icon={<Timer className="size-4" />} label="Timed attempt" hint="1.2 minutes per mark, like the real exam" on={timed} set={setTimed} />}
            <Toggle icon={<Calculator className="size-4" />} label="Calculator-friendly numbers" hint="Calculators are allowed in 9EC0" on={calc} set={setCalc} />
          </div>
        </section>
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="card space-y-4 p-5">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-brand-300">Summary</p>
          <div>
            <p className="text-lg font-semibold text-white">{k.title}</p>
            <p className="text-sm text-ink-300">{k.sub}</p>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-ink-400">Difficulty</dt><dd className="text-white">{DIFFS.find((d) => d.id === difficulty)?.label}</dd></div>
            <div><dt className="text-ink-400">{kind === 'custom' ? 'Topics' : 'Focus'}</dt><dd className="text-white">{kind === 'mock' ? 'Whole spec' : chosen.length || (kind === 'custom' ? 'None yet' : 'Whole paper')}</dd></div>
            <div><dt className="text-ink-400">Marks</dt><dd className="text-white">{kind === 'mock' ? 300 : kind === 'custom' ? `≤ ${totalMarks}` : 100}</dd></div>
            <div><dt className="text-ink-400">Time</dt><dd className="flex items-center gap-1 text-white"><Clock className="size-3.5" />{kind === 'mock' ? '3 × 2h' : kind === 'custom' ? `~${Math.round(totalMarks * 1.2)} min` : '2 hours'}</dd></div>
          </dl>
          {remaining !== null && <p className="text-xs text-ink-400">Free papers left today: <span className="font-mono text-white">{remaining}</span> / {usage?.limit}</p>}
          {error && <Notice tone="error">{error}</Notice>}
          {kind === 'custom' && !chosen.length && <p className="text-xs text-amber-400">Pick at least one topic.</p>}
          <Button className="w-full" size="lg" onClick={submit} loading={busy} disabled={blocked}>
            <Sparkles className="size-4" /> Generate {kind === 'mock' ? 'mock series' : free ? 'questions' : 'paper'}
          </Button>
          <p className="text-[11px] leading-relaxed text-ink-400">Generation takes a few minutes: each section is written, checked by code and reviewed by a second AI pass before you see it. {DISCLAIMERS.generatedPaper}</p>
        </div>
      </aside>
    </div>
  );
}

function Toggle({ icon, label, hint, on, set }: { icon: React.ReactNode; label: string; hint: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => set(!on)} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 text-left hover:bg-white/[0.04]">
      <span className="grid size-9 place-items-center rounded-xl bg-white/5 text-cyan-300">{icon}</span>
      <span className="flex-1"><span className="block text-sm font-medium text-white">{label}</span><span className="block text-xs text-ink-400">{hint}</span></span>
      <span className={cn('relative h-6 w-10 rounded-full transition', on ? 'bg-brand-500' : 'bg-white/15')}><span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', on ? 'left-[18px]' : 'left-0.5')} /></span>
    </button>
  );
}
