'use client';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarDays, FlaskConical, GraduationCap } from 'lucide-react';
import { Badge, Notice, Skeleton } from '@/components/ui/primitives';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/fetcher';
import type { AccountData } from './prefs';
import { UsageCard } from './usage-card';
import { PreferencesForm, applyLocalPreferences } from './preferences-form';
import { SecurityCard } from './security-card';
import { DataCard } from './data-card';
import { ObsidianCard } from './obsidian-card';
import { DangerZone } from './danger-zone';

const fade = (i: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] as const } });

export function ProfileView() {
  const [data, setData] = useState<AccountData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);
  const load = () => { setError(null); setAttempt((n) => n + 1); };
  useEffect(() => {
    let alive = true;
    api<AccountData>('/api/account')
      .then((d) => { if (alive) { setData(d); applyLocalPreferences(d.preferences); } })
      .catch((e) => { if (alive) setError((e as Error).message); });
    return () => { alive = false; };
  }, [attempt]);

  if (!data) {
    if (error) return <div className="mx-auto max-w-3xl"><Notice tone="error" title="Couldn’t load your profile">{error}<div className="mt-3"><Button size="sm" variant="secondary" onClick={load}>Try again</Button></div></Notice></div>;
    return (
      <div className="mx-auto max-w-3xl space-y-4" aria-busy="true" aria-label="Loading profile">
        <Skeleton className="h-32" /><Skeleton className="h-72" /><Skeleton className="h-96" />
      </div>
    );
  }

  const { profile } = data;
  const since = new Date(profile.createdAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const initial = (profile.displayName.trim()[0] ?? profile.email[0] ?? '?').toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      <motion.header {...fade(0)} className="card relative overflow-hidden p-5 sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex items-center gap-4 sm:gap-5">
          <div className="grid size-16 shrink-0 place-items-center rounded-[1.35rem] bg-gradient-to-br from-brand-500 to-cyan-400 text-2xl font-semibold text-white shadow-[0_10px_40px_-10px_rgba(124,92,255,.7)] sm:size-20 sm:text-3xl" aria-hidden>
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.18em] text-brand-300">Profile</p>
            <h1 className="truncate text-2xl font-semibold tracking-tight text-white sm:text-3xl">{profile.displayName}</h1>
            <p className="truncate text-sm text-ink-300">{profile.email}</p>
          </div>
        </div>
        <div className="relative mt-4 flex flex-wrap gap-2">
          <Badge><CalendarDays className="size-3" /> Member since {since}</Badge>
          {profile.examYear && <Badge tone="cyan"><GraduationCap className="size-3" /> Exams {profile.examYear}</Badge>}
          <Badge tone="mint">Free launch</Badge>
          {profile.isDemo && <Badge tone="amber"><FlaskConical className="size-3" /> Demo account</Badge>}
        </div>
      </motion.header>

      <motion.div {...fade(1)}><UsageCard usage={data.usage} plan={profile.plan} /></motion.div>
      <motion.div {...fade(2)}><PreferencesForm data={data} onSaved={setData} /></motion.div>
      <motion.div {...fade(3)}><SecurityCard isDemo={profile.isDemo} /></motion.div>
      <motion.div {...fade(4)}><DataCard counts={data.counts} /></motion.div>
      <motion.div {...fade(4)}><ObsidianCard /></motion.div>
      <motion.div {...fade(5)}><DangerZone isDemo={profile.isDemo} /></motion.div>
    </div>
  );
}
