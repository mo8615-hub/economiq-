'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Clock, Cloud, CloudOff, FileText, Focus, Loader2, Send, X, Check, AlertTriangle } from 'lucide-react';
import { api } from '@/lib/fetcher';
import { Button } from '@/components/ui/button';
import { Badge, Notice, Skeleton } from '@/components/ui/primitives';
import { Rich } from '@/components/ui/rich';
import { cn } from '@/lib/utils';
import { ExtractCard } from './extract-card';
import { TestModeBanner } from './test-mode-banner';
import { rovingKeyDown, rovingTabIndex, useModal } from '@/lib/a11y';
import type { AnswerRow, AttemptRow, PaperContent, Question } from './types';
import { HandwritingUpload } from './handwriting-upload';

type Data = { attempt: AttemptRow; paper: { id: string; title: string; content: PaperContent; totalMarks: number; durationMinutes: number }; questions: Question[]; answers: AnswerRow[]; serverNow: string };
type Draft = { text: string; selectedOption: string | null; source: AnswerRow['source'] };
type SaveState = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

export function AttemptView({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [save, setSave] = useState<SaveState>('idle');
  const [idx, setIdx] = useState(0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [sheet, setSheet] = useState(false);
  const [focus, setFocus] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  // Server clock minus device clock, so the timer is right even if the device clock is wrong.
  const [offset, setOffset] = useState(0);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const dirty = useRef<Set<string>>(new Set());
  const draftsRef = useRef(drafts);
  useEffect(() => { draftsRef.current = drafts; }, [drafts]);
  const backupKey = `eq-attempt-${id}`;
  const sheetRef = useModal(sheet, () => setSheet(false));
  const confirmRef = useModal(confirm, () => { if (!submitting) setConfirm(false); });

  useEffect(() => {
    api<Data>(`/api/attempts/${id}`)
      .then((d) => {
        if (d.attempt.status !== 'in_progress') {
          router.replace(`/exams/attempt/${id}/results`);
          return;
        }
        setOffset(new Date(d.serverNow).getTime() - Date.now());
        const init: Record<string, Draft> = {};
        for (const a of d.answers) init[a.questionId] = { text: a.text, selectedOption: a.selectedOption, source: a.source };
        // Restore any local backup that is newer than the server copy (e.g. after losing signal).
        try {
          const local = JSON.parse(localStorage.getItem(backupKey) ?? '{}') as Record<string, Draft & { at: number }>;
          for (const [qid, v] of Object.entries(local)) {
            const server = d.answers.find((a) => a.questionId === qid);
            if (!server || new Date(server.updatedAt).getTime() < v.at) {
              init[qid] = { text: v.text, selectedOption: v.selectedOption, source: v.source };
              dirty.current.add(qid);
            }
          }
        } catch {}
        setDrafts(init);
        setChoices(d.attempt.choices ?? {});
        setData(d);
        setNow(Date.now());
      })
      .catch((e) => setError(e.message));
  }, [id, router, backupKey]);

  const flush = useCallback(
    async (qid: string, keepalive = false) => {
      const d = draftsRef.current[qid];
      if (!d) return;
      setSave('saving');
      try {
        const res = await fetch(`/api/attempts/${id}/answers`, {
          method: 'PUT', keepalive, headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ questionId: qid, text: d.text, selectedOption: d.selectedOption, source: d.source }),
        });
        if (!res.ok) throw new Error(String(res.status));
        dirty.current.delete(qid);
        setSave(dirty.current.size ? 'pending' : 'saved');
      } catch {
        setSave('error');
      }
    },
    [id],
  );

  // Retry unsaved answers (restored backups or failed saves) once loaded and whenever we come back online.
  useEffect(() => {
    if (!data) return;
    const retry = () => dirty.current.forEach((q) => flush(q));
    retry();
    window.addEventListener('online', retry);
    const onHide = () => { if (document.visibilityState === 'hidden') dirty.current.forEach((q) => flush(q, true)); };
    document.addEventListener('visibilitychange', onHide);
    return () => { window.removeEventListener('online', retry); document.removeEventListener('visibilitychange', onHide); };
  }, [data, flush]);

  function update(qid: string, patch: Partial<Draft>) {
    setDrafts((prev) => {
      const base: Draft = prev[qid] ?? { text: '', selectedOption: null, source: 'typed' };
      const next = { ...prev, [qid]: { ...base, ...patch } };
      try {
        const local = JSON.parse(localStorage.getItem(backupKey) ?? '{}');
        local[qid] = { ...next[qid], at: Date.now() };
        localStorage.setItem(backupKey, JSON.stringify(local));
      } catch {}
      return next;
    });
    dirty.current.add(qid);
    setSave('pending');
    clearTimeout(timers.current[qid]);
    timers.current[qid] = setTimeout(() => flush(qid), patch.selectedOption !== undefined ? 0 : 900);
  }

  // Clock
  useEffect(() => {
    if (!data?.attempt.timed) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [data?.attempt.timed]);

  const questions = useMemo(() => data?.questions ?? [], [data?.questions]);
  const q = questions[idx];
  const section = data?.paper.content.sections.find((s) => s.id === q?.section);
  const remainingMs = data?.attempt.timed && data.attempt.timeLimitMinutes && now !== null
    ? new Date(data.attempt.startedAt).getTime() + data.attempt.timeLimitMinutes * 60000 - (now + offset)
    : null;
  const required = useMemo(() => questions.filter((x) => !x.choiceGroup || choices[x.choiceGroup] === x.id), [questions, choices]);
  const answered = (x: Question) => { const d = drafts[x.id]; return !!d && (x.content.options ? !!d.selectedOption : d.text.trim().length > 0); };
  const unanswered = required.filter((x) => !answered(x));
  const unchosenGroups = [...new Set(questions.filter((x) => x.choiceGroup).map((x) => x.choiceGroup!))].filter((g) => !choices[g]);

  async function choose(group: string, qid: string) {
    setChoices((c) => ({ ...c, [group]: qid }));
    try {
      await api(`/api/attempts/${id}`, { method: 'PATCH', json: { choiceGroup: group, questionId: qid } });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function submit() {
    setSubmitting(true);
    try {
      Object.values(timers.current).forEach(clearTimeout);
      await Promise.all([...dirty.current].map((qid) => flush(qid)));
      if (dirty.current.size) throw new Error('Some answers could not be saved. Check your connection and try again.');
      await api(`/api/attempts/${id}/submit`, { method: 'POST' });
      localStorage.removeItem(backupKey);
      router.push(`/exams/attempt/${id}/results`);
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
      setConfirm(false);
    }
  }

  // Keyboard: Alt+←/→ to move between questions.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(questions.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [questions.length]);

  if (error && !data) return <Notice tone="error" title="Couldn't open this attempt">{error}</Notice>;
  if (!data || !q) return <div className="space-y-4 p-4"><Skeleton className="h-12" /><Skeleton className="h-72" /></div>;

  const hasExtracts = !!section?.extracts.length;
  const d = drafts[q.id];
  const groupSiblings = q.choiceGroup ? questions.filter((x) => x.choiceGroup === q.choiceGroup) : [];
  const chosen = !q.choiceGroup || choices[q.choiceGroup] === q.id;
  const overtime = remainingMs !== null && remainingMs <= 0;

  return (
    <div className="fixed inset-0 z-[45] flex flex-col bg-ink-950">
      {/* Top bar */}
      <header className="pt-safe border-b hairline bg-ink-950/90 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
          <button onClick={() => router.push(`/exams/${data.paper.id}`)} aria-label="Leave exam (answers are saved)" className="grid size-9 place-items-center rounded-full text-ink-300 hover:bg-white/5 hover:text-white"><X className="size-5" /></button>
          <p className="hidden min-w-0 flex-1 truncate text-sm text-ink-200 sm:block">{data.paper.title}</p>
          <div className="flex-1 sm:hidden" />
          <SaveBadge state={save} />
          {remainingMs !== null && <Timer ms={remainingMs} />}
          <Button size="sm" aria-label="Submit paper" onClick={() => setConfirm(true)}><Send className="size-4" /><span className="hidden sm:inline">Submit</span></Button>
        </div>
        {/* Question navigator */}
        {!focus && (
          <nav aria-label="Questions" className="flex gap-1.5 overflow-x-auto px-3 pb-2.5 sm:px-5">
            {questions.map((x, i) => {
              const isReq = !x.choiceGroup || choices[x.choiceGroup] === x.id;
              return (
                <button key={x.id} onClick={() => setIdx(i)} aria-current={i === idx ? 'step' : undefined}
                  className={cn('relative h-8 shrink-0 rounded-full px-3 font-mono text-xs ring-1 transition',
                    i === idx ? 'bg-white text-ink-950 ring-white' : answered(x) ? 'bg-mint-400/10 text-mint-400 ring-mint-400/30' : isReq ? 'text-ink-200 ring-white/15 hover:ring-white/30' : 'text-ink-400 ring-white/5')}>
                  <span className="sr-only">Question </span>{x.number}
                  <span className="sr-only">{answered(x) ? ', answered' : isReq ? ', not answered' : ', optional, not chosen'}</span>
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <TestModeBanner show={data.paper.content.generatedWith === 'fixture'} />
      {overtime && <div role="alert" className="bg-rose-400/15 px-4 py-2 text-center text-sm text-rose-300">Time is up. Finish your sentence and submit. Time over the limit is recorded.</div>}
      {error && <div role="alert" className="bg-rose-400/10 px-4 py-2 text-center text-sm text-rose-300">{error}</div>}

      <div className="flex min-h-0 flex-1">
        {/* Extracts pane (desktop) */}
        {hasExtracts && !focus && (
          <aside className="hidden w-[46%] max-w-2xl overflow-y-auto border-r hairline p-5 lg:block" aria-label="Extracts">
            {section!.contextTitle && <h2 className="mb-4 text-lg font-semibold text-white">{section!.contextTitle}</h2>}
            <div className="space-y-4">{section!.extracts.map((e) => <ExtractCard key={e.id} extract={e} />)}</div>
          </aside>
        )}

        {/* Question pane */}
        <section className="min-w-0 flex-1 overflow-y-auto" id="question-pane" aria-label="Question">
          <div className="mx-auto max-w-2xl px-4 py-6 pb-32 sm:px-6">
            <AnimatePresence mode="wait">
              <motion.div key={q.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <Badge tone="brand">{section?.title}</Badge>
                  <Badge>{q.commandWord}</Badge>
                  <Badge tone="cyan">{q.marks} mark{q.marks > 1 ? 's' : ''}</Badge>
                  <span className="text-xs text-ink-400">≈ {Math.round(q.marks * 1.2)} min</span>
                </div>

                {q.choiceGroup && (
                  <div className="mb-4 rounded-2xl border border-amber-400/25 bg-amber-400/5 p-3">
                    <p className="text-sm text-amber-300">Answer ONE of: {groupSiblings.map((g) => g.number).join(' or ')}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {groupSiblings.map((g) => (
                        <button key={g.id} onClick={() => { choose(q.choiceGroup!, g.id); setIdx(questions.indexOf(g)); }}
                          className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ring-1', choices[q.choiceGroup!] === g.id ? 'bg-amber-400 text-ink-950 ring-amber-400' : 'text-ink-200 ring-white/15')}>
                          {choices[q.choiceGroup!] === g.id && <Check className="size-3.5" />}I&apos;ll answer {g.number}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <h1 className="sr-only">Question {q.number}</h1>
                <div className="flex gap-3">
                  <span className="font-mono text-lg font-semibold text-brand-300">{q.number}</span>
                  <Rich text={q.content.stem} className="flex-1 space-y-2 text-[17px] leading-relaxed text-white" />
                </div>

                {hasExtracts && !focus && q.content.extractRefs?.length ? (
                  <button onClick={() => setSheet(true)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-cyan-400/10 px-3.5 py-2 text-sm text-cyan-300 ring-1 ring-cyan-400/25 lg:hidden">
                    <FileText className="size-4" /> View Extract{q.content.extractRefs.length > 1 ? 's' : ''} {q.content.extractRefs.join(', ')}
                  </button>
                ) : null}

                <div className={cn('mt-6', !chosen && 'pointer-events-none opacity-40')} aria-disabled={!chosen}>
                  {!chosen && <p className="mb-3 text-sm text-ink-400">Choose this question above to answer it.</p>}
                  {q.content.options ? (
                    <div role="radiogroup" aria-label={`Answer to ${q.number}`} className="grid gap-2.5"
                      onKeyDown={(e) => rovingKeyDown(e, q.content.options!.map((o) => o.key), d?.selectedOption, (k) => update(q.id, { selectedOption: k }))}>
                      {q.content.options.map((o, oi) => {
                        const sel = d?.selectedOption === o.key;
                        return (
                          <button key={o.key} role="radio" aria-checked={sel} tabIndex={rovingTabIndex(sel, oi, !!d?.selectedOption)} onClick={() => update(q.id, { selectedOption: o.key })}
                            className={cn('flex items-start gap-3 rounded-2xl border p-4 text-left transition active:scale-[0.99]', sel ? 'border-brand-400/70 bg-brand-500/15' : 'border-white/10 bg-white/[0.02] hover:border-white/25')}>
                            <span aria-hidden className={cn('grid size-7 shrink-0 place-items-center rounded-full font-mono text-sm ring-1', sel ? 'bg-white text-ink-950 ring-white' : 'text-ink-300 ring-white/20')}>{o.key}</span>
                            <span className="pt-0.5 text-[15px] text-ink-100"><span className="sr-only">{o.key}. </span>{o.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                      <label htmlFor={`ans-${q.id}`} className="sr-only">Your answer to {q.number}</label>
                      <textarea id={`ans-${q.id}`} value={d?.text ?? ''} onChange={(e) => update(q.id, { text: e.target.value, source: d?.source === 'typed' || !d ? 'typed' : d.source })}
                        placeholder={q.marks >= 8 ? 'Plan briefly, then write your answer. Use paragraphs. Describe any diagram in words, e.g. [Diagram: supply shifts left from S1 to S2...]' : 'Type your answer…'}
                        rows={q.marks >= 12 ? 18 : q.marks >= 8 ? 12 : 6} spellCheck
                        className="w-full resize-y rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[16px] leading-relaxed text-white outline-none placeholder:text-ink-400 focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/10" />
                      <div className="mt-2 flex items-center justify-between text-xs text-ink-400">
                        <span>{words(d?.text ?? '')} words{d?.source && d.source !== 'typed' ? ` · from ${d.source === 'pdf' ? 'PDF' : 'handwriting'} (check the transcription)` : ''}</span>
                        <HandwritingUpload attemptId={id} questions={[q]} onText={(qid, text, source) => update(qid, { text: [drafts[qid]?.text, text].filter(Boolean).join('\n\n'), source })} />
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* Bottom controls */}
      <footer className="pb-safe border-t hairline bg-ink-950/90 backdrop-blur-xl">
        <div className="flex items-center gap-2 px-3 py-2.5 sm:px-5">
          <Button variant="secondary" size="sm" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} aria-label="Previous question"><ChevronLeft className="size-4" /></Button>
          <p className="flex-1 text-center text-xs text-ink-400">{required.length - unanswered.length}/{required.length} answered</p>
          <button onClick={() => setFocus((f) => !f)} aria-pressed={focus} className={cn('hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ring-1 sm:inline-flex', focus ? 'bg-white text-ink-950 ring-white' : 'text-ink-300 ring-white/15')}><Focus className="size-3.5" /> Focus</button>
          <Button variant="secondary" size="sm" onClick={() => setIdx((i) => Math.min(questions.length - 1, i + 1))} disabled={idx === questions.length - 1} aria-label="Next question"><ChevronRight className="size-4" /></Button>
        </div>
      </footer>

      {/* Mobile extracts sheet */}
      <AnimatePresence>
        {sheet && section && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-black/60" aria-label="Close extracts" tabIndex={-1} onClick={() => setSheet(false)} />
            <motion.div ref={sheetRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Extracts" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 120) setSheet(false); }}
              className="pb-safe absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-ink-900 p-4">
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/20" />
              <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-white">{section.contextTitle || 'Extracts'}</h2><button onClick={() => setSheet(false)} aria-label="Close" className="grid size-9 place-items-center rounded-full text-ink-300 hover:bg-white/5"><X className="size-5" /></button></div>
              <div className="space-y-4">{section.extracts.map((e) => <ExtractCard key={e.id} extract={e} />)}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit confirmation */}
      <AnimatePresence>
        {confirm && (
          <motion.div className="fixed inset-0 z-50 grid place-items-end p-3 sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-black/60" aria-label="Cancel" tabIndex={-1} onClick={() => !submitting && setConfirm(false)} />
            <motion.div ref={confirmRef} tabIndex={-1} role="alertdialog" aria-modal="true" aria-labelledby="submit-title" aria-describedby="submit-desc" initial={{ y: 30, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30 }} className="card pb-safe relative w-full max-w-md !bg-ink-900 p-6 shadow-2xl">
              <h2 id="submit-title" className="text-lg font-semibold text-white">Submit for marking?</h2>
              <p id="submit-desc" className="mt-1 text-sm text-ink-300">You won&apos;t be able to change your answers afterwards.</p>
              {unchosenGroups.length > 0 && <Notice tone="warn" className="mt-4">You haven&apos;t chosen which optional essay to answer.</Notice>}
              {unanswered.length > 0 ? (
                <div className="mt-4 rounded-xl bg-amber-400/5 p-3 text-sm text-amber-300 ring-1 ring-inset ring-amber-400/20">
                  <p className="flex items-center gap-2"><AlertTriangle className="size-4" />{unanswered.length} unanswered: {unanswered.map((x) => x.number).join(', ')}</p>
                  <p className="mt-1 text-xs text-ink-300">Unanswered questions score 0.</p>
                </div>
              ) : <Notice tone="success" className="mt-4">All required questions answered.</Notice>}
              <div className="mt-6 flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => setConfirm(false)} disabled={submitting} data-autofocus>Keep working</Button>
                <Button className="flex-1" onClick={submit} loading={submitting}>Submit</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  // The live region stays mounted so the first status change is announced; on phones the text is visually hidden.
  const map = {
    idle: null,
    pending: { Icon: Cloud, text: 'Unsaved', cls: 'text-ink-400' },
    saving: { Icon: Loader2, text: 'Saving', cls: 'text-ink-300 [&>svg]:animate-spin' },
    saved: { Icon: Cloud, text: 'Saved', cls: 'text-mint-400' },
    error: { Icon: CloudOff, text: 'Offline – saved on device', cls: 'text-amber-400' },
  }[state];
  return <span className={cn('flex items-center gap-1.5 text-xs', map?.cls)} role="status">{map && <><map.Icon className="size-3.5" aria-hidden /><span className="sr-only sm:not-sr-only">{map.text}</span></>}</span>;
}

function Timer({ ms }: { ms: number }) {
  const over = ms < 0;
  const s = Math.floor(Math.abs(ms) / 1000);
  const t = `${over ? '+' : ''}${Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:` : ''}${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  return (
    <span role="timer" aria-label={`${over ? 'Over time' : 'Time remaining'} ${t}`} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-sm tabular-nums ring-1', over ? 'bg-rose-400/15 text-rose-300 ring-rose-400/30' : ms < 10 * 60000 ? 'text-amber-400 ring-amber-400/30' : 'text-white ring-white/10')}>
      <Clock className="size-3.5" />{t}
    </span>
  );
}
