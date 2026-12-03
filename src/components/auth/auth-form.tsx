'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Notice, inputCls } from '@/components/ui/primitives';

const noSubscribe = () => () => {};

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const thisYear = useSyncExternalStore(noSubscribe, () => new Date().getFullYear(), () => null);
  const years = thisYear ? [thisYear, thisYear + 1, thisYear + 2] : [];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const f = new FormData(e.currentTarget);
    const body =
      mode === 'login'
        ? { email: f.get('email'), password: f.get('password') }
        : { email: f.get('email'), password: f.get('password'), displayName: f.get('displayName'), examYear: f.get('examYear') || undefined, agreeTerms: f.get('agreeTerms') === 'on' };
    try {
      const res = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong.');
      router.replace(mode === 'register' ? '/home?welcome=1' : '/home');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="card p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-white">{mode === 'login' ? 'Welcome back' : 'Create your free account'}</h1>
      <p className="mt-1.5 text-sm text-ink-300">{mode === 'login' ? 'Sign in to continue revising.' : 'We only ask for what we need. No payment details, ever.'}</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        {mode === 'register' && (
          <Field id="displayName" label="Display name" hint="A first name or nickname is fine — no need for your full name.">
            <input id="displayName" name="displayName" required maxLength={40} autoComplete="nickname" className={inputCls} />
          </Field>
        )}
        <Field id="email" label="Email">
          <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" className={inputCls} />
        </Field>
        <Field id="password" label="Password" hint={mode === 'register' ? 'At least 10 characters, including a letter and a number.' : undefined}>
          <div className="relative">
            <input id="password" name="password" type={show ? 'text' : 'password'} required minLength={mode === 'register' ? 10 : 1} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className={inputCls + ' pr-12'} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-400 hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        {mode === 'register' && (
          <>
            <Field id="examYear" label="Exam year (optional)" hint="Helps us pace your revision. You can change it later.">
              <select id="examYear" name="examYear" className={inputCls} defaultValue="">
                <option value="">Prefer not to say</option>
                {years.map((y) => <option key={y} value={String(y)}>Summer {y}</option>)}
              </select>
            </Field>
            <label className="flex items-start gap-3 text-sm text-ink-300">
              <input type="checkbox" name="agreeTerms" required className="mt-1 size-4 accent-brand-500" />
              <span>I agree to the <Link href="/terms" className="text-white underline underline-offset-2">terms</Link> and have read the <Link href="/privacy" className="text-white underline underline-offset-2">privacy notice</Link>. If I am under 13, I have a parent or guardian&apos;s permission.</span>
            </label>
          </>
        )}
        {mode === 'login' && <p className="-mt-1 text-right text-sm"><Link href="/forgot-password" className="text-ink-300 underline decoration-white/20 underline-offset-4 hover:text-white">Forgot your password?</Link></p>}
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" className="w-full" size="lg" loading={loading}>{mode === 'login' ? 'Sign in' : 'Create account'}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-300">
        {mode === 'login' ? (
          <>New here? <Link href="/register" className="font-medium text-white underline underline-offset-4">Create a free account</Link></>
        ) : (
          <>Already have an account? <Link href="/login" className="font-medium text-white underline underline-offset-4">Sign in</Link></>
        )}
      </p>
    </motion.div>
  );
}
