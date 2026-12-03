'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Check, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Notice, inputCls } from '@/components/ui/primitives';
import { api } from '@/lib/fetcher';
import { cn } from '@/lib/utils';
import { Section } from './section';
import { DIFFICULTIES, EXAM_YEARS, REVISION_LEVELS } from './prefs-options';
import type { AccountData, ProfilePreferences } from './prefs';
import { rovingKeyDown, rovingTabIndex } from '@/lib/a11y';

type Difficulty = (typeof DIFFICULTIES)[number];
type Level = (typeof REVISION_LEVELS)[number];

const DIFF_LABEL: Record<Difficulty, string> = { foundation: 'Foundation', standard: 'Standard', challenging: 'Challenging', advanced: 'Advanced' };
const LEVEL: Record<Level, { label: string; hint: string }> = {
  simple: { label: 'Simple', hint: 'Plain-English explanations to build understanding first.' },
  standard: { label: 'Standard', hint: 'Exam-ready depth for most of your revision.' },
  advanced: { label: 'Advanced', hint: 'Extra evaluation, synoptic links and stretch content.' },
};

/** Applies device-side preferences immediately so they take effect without a reload. */
export function applyLocalPreferences(p: ProfilePreferences) {
  if (typeof window === 'undefined') return;
  try {
    if (p.revisionLevel) localStorage.setItem('eq-level', p.revisionLevel);
    if (p.reducedMotion !== undefined) localStorage.setItem('eq-reduced-motion', String(p.reducedMotion));
  } catch {
    /* storage may be unavailable in private mode */
  }
  if (p.reducedMotion !== undefined) document.documentElement.dataset.reducedMotion = String(p.reducedMotion);
}

export function PreferencesForm({ data, onSaved }: { data: AccountData; onSaved: (d: AccountData) => void }) {
  const router = useRouter();
  const p = data.preferences;
  const [displayName, setDisplayName] = useState(data.profile.displayName);
  const [examYear, setExamYear] = useState<string>(p.examYear ?? '');
  const [difficulty, setDifficulty] = useState<Difficulty>(p.defaultDifficulty ?? 'standard');
  const [level, setLevel] = useState<Level>(p.revisionLevel ?? 'standard');
  const [goal, setGoal] = useState<number>(p.dailyGoalMinutes ?? 30);
  const [reduced, setReduced] = useState<boolean>(p.reducedMotion ?? false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; msg: string } | null>(null);

  const nameError = displayName.trim().length === 0 ? 'Choose a display name.' : displayName.trim().length > 40 ? 'Keep your display name under 40 characters.' : undefined;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (nameError) return;
    setBusy(true);
    setStatus(null);
    const preferences: ProfilePreferences = { defaultDifficulty: difficulty, revisionLevel: level, dailyGoalMinutes: goal, reducedMotion: reduced };
    if (examYear) preferences.examYear = examYear as ProfilePreferences['examYear'];
    try {
      const next = await api<AccountData>('/api/account', { method: 'PATCH', json: { displayName: displayName.trim(), preferences } });
      applyLocalPreferences(preferences);
      onSaved(next);
      setStatus({ tone: 'success', msg: 'Preferences saved.' });
      router.refresh(); // refresh the server-rendered user (e.g. display name in greetings)
    } catch (err) {
      setStatus({ tone: 'error', msg: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Section id="prefs" icon={SlidersHorizontal} title="Preferences" description="Personalise how ECONOMIQ sets up your revision and practice papers.">
      <form onSubmit={save} className="space-y-6" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="pf-name" label="Display name" error={nameError} hint="Shown on your home screen. 1–40 characters.">
            <input id="pf-name" className={inputCls} value={displayName} maxLength={40} autoComplete="nickname" onChange={(e) => { setDisplayName(e.target.value); setStatus(null); }} />
          </Field>
          <Field id="pf-year" label="Exam year" hint="When you sit your A level papers.">
            <div className="relative">
              <select id="pf-year" className={cn(inputCls, 'appearance-none pr-10')} value={examYear} onChange={(e) => { setExamYear(e.target.value); setStatus(null); }}>
                <option value="" disabled>Choose a year</option>
                {EXAM_YEARS.map((y) => <option key={y} value={y} className="bg-ink-900">Summer {y}</option>)}
              </select>
              <span aria-hidden className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-400">▾</span>
            </div>
          </Field>
        </div>

        <Segmented id="pf-diff" label="Default paper difficulty" hint="Pre-selected when you generate a new paper." value={difficulty} onChange={(v) => { setDifficulty(v); setStatus(null); }}
          options={DIFFICULTIES.map((d) => ({ id: d, label: DIFF_LABEL[d] }))} cols="grid-cols-2 sm:grid-cols-4" />

        <Segmented id="pf-level" label="Revision depth" hint={LEVEL[level].hint} value={level} onChange={(v) => { setLevel(v); setStatus(null); }}
          options={REVISION_LEVELS.map((l) => ({ id: l, label: LEVEL[l].label }))} cols="grid-cols-3" />

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <label htmlFor="pf-goal" className="text-sm font-medium text-ink-200">Daily study goal</label>
            <span className="text-sm tabular-nums text-white">{goal} min</span>
          </div>
          <input id="pf-goal" type="range" min={10} max={240} step={5} value={goal} onChange={(e) => { setGoal(Number(e.target.value)); setStatus(null); }}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/[0.08] accent-brand-400" aria-valuetext={`${goal} minutes`} />
          <div className="mt-1.5 flex justify-between text-[11px] text-ink-400"><span>10 min</span><span>4 hours</span></div>
        </div>

        <label htmlFor="pf-motion" className="flex cursor-pointer items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium text-white">Reduce motion</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">Turns off most animations on this device. Your system setting is always respected too.</span>
          </span>
          <span className="relative shrink-0">
            <input id="pf-motion" type="checkbox" role="switch" className="peer sr-only" checked={reduced} onChange={(e) => { setReduced(e.target.checked); setStatus(null); }} />
            <span aria-hidden className="block h-7 w-12 rounded-full bg-white/10 ring-1 ring-inset ring-white/10 transition peer-checked:bg-brand-500 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-300" />
            <span aria-hidden className="absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
          </span>
        </label>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-5 min-w-0" aria-live="polite">
            {status?.tone === 'success' && <p className="flex items-center gap-1.5 text-sm text-mint-400"><Check className="size-4" />{status.msg}</p>}
          </div>
          <Button type="submit" loading={busy} disabled={!!nameError} className="w-full sm:w-auto">Save preferences</Button>
        </div>
        {status?.tone === 'error' && <Notice tone="error">{status.msg}</Notice>}
      </form>
    </Section>
  );
}

function Segmented<T extends string>({ id, label, hint, value, onChange, options, cols }: {
  id: string; label: string; hint?: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; cols: string;
}) {
  return (
    <div>
      <p id={id} className="mb-2 text-sm font-medium text-ink-200">{label}</p>
      <div className={cn('grid gap-1 rounded-2xl bg-white/[0.04] p-1', cols)} role="radiogroup" aria-labelledby={id} onKeyDown={(e) => rovingKeyDown(e, options.map((o) => o.id), value, onChange)}>
        {options.map((o, i) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} tabIndex={rovingTabIndex(value === o.id, i, true)} onClick={() => onChange(o.id)}
            className={cn('relative min-h-11 rounded-xl px-3 py-2.5 text-sm transition', value === o.id ? 'text-ink-950' : 'text-ink-300 hover:text-white')}>
            {value === o.id && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-xl bg-white" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <span className="relative font-medium">{o.label}</span>
          </button>
        ))}
      </div>
      {hint && <p className="mt-2 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}
