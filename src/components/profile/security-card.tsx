'use client';
import { useState } from 'react';
import { Check, Eye, EyeOff, KeyRound, LogOut, MonitorSmartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Notice, inputCls } from '@/components/ui/primitives';
import { api, hardNavigate } from '@/lib/fetcher';
import { cn } from '@/lib/utils';
import { Section } from './section';

function clientPasswordProblem(pw: string) {
  if (!pw) return null;
  if (pw.length < 10) return 'Use at least 10 characters.';
  if (pw.length > 200) return 'Password is too long.';
  if (!/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) return 'Include at least one letter and one number.';
  return null;
}

export function SecurityCard({ isDemo }: { isDemo: boolean }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: 'success' | 'error'; msg: string } | null>(null);
  const [signingOut, setSigningOut] = useState<'one' | 'all' | null>(null);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const weak = clientPasswordProblem(next);
  const mismatch = confirm && confirm !== next ? 'Passwords don’t match.' : undefined;
  const canSubmit = !!current && !!next && !weak && confirm === next;

  async function change(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    setStatus(null);
    try {
      await api('/api/account/password', { method: 'POST', json: { currentPassword: current, newPassword: next } });
      setCurrent(''); setNext(''); setConfirm('');
      setStatus({ tone: 'success', msg: 'Password changed. Other devices have been signed out; this one stays signed in.' });
    } catch (err) {
      setStatus({ tone: 'error', msg: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function signOut(all: boolean) {
    setSigningOut(all ? 'all' : 'one');
    setSignOutError(null);
    try {
      if (all) await api('/api/account/sessions', { method: 'POST', json: { all: true } });
      else await api('/api/auth/logout', { method: 'POST' });
      hardNavigate('/login');
    } catch (err) {
      setSignOutError((err as Error).message);
      setSigningOut(null);
    }
  }

  const type = show ? 'text' : 'password';
  return (
    <Section id="security" icon={KeyRound} title="Security" description="Change your password or sign out of your devices.">
      {isDemo ? (
        <Notice tone="info">This is a shared demonstration account, so its password can&rsquo;t be changed.</Notice>
      ) : (
        <form onSubmit={change} className="space-y-4" noValidate>
          {/* Lets password managers associate the new password with this account. */}
          <Field id="pw-current" label="Current password">
            <div className="relative">
              <input id="pw-current" type={type} className={cn(inputCls, 'pr-12')} value={current} autoComplete="current-password" onChange={(e) => { setCurrent(e.target.value); setStatus(null); }} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full text-ink-400 hover:text-white" aria-label={show ? 'Hide passwords' : 'Show passwords'} aria-pressed={show}>
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pw-new" label="New password" hint="At least 10 characters with a letter and a number." error={weak ?? undefined}>
              <input id="pw-new" type={type} className={inputCls} value={next} autoComplete="new-password" onChange={(e) => { setNext(e.target.value); setStatus(null); }} />
            </Field>
            <Field id="pw-confirm" label="Confirm new password" error={mismatch}>
              <input id="pw-confirm" type={type} className={inputCls} value={confirm} autoComplete="new-password" onChange={(e) => { setConfirm(e.target.value); setStatus(null); }} />
            </Field>
          </div>
          {status?.tone === 'error' && <Notice tone="error">{status.msg}</Notice>}
          {status?.tone === 'success' && <p className="flex items-start gap-1.5 text-sm text-mint-400" role="status"><Check className="mt-0.5 size-4 shrink-0" />{status.msg}</p>}
          <div className="flex justify-end">
            <Button type="submit" variant="secondary" loading={busy} disabled={!canSubmit} className="w-full sm:w-auto">Update password</Button>
          </div>
        </form>
      )}

      <div className="mt-6 border-t hairline pt-5">
        <h3 className="mb-3 text-sm font-medium text-ink-200">Sessions</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => signOut(false)} loading={signingOut === 'one'} disabled={!!signingOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
          <Button variant="ghost" className="ring-1 ring-inset ring-white/10" onClick={() => signOut(true)} loading={signingOut === 'all'} disabled={!!signingOut}>
            <MonitorSmartphone className="size-4" /> Sign out of all devices
          </Button>
        </div>
        {signOutError && <Notice tone="error" className="mt-3">{signOutError}</Notice>}
      </div>
    </Section>
  );
}
