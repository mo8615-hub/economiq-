'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, RotateCcw, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import type { DiagramElement, DiagramSpec, Pt, Tone } from '@/content/diagrams/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const TONE: Record<Tone, string> = {
  demand: '#9a85ff', supply: '#22d3ee', cost: '#ffbe55', revenue: '#34e3a4', neutral: '#e7eaf3', highlight: '#ffffff', gain: '#34e3a4', loss: '#ff6b8b', muted: '#98a1ba',
};

// Plot area inside a 400×320 viewBox, leaving room for axis labels.
const W = 400, H = 320, L = 52, R = 20, T = 22, B = 44;
const sx = (x: number) => L + (x / 100) * (W - L - R);
const sy = (y: number) => H - B - (y / 100) * (H - T - B);

function pathFor(points: Pt[], smooth?: boolean) {
  const p = points.map(([x, y]) => [sx(x), sy(y)] as const);
  if (!smooth || p.length < 3) return p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  // Catmull-Rom → cubic Bézier for smooth curves through every point.
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export function DiagramPlayer({ spec, compact = false, initialStep = 0, staticRender = false, headingLevel = 3 }: { spec: DiagramSpec; compact?: boolean; initialStep?: number; staticRender?: boolean; headingLevel?: 2 | 3 }) {
  const StepHeading = headingLevel === 2 ? 'h2' : 'h3';
  const [step, setStep] = useState(initialStep);
  const [labels, setLabels] = useState(true);
  const [mode, setMode] = useState<'learn' | 'test'>('learn');
  const prefersReduced = useReducedMotion();
  const reduce = staticRender || prefersReduced;
  const s = spec.steps[step];
  const visible = useMemo(() => new Set(s.show), [s]);
  const hl = useMemo(() => new Set(s.highlight ?? []), [s]);

  return (
    <div className="card overflow-hidden p-0">
      <div className="grid gap-0 lg:grid-cols-[1.15fr_1fr]">
        <div className="relative border-b hairline bg-ink-950/40 p-3 sm:p-5 lg:border-b-0 lg:border-r">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y" role="img" aria-labelledby={`${spec.id}-t ${spec.id}-d`}>
            <title id={`${spec.id}-t`}>{spec.title}</title>
            <desc id={`${spec.id}-d`}>{`${s.title}. ${s.text}`}</desc>
            <defs>
              <marker id={`arrow-${spec.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
              </marker>
            </defs>
            {/* axes */}
            <path d={`M${sx(0)},${sy(100) - 6} L${sx(0)},${sy(0)} L${sx(100) + 6},${sy(0)}`} fill="none" stroke="rgba(231,234,243,.55)" strokeWidth="1.4" />
            <text x={sx(0) - 6} y={sy(100) - 9} fill="#c4cadb" fontSize="12" textAnchor="start">{spec.yLabel}</text>
            <text x={sx(100) + 4} y={sy(0) + 30} fill="#c4cadb" fontSize="12" textAnchor="end">{spec.xLabel}</text>
            <text x={sx(0) - 8} y={sy(0) + 14} fill="#7e88a4" fontSize="11" textAnchor="end">O</text>
            <AnimatePresence>
              {spec.elements.filter((e) => visible.has(e.key)).sort(order).map((e) => (
                <motion.g key={e.key} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
                  <Element e={e} highlight={hl.has(e.key)} labels={labels} id={spec.id} reduce={!!reduce} />
                </motion.g>
              ))}
            </AnimatePresence>
          </svg>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button onClick={() => setLabels((v) => !v)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-ink-300 hover:bg-white/5 hover:text-white" aria-pressed={!labels}>
              {labels ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />} {labels ? 'Hide labels' : 'Reveal labels'}
            </button>
            <div className="flex rounded-full bg-white/5 p-1 text-xs" role="group" aria-label="Mode">
              {(['learn', 'test'] as const).map((m) => (
                <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={cn('rounded-full px-3 py-1.5 capitalize transition', mode === m ? 'bg-white text-ink-950' : 'text-ink-300 hover:text-white')}>
                  {m === 'learn' ? 'Step through' : 'Test me'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex min-h-[260px] flex-col p-5 sm:p-6">
          {mode === 'learn' ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.16em] text-ink-400">Step {step + 1} of {spec.steps.length}</span>
                <div className="flex gap-1">
                  {spec.steps.map((_, i) => (
                    <button key={i} onClick={() => setStep(i)} aria-label={`Go to step ${i + 1}`} className={cn('h-1.5 rounded-full transition-all', i === step ? 'w-6 bg-brand-400' : 'w-1.5 bg-white/20 hover:bg-white/40')} />
                  ))}
                </div>
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="mt-4 flex-1" aria-live="polite">
                  <StepHeading className="text-lg font-semibold text-white">{s.title}</StepHeading>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-200">{s.text}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-5 flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setStep((v) => Math.max(0, v - 1))} disabled={step === 0} aria-label="Previous step"><ChevronLeft className="size-4" /></Button>
                {step < spec.steps.length - 1 ? (
                  <Button size="sm" onClick={() => setStep((v) => v + 1)} className="flex-1">Next step <ChevronRight className="size-4" /></Button>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => setStep(0)} className="flex-1"><RotateCcw className="size-4" /> Replay</Button>
                )}
              </div>
              {!compact && spec.explanations && spec.explanations.length > 0 && <Explanations items={spec.explanations} />}
            </>
          ) : (
            <Quiz spec={spec} />
          )}
        </div>
      </div>
    </div>
  );
}

const order = (a: DiagramElement, b: DiagramElement) => rank(a) - rank(b);
const rank = (e: DiagramElement) => ({ area: 0, guide: 1, curve: 2, arrow: 3, point: 4, text: 5 })[e.kind];

function Element({ e, highlight, labels, id, reduce }: { e: DiagramElement; highlight: boolean; labels: boolean; id: string; reduce: boolean }) {
  const color = TONE[e.tone ?? 'neutral'];
  switch (e.kind) {
    case 'curve': {
      const d = pathFor(e.points, e.smooth);
      const end = e.labelAt === 'start' ? e.points[0] : e.points[e.points.length - 1];
      return (
        <>
          <motion.path d={d} fill="none" stroke={color} strokeWidth={highlight ? 3.4 : 2.4} strokeLinecap="round" strokeDasharray={e.dashed ? '6 5' : undefined}
            initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={highlight ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined} />
          {labels && e.label && <text x={sx(end[0]) + 5} y={sy(end[1]) + (end[1] > 90 ? 12 : -4)} fill={color} fontSize="13" fontWeight="600">{e.label}</text>}
        </>
      );
    }
    case 'area':
      return (
        <>
          <path d={pathFor(e.points) + ' Z'} fill={color} fillOpacity={highlight ? 0.38 : 0.2} stroke={color} strokeOpacity={0.4} />
          {labels && e.label && e.labelPos && <text x={sx(e.labelPos[0])} y={sy(e.labelPos[1]) + 4} fill="#fff" fontSize="10.5" textAnchor="middle" style={{ paintOrder: 'stroke', stroke: '#05060a', strokeWidth: 3 }}>{e.label}</text>}
        </>
      );
    case 'point':
      return (
        <>
          <circle cx={sx(e.at[0])} cy={sy(e.at[1])} r={highlight ? 5.5 : 4.5} fill={TONE[e.tone ?? 'highlight']} />
          {labels && e.label && <text x={sx(e.at[0]) + 8} y={sy(e.at[1]) - 7} fill="#fff" fontSize="12" fontWeight="600">{e.label}</text>}
        </>
      );
    case 'guide':
      return (
        <>
          <path d={`M${sx(0)},${sy(e.at[1])} L${sx(e.at[0])},${sy(e.at[1])} L${sx(e.at[0])},${sy(0)}`} fill="none" stroke="rgba(231,234,243,.45)" strokeDasharray="4 4" strokeWidth="1.1" />
          {labels && e.yTick && <text x={sx(0) - 6} y={sy(e.at[1]) + 4} fill="#c4cadb" fontSize="11.5" textAnchor="end">{e.yTick}</text>}
          {labels && e.xTick && <text x={sx(e.at[0])} y={sy(0) + 15} fill="#c4cadb" fontSize="11.5" textAnchor="middle">{e.xTick}</text>}
        </>
      );
    case 'arrow':
      return (
        <g style={{ color: TONE[e.tone ?? 'highlight'] }}>
          <line x1={sx(e.from[0])} y1={sy(e.from[1])} x2={sx(e.to[0])} y2={sy(e.to[1])} stroke="currentColor" strokeWidth="1.8" markerEnd={`url(#arrow-${id})`} />
          {labels && e.label && <text x={(sx(e.from[0]) + sx(e.to[0])) / 2} y={(sy(e.from[1]) + sy(e.to[1])) / 2 - 7} fill="currentColor" fontSize="10.5" textAnchor="middle">{e.label}</text>}
        </g>
      );
    case 'text':
      return labels ? <text x={sx(e.at[0])} y={sy(e.at[1])} fill={TONE[e.tone ?? 'neutral']} fontSize="11.5" textAnchor={e.anchor ?? 'middle'}>{e.text}</text> : null;
  }
}

function Explanations({ items }: { items: { title: string; text: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="mt-6 border-t hairline pt-4">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-ink-400"><HelpCircle className="size-3.5" /> Explain this</p>
      <div className="flex flex-wrap gap-2">
        {items.map((x, i) => (
          <button key={i} onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className={cn('rounded-full px-3 py-1.5 text-xs ring-1 transition', open === i ? 'bg-brand-500/20 text-white ring-brand-400/40' : 'text-ink-200 ring-white/10 hover:bg-white/5')}>
            {x.title}
          </button>
        ))}
      </div>
      {open !== null && <p className="mt-3 text-sm leading-relaxed text-ink-200">{items[open].text}</p>}
    </div>
  );
}

function Quiz({ spec }: { spec: DiagramSpec }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (picked !== null) nextRef.current?.focus({ preventScroll: true }); }, [picked]);
  const q = spec.quiz[i];
  if (!q) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="text-4xl font-semibold text-white">{score}/{spec.quiz.length}</p>
        <p className="mt-1 text-sm text-ink-300">{score === spec.quiz.length ? 'Perfect — you can explain this diagram.' : 'Review the steps and try again.'}</p>
        <Button size="sm" variant="secondary" className="mt-4" onClick={() => { setI(0); setPicked(null); setScore(0); }}><RotateCcw className="size-4" /> Try again</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-1 flex-col">
      <span className="text-xs font-medium uppercase tracking-[0.16em] text-ink-400">Question {i + 1} of {spec.quiz.length}</span>
      <p className="mt-3 font-medium text-white">{q.q}</p>
      <div className="mt-4 space-y-2">
        {q.options.map((o, k) => {
          const state = picked === null ? 'idle' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'idle';
          return (
            <button key={k} disabled={picked !== null} onClick={() => { setPicked(k); if (k === q.answer) setScore((s) => s + 1); }}
              className={cn('flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm ring-1 transition',
                state === 'right' ? 'bg-mint-400/10 text-white ring-mint-400/40' : state === 'wrong' ? 'bg-rose-400/10 text-white ring-rose-400/40' : 'text-ink-200 ring-white/10 hover:bg-white/5')}>
              {o}
              {state === 'right' && <CheckCircle2 className="size-4 shrink-0 text-mint-400" role="img" aria-label="Correct answer" />}
              {state === 'wrong' && <XCircle className="size-4 shrink-0 text-rose-400" role="img" aria-label="Your answer: incorrect" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4" aria-live="polite">
        {picked !== null && (
          <>
            <p className="text-sm leading-relaxed text-ink-200"><span className="sr-only">{picked === q.answer ? 'Correct. ' : 'Incorrect. '}</span>{q.explain}</p>
            {/* The options disable once answered, so hand focus to the next action. */}
            <Button size="sm" className="mt-4 w-full" ref={nextRef} onClick={() => { setI((v) => v + 1); setPicked(null); }}>{i + 1 < spec.quiz.length ? 'Next question' : 'See score'}</Button>
          </>
        )}
      </div>
    </div>
  );
}
