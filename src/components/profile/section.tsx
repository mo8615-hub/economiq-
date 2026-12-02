import { cn } from '@/lib/utils';

/** A titled glass card used for every block on the profile page. */
export function Section({ id, icon: Icon, title, description, children, className, tone = 'default' }: {
  id: string; icon: React.ComponentType<{ className?: string }>; title: string; description?: React.ReactNode; children: React.ReactNode; className?: string; tone?: 'default' | 'danger';
}) {
  return (
    <section aria-labelledby={id} className={cn('card relative overflow-hidden p-5 sm:p-6', tone === 'danger' && 'border-rose-400/20', className)}>
      {tone === 'danger' && <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_60%_at_100%_0%,rgba(255,107,139,.08),transparent_60%)]" />}
      <div className="relative mb-5 flex items-start gap-3">
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset', tone === 'danger' ? 'bg-rose-400/10 text-rose-400 ring-rose-400/20' : 'bg-white/[0.04] text-brand-300 ring-white/10')}>
          <Icon className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <h2 id={id} className="text-[17px] font-semibold text-white">{title}</h2>
          {description && <p className="mt-0.5 text-sm leading-relaxed text-ink-300">{description}</p>}
        </div>
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}
