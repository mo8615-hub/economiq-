import { FlaskConical } from 'lucide-react';

/** Shown on every analytics view for demonstration accounts, whose data is sample data. */
export function DemoBanner() {
  return (
    <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/[0.07] p-4 text-sm">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-amber-400" aria-hidden />
      <p className="text-ink-200"><span className="font-semibold text-amber-400">Demonstration account.</span> The progress shown here is sample data for demonstration only. It is not a real student&apos;s results.</p>
    </div>
  );
}
