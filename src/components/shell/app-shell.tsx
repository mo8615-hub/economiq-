'use client';
import Link from 'next/link';
import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig, motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';
import { PRIMARY_NAV, SECONDARY_NAV, isActive } from './nav-items';
import { Logo } from './logo';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh">
      {/* Honour the OS reduce-motion setting for the nav indicators too (page content gets the user's own preference via UserProvider). */}
      <MotionConfig reducedMotion="user">
      <Backdrop />
      {/* The pathname is request-time data on dynamic routes, so the chrome that depends on it streams in. */}
      <Suspense fallback={<Chrome path="" />}>
        <RoutedChrome />
      </Suspense>
      </MotionConfig>
      <main id="main" className="relative z-10 min-w-0 lg:pl-72">
        <div className="mx-auto w-full max-w-6xl px-4 pb-safe pt-4 sm:px-6 lg:px-10 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}

function RoutedChrome() {
  const path = usePathname();
  // The exam room (a full-screen overlay) hides navigation so nothing interferes with answering.
  if (/^\/exams\/attempt\/[^/]+$/.test(path)) return null;
  return <Chrome path={path} />;
}

function Chrome({ path }: { path: string }) {
  return (
    <>
      <Sidebar path={path} />
      <MobileTopBar />
      <BottomNav path={path} />
    </>
  );
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -left-40 -top-40 size-[38rem] rounded-full bg-brand-600/20 blur-[120px]" />
      <div className="absolute -right-32 top-1/3 size-[30rem] rounded-full bg-cyan-400/10 blur-[120px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,#05060a_70%)]" />
    </div>
  );
}

function Sidebar({ path }: { path: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r hairline bg-ink-950/70 px-4 py-6 backdrop-blur-xl lg:flex" aria-label="Sidebar">
      <Link href="/home" className="mb-8 flex items-center gap-3 px-3" aria-label={`${BRAND.name} home`}>
        <Logo className="size-9" />
        <span className="text-lg font-semibold tracking-[0.12em] text-white">{BRAND.name}</span>
      </Link>
      <nav className="space-y-1" aria-label="Main">
        {PRIMARY_NAV.map((item) => <SideLink key={item.href} {...item} active={isActive(path, item.href)} />)}
      </nav>
      <p id="nav-study-tools" className="mb-2 mt-8 px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-ink-400">Study tools</p>
      <nav className="space-y-1" aria-labelledby="nav-study-tools">
        {SECONDARY_NAV.map((item) => <SideLink key={item.href} {...item} active={isActive(path, item.href)} />)}
      </nav>
      <div className="mt-auto rounded-2xl border hairline bg-white/[0.02] p-4 text-xs leading-relaxed text-ink-400">
        Built for <span className="text-ink-200">Edexcel Economics A (9EC0)</span>. Independent — not affiliated with Pearson.
      </div>
    </aside>
  );
}

function SideLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? 'page' : undefined} className={cn('group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors', active ? 'text-white' : 'text-ink-300 hover:bg-white/[0.04] hover:text-white')}>
      {active && <motion.span layoutId="side-active" className="absolute inset-0 rounded-xl bg-white/[0.07] ring-1 ring-white/10" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
      <Icon className={cn('relative size-[18px]', active ? 'text-brand-300' : 'text-ink-400 group-hover:text-ink-200')} />
      <span className="relative">{label}</span>
    </Link>
  );
}

function MobileTopBar() {
  return (
    <header className="pt-safe sticky top-0 z-30 border-b hairline bg-ink-950/75 backdrop-blur-xl lg:hidden">
      <div className="flex h-14 items-center justify-between px-4">
        <Link href="/home" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
          <Logo className="size-7" />
          <span className="text-[15px] font-semibold tracking-[0.12em] text-white">{BRAND.name}</span>
        </Link>
        <Link href="/tutor" className="glass grid size-10 place-items-center rounded-full text-ink-100" aria-label="Open AI tutor">
          <MessageCircle className="size-[18px]" />
        </Link>
      </div>
    </header>
  );
}

function BottomNav({ path }: { path: string }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t hairline bg-ink-950/85 backdrop-blur-xl lg:hidden" style={{ paddingBottom: 'var(--safe-bottom)' }}>
      <ul className="mx-auto grid h-[var(--nav-h)] max-w-lg grid-cols-5">
        {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? 'page' : undefined} className="relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium">
                {active && <motion.span layoutId="tab-active" className="absolute top-0 h-[3px] w-8 rounded-full bg-gradient-to-r from-brand-400 to-cyan-400" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <Icon className={cn('size-[22px] transition-colors', active ? 'text-white' : 'text-ink-400')} />
                <span className={active ? 'text-white' : 'text-ink-400'}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
