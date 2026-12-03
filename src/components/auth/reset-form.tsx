'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Notice, inputCls } from '@/components/ui/primitives';

// The token arrives in the URL fragment (#token=…), which browsers never send to servers or in Referer headers.
let captured: string | null | undefined;
function readToken() {
  if (captured === undefined) {
    const m = /(?:^|[#&])token=([A-Za-z0-9_-]{20,200})/.exec(window.location.hash);
    captured = m ? m[1] : null;
    // Remove it from the address bar and history once read.
    if (m) history.replaceState(null, '', window.location.pathname);
  }
  return captured;
}
const noSubscribe = () => () => {};

export function ResetForm() {
  const router = useRouter();
  const token = useSyncExternalStore(noSubscribe, readToken, () => undefined);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const password = String(f.get('password') ?? '');
    if (password !== String(f.get('confirm') ?? '')) return setError('The two passwords don’t match.');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong.');
      captured = null;
      router.replace('/home?reset=1');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="card p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-white">Choose a new password</h1>
      {token === undefined ? (
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-white/[0.03]" aria-busy="true" />
      ) : token === null ? (
        <>
          <Notice tone="warn" className="mt-5" title="This link isn't complete">Open the reset link from your email again, or request a new one.</Notice>
          <p className="mt-6 text-center text-sm"><Link href="/forgot-password" className="font-medium text-white underline underline-offset-4">Request a new link</Link></p>
        </>
      ) : (
        <>
          <p className="mt-1.5 text-sm text-ink-300">This will sign you out on every other device.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Field id="password" label="New password" hint="At least 10 characters, including a letter and a number.">
              <div className="relative">
                <input id="password" name="password" type={show ? 'text' : 'password'} required minLength={10} autoComplete="new-password" className={inputCls + ' pr-12'} />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-400 hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>
            <Field id="confirm" label="Confirm new password">
              <input id="confirm" name="confirm" type={show ? 'text' : 'password'} required autoComplete="new-password" className={inputCls} />
            </Field>
            {error && (
              <Notice tone="error">
                {error}
                {/invalid|expired|used/i.test(error) && <> <Link href="/forgot-password" className="font-medium text-white underline underline-offset-4">Request a new link</Link></>}
              </Notice>
            )}
            <Button type="submit" className="w-full" size="lg" loading={loading}>Set new password</Button>
          </form>
        </>
      )}
    </motion.div>
  );
}
