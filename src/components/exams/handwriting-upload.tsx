'use client';
import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, Notice } from '@/components/ui/primitives';
import type { Question } from './types';
import { useModal } from '@/lib/a11y';

type OcrResponse = {
  result: { answers: { number: string; text: string; confidence: 'high' | 'medium' | 'low' }[]; unassigned: string; notes: string };
  questions: { id: string; number: string }[];
  testMode: boolean;
};

/** Upload photos/PDF of handwriting → transcription the student MUST check and correct before it is used. */
export function HandwritingUpload({ attemptId, questions, onText }: { attemptId: string; questions: Question[]; onText: (questionId: string, text: string, source: 'handwriting' | 'pdf') => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [review, setReview] = useState<{ items: { qid: string; number: string; text: string; confidence: string }[]; notes: string; unassigned: string; source: 'handwriting' | 'pdf'; testMode: boolean } | null>(null);
  const dialog = useModal(!!review, () => setReview(null));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    fd.append('questionIds', questions.map((q) => q.id).join(','));
    try {
      const res = await fetch(`/api/attempts/${attemptId}/ocr`, { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Upload failed (${res.status})`);
      const r = data as OcrResponse;
      const items = r.questions.map((q) => {
        const found = r.result.answers.filter((a) => a.number.replace(/\s/g, '') === q.number);
        return { qid: q.id, number: q.number, text: found.map((a) => a.text).join('\n\n'), confidence: found[0]?.confidence ?? 'low' };
      });
      // Single question: fold unassigned text into it rather than dropping it.
      if (items.length === 1 && r.result.unassigned.trim()) items[0].text = [items[0].text, r.result.unassigned].filter(Boolean).join('\n\n');
      setReview({ items, notes: r.result.notes, unassigned: items.length === 1 ? '' : r.result.unassigned, source: [...files].some((f) => f.type === 'application/pdf') ? 'pdf' : 'handwriting', testMode: r.testMode });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple className="sr-only" tabIndex={-1} aria-label="Handwriting photos or PDF" id={`hw-${questions[0]?.id}`} onChange={(e) => upload(e.target.files)} />
      <span className="flex items-center gap-2">
        {error && <span className="text-rose-400" role="alert">{error}</span>}
        <Button type="button" variant="ghost" size="sm" loading={busy} onClick={() => input.current?.click()}>
          <Camera className="size-4" /> {busy ? 'Reading…' : 'Upload handwriting'}
        </Button>
      </span>
      <AnimatePresence>
        {review && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-end sm:place-items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-black/70" aria-label="Cancel" tabIndex={-1} onClick={() => setReview(null)} />
            <motion.div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="ocr-title" initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }}
              className="pb-safe relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/10 bg-ink-900 p-5 sm:rounded-3xl sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="ocr-title" className="text-lg font-semibold text-white">Check your transcription</h2>
                  <p className="mt-1 text-sm text-ink-300">Correct anything misread before it&apos;s used. It is marked exactly as it appears here. Your photos are not stored.</p>
                </div>
                <button onClick={() => setReview(null)} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full text-ink-300 hover:bg-white/5"><X className="size-5" /></button>
              </div>
              {review.testMode && <p className="mt-3 rounded-lg bg-amber-400/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">Test mode: sample transcription</p>}
              {review.notes && <Notice tone="warn" className="mt-4">{review.notes}</Notice>}
              {review.items.map((it, i) => (
                <div key={it.qid} className="mt-4">
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="font-mono text-sm text-brand-300">{it.number}</span>
                    <Badge tone={it.confidence === 'high' ? 'mint' : it.confidence === 'medium' ? 'amber' : 'rose'}>{it.confidence} confidence</Badge>
                    {/\[illegible\]/.test(it.text) && <span className="flex items-center gap-1 text-xs text-amber-400"><AlertTriangle className="size-3.5" />Fix [illegible] words</span>}
                  </div>
                  <textarea aria-label={`Transcription for ${it.number}`} value={it.text} rows={10}
                    onChange={(e) => setReview((r) => r && { ...r, items: r.items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })}
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-[16px] leading-relaxed text-white outline-none focus:border-brand-400/60" />
                </div>
              ))}
              {review.unassigned && <Notice className="mt-4" title="Text we couldn't match to a question">{review.unassigned}</Notice>}
              <div className="mt-5 flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => setReview(null)}>Discard</Button>
                <Button className="flex-1" onClick={() => { review.items.forEach((it) => it.text.trim() && onText(it.qid, it.text.trim(), review.source)); setReview(null); }}>Use this text</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
