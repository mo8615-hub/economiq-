'use client';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'motion/react';
import { MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Notice, inputCls } from '@/components/ui/primitives';

export function ForgotForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const email = String(new FormData(e.currentTarget).get('email') ?? '');
    try {
      const res = await fetch('/api/auth/forgot', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong.');
      setSent(data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="card p-6 sm:p-8">
      {sent ? (
        <div role="status">
          <span className="grid size-11 place-items-center rounded-2xl bg-mint-400/10 text-mint-400 ring-1 ring-mint-400/25"><MailCheck className="size-5" aria-hidden /></span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">Check your email</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-300">{sent}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-300">The link expires in 30 minutes and works once.</p>
          <p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-white underline underline-offset-4">Back to sign in</Link></p>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Reset your password</h1>
          <p className="mt-1.5 text-sm text-ink-300">Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Field id="email" label="Email">
              <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" className={inputCls} />
            </Field>
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" className="w-full" size="lg" loading={loading}>Send reset link</Button>
          </form>
          <p className="mt-6 text-center text-sm text-ink-300">Remembered it? <Link href="/login" className="font-medium text-white underline underline-offset-4">Sign in</Link></p>
        </>
      )}
    </motion.div>
  );
}
