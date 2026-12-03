'use client';
import { useState } from 'react';
import { Download, NotebookPen } from 'lucide-react';
import { useUser } from '@/components/shell/user-context';
import { rovingKeyDown, rovingTabIndex } from '@/lib/a11y';
import { cn } from '@/lib/utils';
import { Section } from './section';

const LEVELS = [
  { id: 'simple', label: 'Simple' },
  { id: 'standard', label: 'Standard' },
  { id: 'advanced', label: 'Advanced' },
] as const;
type Level = (typeof LEVELS)[number]['id'];

/** Download all 87 topics (plus, optionally, the student's progress) as a ready-to-open Obsidian vault. */
export function ObsidianCard() {
  const user = useUser();
  const initial = (user.preferences?.revisionLevel ?? user.preferences?.explanationLevel ?? 'standard') as Level;
  const [level, setLevel] = useState<Level>(initial);
  const [progress, setProgress] = useState(true);
  const href = `/api/export/obsidian?level=${level}&progress=${progress ? 1 : 0}`;

  return (
    <Section id="obsidian" icon={NotebookPen} title="Export to Obsidian" description="Take your revision notes into Obsidian as a linked vault: one note per topic with definitions, diagrams to draw, model answers and flashcards.">
      <div className="space-y-4">
        <div>
          <p id="obs-level" className="mb-2 text-sm font-medium text-ink-200">Explanation level</p>
          <div role="radiogroup" aria-labelledby="obs-level" className="grid grid-cols-3 gap-1 rounded-2xl bg-white/[0.04] p-1" onKeyDown={(e) => rovingKeyDown(e, LEVELS.map((l) => l.id), level, setLevel)}>
            {LEVELS.map((l, i) => (
              <button key={l.id} type="button" role="radio" aria-checked={level === l.id} tabIndex={rovingTabIndex(level === l.id, i, true)} onClick={() => setLevel(l.id)}
                className={cn('rounded-xl px-3 py-2 text-sm transition', level === l.id ? 'bg-white text-ink-950' : 'text-ink-300 hover:text-white')}>{l.label}</button>
            ))}
          </div>
        </div>
        <label className="flex items-start gap-3 text-sm text-ink-300">
          <input type="checkbox" checked={progress} onChange={(e) => setProgress(e.target.checked)} className="mt-1 size-4 accent-brand-500" />
          <span>Include my progress: topic status, open mistakes and practice paper results. Untick for a clean set of notes to share.</span>
        </label>
        <a href={href} download className="glass inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium text-white transition hover:bg-white/10 active:scale-[0.97]">
          <Download className="size-4" aria-hidden /> Download Obsidian vault (.zip)
        </a>
        <details className="rounded-2xl bg-white/[0.03] p-3.5 text-sm text-ink-300">
          <summary className="cursor-pointer font-medium text-ink-100">How to open it</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Unzip the download. You&apos;ll get a folder called <span className="font-mono text-ink-100">ECONOMIQ</span>.</li>
            <li>In Obsidian choose <span className="text-ink-100">Open folder as vault</span> and pick that folder. On iPhone, save it to Files → On My iPhone → Obsidian first.</li>
            <li>Start at <span className="text-ink-100">Home</span>. <span className="text-ink-100">Specification map</span> is a canvas of every topic; <span className="text-ink-100">Topics</span> is a sortable table (turn on the Bases core plugin).</li>
            <li>Flashcards use the <span className="font-mono text-ink-100">question::answer</span> format of the Spaced Repetition community plugin.</li>
          </ol>
          <p className="mt-2 text-xs text-ink-400">The vault is built when you download it and isn&apos;t stored. Re-download any time to refresh your progress.</p>
        </details>
      </div>
    </Section>
  );
}
