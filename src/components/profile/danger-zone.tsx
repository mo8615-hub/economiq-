'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Notice, inputCls } from '@/components/ui/primitives';
import { api } from '@/lib/fetcher';
import { Section } from './section';

export function DangerZone({ isDemo }: { isDemo: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Section id="danger" icon={AlertTriangle} title="Danger zone" tone="danger" description="Permanently delete your account and everything in it: progress, papers, answers, marks, mistakes and tutor chats. This can’t be undone.">
      {isDemo ? (
        <Notice tone="info">Demonstration accounts can&rsquo;t be deleted.</Notice>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink-400">Tip: download your data first if you want to keep a copy.</p>
          <Button variant="danger" onClick={() => setOpen(true)} className="w-full sm:w-auto"><Trash2 className="size-4" /> Delete account</Button>
        </div>
      )}
      {/* Portalled so no transformed ancestor can trap the fixed-position overlay. */}
      {typeof document !== 'undefined' && createPortal(<AnimatePresence>{open && <DeleteDialog onClose={() => setOpen(false)} />}</AnimatePresence>, document.body)}
    </Section>
  );
}

function DeleteDialog({ onClose }: { onClose: () => void }) {
  const [password, setPassword] = useState('');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const first = useRef<HTMLInputElement>(null);
  const ready = !!password && typed === 'DELETE';

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [busy, onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError(null);
    try {
      await api('/api/account', { method: 'DELETE', json: { password, confirm: 'DELETE' } });
      try { localStorage.removeItem('eq-level'); localStorage.removeItem('eq-reduced-motion'); } catch { /* ignore */ }
      window.location.href = '/';
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={() => !busy && onClose()} aria-hidden />
      <motion.div role="alertdialog" aria-modal="true" aria-labelledby="del-title" aria-describedby="del-desc"
        initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0, scale: 0.98 }} transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        className="card relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-b-none border-rose-400/20 p-5 sm:rounded-b-[var(--radius-card)] sm:p-6"
        style={{ paddingBottom: 'calc(1.25rem + var(--safe-bottom))' }}>
        <button type="button" onClick={onClose} disabled={busy} className="absolute right-3 top-3 grid size-10 place-items-center rounded-full text-ink-400 hover:bg-white/5 hover:text-white" aria-label="Close">
          <X className="size-4" />
        </button>
        <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-rose-400/10 text-rose-400 ring-1 ring-inset ring-rose-400/25"><Trash2 className="size-5" /></div>
        <h2 id="del-title" className="text-lg font-semibold text-white">Delete your account?</h2>
        <p id="del-desc" className="mt-1.5 text-sm leading-relaxed text-ink-300">All your progress, papers, answers, marks, mistakes and tutor chats will be permanently erased and you&rsquo;ll be signed out everywhere.</p>
        <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
          <Field id="del-pw" label="Your password">
            <input ref={first} id="del-pw" type="password" className={inputCls} value={password} autoComplete="current-password" onChange={(e) => { setPassword(e.target.value); setError(null); }} />
          </Field>
          <Field id="del-confirm" label="Type DELETE to confirm">
            <input id="del-confirm" className={inputCls} value={typed} autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder="DELETE" onChange={(e) => { setTyped(e.target.value); setError(null); }} />
          </Field>
          {error && <Notice tone="error">{error}</Notice>}
          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
            <Button type="submit" variant="danger" loading={busy} disabled={!ready}>Delete permanently</Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
