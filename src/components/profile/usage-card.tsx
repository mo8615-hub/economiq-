import { Gift, FileText, PenLine, MessageCircle, ScanLine } from 'lucide-react';
import { Badge, Progress } from '@/components/ui/primitives';
import { Section } from './section';
import type { AccountData } from './prefs';

const METERS = [
  { key: 'paper', label: 'Practice papers', icon: FileText },
  { key: 'marking', label: 'AI markings', icon: PenLine },
  { key: 'tutor', label: 'Tutor messages', icon: MessageCircle },
  { key: 'ocr', label: 'Handwriting scans', icon: ScanLine },
] as const;

export function UsageCard({ usage, plan }: { usage: AccountData['usage']; plan: AccountData['profile']['plan'] }) {
  return (
    <Section id="plan" icon={Gift} title="Your plan" description="Free – everything included during launch.">
      <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-brand-400/20 bg-[linear-gradient(120deg,rgba(124,92,255,.14),rgba(34,211,238,.06))] p-4">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white">{plan === 'premium' ? 'Premium' : 'Free launch plan'}</p>
          <p className="mt-0.5 text-sm text-ink-300">Every revision tool, AI paper and examiner-style marking is included. No card needed.</p>
        </div>
        <Badge tone="mint">£0</Badge>
      </div>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-medium text-ink-200">Today&rsquo;s usage</h3>
        <span className="text-xs text-ink-400">Rolling 24 hours</span>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {METERS.map(({ key, label, icon: Icon }) => {
          const { used, limit } = usage[key];
          const value = limit > 0 ? (used / limit) * 100 : 0;
          const full = used >= limit;
          return (
            <li key={key} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <Icon className="size-4 shrink-0 text-cyan-300" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm text-ink-200">{label}</span>
                <span className="text-sm tabular-nums text-white">{used}<span className="text-ink-400"> / {limit}</span></span>
              </div>
              <Progress label={`${label} used`} value={value} tone={full ? 'rose' : value >= 75 ? 'amber' : 'brand'} />
              {full && <p className="mt-2 text-xs text-rose-400">Limit reached – frees up as older uses pass 24 hours.</p>}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-ink-400">Limits keep the service fair and protect it from abuse. Each use counts for 24 hours, then frees up again.</p>
    </Section>
  );
}
