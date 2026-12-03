import { cn } from '@/lib/utils';
import { AlertTriangle, Info, CheckCircle2, XCircle } from 'lucide-react';

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card p-5 sm:p-6', className)} {...p} />;
}

export function Badge({ className, tone = 'neutral', ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: 'neutral' | 'brand' | 'cyan' | 'mint' | 'amber' | 'rose' }) {
  const tones = {
    neutral: 'bg-white/6 text-ink-200 ring-white/10',
    brand: 'bg-brand-500/15 text-brand-300 ring-brand-500/30',
    cyan: 'bg-cyan-400/10 text-cyan-300 ring-cyan-400/25',
    mint: 'bg-mint-400/10 text-mint-400 ring-mint-400/25',
    amber: 'bg-amber-400/10 text-amber-400 ring-amber-400/25',
    rose: 'bg-rose-400/10 text-rose-400 ring-rose-400/25',
  };
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', tones[tone], className)} {...p} />;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: React.ReactNode; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-brand-300">{eyebrow}</p>}
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-white sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-300">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Notice({ tone = 'info', title, children, className }: { tone?: 'info' | 'warn' | 'error' | 'success'; title?: string; children?: React.ReactNode; className?: string }) {
  const map = {
    info: { Icon: Info, cls: 'border-cyan-400/25 bg-cyan-400/5 text-cyan-300' },
    warn: { Icon: AlertTriangle, cls: 'border-amber-400/25 bg-amber-400/5 text-amber-400' },
    error: { Icon: XCircle, cls: 'border-rose-400/25 bg-rose-400/5 text-rose-400' },
    success: { Icon: CheckCircle2, cls: 'border-mint-400/25 bg-mint-400/5 text-mint-400' },
  }[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-2xl border p-4 text-sm', map.cls, className)}>
      <map.Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 text-ink-200">
        {title && <p className="mb-0.5 font-medium text-white">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function Field({ label, hint, error, children, id }: { label: string; hint?: string; error?: string; children: React.ReactNode; id: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink-200">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-ink-400">{hint}</p>}
      {error && <p className="text-xs text-rose-400" role="alert">{error}</p>}
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white placeholder:text-ink-400 outline-none transition focus:border-brand-400/70 focus:bg-white/[0.05] focus:ring-4 focus:ring-brand-500/15';

export function Progress({ value, label, className, tone = 'brand' }: { value: number; label: string; className?: string; tone?: 'brand' | 'mint' | 'amber' | 'rose' }) {
  const color = { brand: 'from-brand-500 to-cyan-400', mint: 'from-mint-400 to-cyan-400', amber: 'from-amber-400 to-rose-400', rose: 'from-rose-400 to-amber-400' }[tone];
  return (
    <div className={cn('h-2 overflow-hidden rounded-full bg-white/[0.06]', className)} role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full bg-gradient-to-r transition-[width] duration-700 ease-[cubic-bezier(.16,1,.3,1)]', color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Ring({ value, size = 120, stroke = 10, label, sub }: { value: number; size?: number; stroke?: number; label?: React.ReactNode; sub?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs>
          <linearGradient id="ringg" x1="0" x2="1"><stop offset="0" stopColor="#7c5cff" /><stop offset="1" stopColor="#22d3ee" /></linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.07)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke="url(#ringg)" strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)' }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="text-2xl font-semibold tabular-nums text-white">{label ?? `${Math.round(v)}%`}</div>
          {sub && <div className="text-[11px] uppercase tracking-wider text-ink-400">{sub}</div>}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon?: React.ReactNode; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/10 px-6 py-12 text-center">
      {icon && <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-white/5 text-brand-300">{icon}</div>}
      <p className="font-medium text-white">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-ink-300">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden />;
}
