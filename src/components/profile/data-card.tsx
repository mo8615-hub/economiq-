import Link from 'next/link';
import { Download, ShieldCheck } from 'lucide-react';
import { Section } from './section';
import type { AccountData } from './prefs';

export function DataCard({ counts }: { counts: AccountData['counts'] }) {
  const stats = [
    { label: 'Papers', value: counts.papers },
    { label: 'Attempts', value: counts.attempts },
    { label: 'Flashcards', value: counts.flashcardReviews },
    { label: 'Mistakes', value: counts.mistakes },
  ];
  return (
    <Section id="data" icon={ShieldCheck} title="Your data" description="You own your study data. Download a full copy at any time.">
      <dl className="mb-5 grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-2 py-3 text-center">
            <dd className="text-lg font-semibold tabular-nums text-white">{s.value}</dd>
            <dt className="truncate text-[11px] text-ink-400">{s.label}</dt>
          </div>
        ))}
      </dl>
      <ul className="mb-5 space-y-2 text-sm leading-relaxed text-ink-300">
        <li className="flex gap-2"><Dot />We store only your email, display name and your study data (progress, papers, answers, marks and tutor chats).</li>
        <li className="flex gap-2"><Dot />Photos and PDFs of handwriting are processed in memory to read your answer, then discarded. Only the text you confirm is saved.</li>
        <li className="flex gap-2"><Dot />To mark answers and reply in the tutor, the relevant text is processed by our AI provider (Anthropic&rsquo;s Claude). Please keep personal details out of your answers.</li>
      </ul>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* A plain link so the browser handles the attachment download natively (works on iOS Safari too). */}
        <a href="/api/account/export" download className="glass inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium text-white transition hover:bg-white/10 active:scale-[0.97]">
          <Download className="size-4" /> Download my data (JSON)
        </a>
        <p className="text-sm text-ink-400">
          Read our <Link href="/privacy" className="text-ink-200 underline decoration-white/20 underline-offset-4 hover:text-white">privacy notice</Link> and{' '}
          <Link href="/terms" className="text-ink-200 underline decoration-white/20 underline-offset-4 hover:text-white">terms</Link>.
        </p>
      </div>
    </Section>
  );
}

function Dot() {
  return <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-gradient-to-br from-brand-400 to-cyan-400" />;
}
