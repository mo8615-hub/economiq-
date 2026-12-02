export function TestModeBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div role="status" className="mb-4 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
      Test mode — fixed sample content, not real AI output
    </div>
  );
}
