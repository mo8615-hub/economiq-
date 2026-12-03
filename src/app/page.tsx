import Link from 'next/link';
import { Suspense } from 'react';
import { ArrowRight, Sparkles, ScanLine, Target, BookOpen, MessageCircle, Activity, CheckCircle2, FileText } from 'lucide-react';
import { BRAND, DISCLAIMERS } from '@/config/brand';
import { SPEC_THEMES } from '@/content/spec';
import { PAPER_INFO } from '@/lib/exams/structure';
import { HeroVisual } from '@/components/landing/hero-visual';
import { SmoothScroll } from '@/components/landing/smooth-scroll';
import { MiniMarket } from '@/components/landing/mini-market';
import { Reveal, SplitHeadline, TiltCard } from '@/components/landing/reveal';
import { Logo } from '@/components/shell/logo';
import { ButtonLink } from '@/components/ui/button';
import { getSessionUser } from '@/lib/auth/session';

const subtopicCount = SPEC_THEMES.reduce((n, t) => n + t.sections.reduce((m, s) => m + s.subtopics.length, 0), 0);

export default function Landing() {
  return (
    <div className="relative min-h-dvh overflow-x-clip bg-ink-950">
      <SmoothScroll />
      <TopNav />
      <main id="main">
        <Hero />
        <CommandMarquee />
        <Features />
        <HowItWorks />
        <Coverage />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}

function TopNav() {
  return (
    <header className="pt-safe fixed inset-x-0 top-0 z-50">
      <div className="mx-auto mt-3 flex h-14 max-w-6xl items-center justify-between rounded-full border hairline bg-ink-950/60 px-3 pl-4 backdrop-blur-xl sm:mt-4 sm:px-4 sm:pl-5" style={{ marginInline: 'max(0.75rem, calc((100vw - 72rem)/2))' }}>
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
          <Logo className="size-7" />
          <span className="text-[15px] font-semibold tracking-[0.14em] text-white">{BRAND.name}</span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-ink-300 md:flex" aria-label="Sections">
          <a href="#features" className="hover:text-white">Features</a>
          <a href="#how" className="hover:text-white">How it works</a>
          <a href="#coverage" className="hover:text-white">Specification</a>
        </nav>
        <Suspense fallback={<NavCtas signedIn={false} />}>
          <NavCtasDynamic />
        </Suspense>
      </div>
    </header>
  );
}

async function NavCtasDynamic() {
  const user = await getSessionUser();
  return <NavCtas signedIn={!!user} />;
}

function NavCtas({ signedIn }: { signedIn: boolean }) {
  return signedIn ? (
    <ButtonLink href="/home" size="sm">Open app <ArrowRight className="size-4" /></ButtonLink>
  ) : (
    <div className="flex items-center gap-1">
      <ButtonLink href="/login" size="sm" variant="ghost">Sign in</ButtonLink>
      <ButtonLink href="/register" size="sm">Start free</ButtonLink>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 sm:pt-32">
      <HeroVisual />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,transparent,#05060a_85%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink-950" />
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal y={10}>
          <div className="glass mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-ink-200">
            <span className="size-1.5 rounded-full bg-mint-400 shadow-[0_0_10px] shadow-mint-400" />
            Edexcel A level Economics A · 9EC0 · free to use
          </div>
        </Reveal>
        <SplitHeadline text="Economics," accent="mastered." className="max-w-4xl text-[clamp(3rem,10vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-white" />
        <Reveal delay={0.5}>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-200 [text-shadow:0_1px_18px_#05060a] sm:text-lg">
            Generate original Edexcel-style papers in seconds. Get examiner-style marking that shows exactly where every mark went — and build a personal mistake bank that turns weaknesses into top-band answers.
          </p>
        </Reveal>
        <Reveal delay={0.65}>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/register" size="lg">Create your free account <ArrowRight className="size-4" /></ButtonLink>
            <ButtonLink href="#features" size="lg" variant="secondary">See what it does</ButtonLink>
          </div>
        </Reveal>
        <Reveal delay={0.8}>
          <dl className="mt-14 grid max-w-2xl grid-cols-3 gap-6 border-t hairline pt-6 text-sm">
            {[
              [`${subtopicCount}`, 'spec topics covered'],
              ['3', 'papers modelled'],
              ['AO1–AO4', 'marked per answer'],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="sr-only">{l}</dt>
                <dd className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{v}</dd>
                <dd className="mt-1 text-ink-400">{l}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function CommandMarquee() {
  const words = ['Define', 'Calculate', 'Explain', 'Examine', 'Assess', 'Discuss', 'Evaluate', 'To what extent', 'Data response', 'Extended essay'];
  return (
    <div className="relative border-y hairline py-5" aria-hidden>
      <div className="flex w-max animate-[marquee_38s_linear_infinite] gap-10 whitespace-nowrap text-2xl font-serif italic text-ink-400 sm:text-3xl">
        {[...words, ...words, ...words].map((w, i) => (
          <span key={i} className="flex items-center gap-10">{w}<span className="size-1.5 rounded-full bg-brand-500/60" /></span>
        ))}
      </div>
      <style>{`@keyframes marquee{to{transform:translateX(-33.333%)}}`}</style>
    </div>
  );
}

function Features() {
  return (
    <section id="features" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-300">The platform</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
          Everything between <span className="font-serif italic text-ink-300">knowing it</span> and <span className="font-serif italic text-gradient">scoring it.</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4">
          <TiltCard className="card group relative h-full overflow-hidden p-6 sm:p-8">
            <Spot />
            <FeatureHead icon={<Sparkles className="size-5" />} title="AI exam generator" text="Original papers that follow the real Paper 1, 2 and 3 structures — data extracts, tables, choice essays and a matching mark scheme for every question, validated before you see it." />
            <div className="mt-6 grid gap-2 sm:grid-cols-3">
              {(['paper1', 'paper2', 'paper3'] as const).map((k) => (
                <div key={k} className="rounded-2xl border hairline bg-white/[0.02] p-4">
                  <p className="font-mono text-[11px] text-ink-400">{PAPER_INFO[k].code}</p>
                  <p className="mt-1 text-sm font-medium text-white">{PAPER_INFO[k].title.replace(/^Paper \d: /, '')}</p>
                  <p className="mt-2 text-xs text-ink-400">2h · 100 marks · {PAPER_INFO[k].weighting}</p>
                </div>
              ))}
            </div>
          </TiltCard>
        </Reveal>
        <Reveal className="md:col-span-2" delay={0.08}>
          <TiltCard className="card relative h-full overflow-hidden p-6 sm:p-8">
            <Spot />
            <FeatureHead icon={<ScanLine className="size-5" />} title="Handwriting & PDF" text="Snap your handwritten answers or upload a PDF. Check the transcription, fix anything misread, then send it for marking." />
          </TiltCard>
        </Reveal>
        <Reveal className="md:col-span-3" delay={0.05}>
          <TiltCard className="card relative h-full overflow-hidden p-6 sm:p-8">
            <Spot />
            <FeatureHead icon={<FileText className="size-5" />} title="Examiner-style marking" text="Every answer is assessed against its own mark scheme across AO1–AO4, with what you did well, where marks were lost, how to improve and a stronger model answer." />
            <ExampleReport />
          </TiltCard>
        </Reveal>
        <Reveal className="md:col-span-3" delay={0.1}>
          <TiltCard className="card relative h-full overflow-hidden p-6 sm:p-8">
            <Spot />
            <FeatureHead icon={<Activity className="size-5" />} title="Diagrams you can move" text="Interactive diagrams with correct conventions. Shift curves, reveal labels step by step, then test yourself." />
            <div className="mt-5 rounded-2xl border hairline bg-ink-950/50 p-4"><MiniMarket /></div>
          </TiltCard>
        </Reveal>
        {[
          { icon: <Target className="size-5" />, title: 'Personal mistake bank', text: 'Every marked answer updates a bank of your real mistakes — from weak evaluation to misread command words — with targeted practice.' },
          { icon: <BookOpen className="size-5" />, title: 'Complete revision library', text: 'Every 9EC0 topic: knowledge, analysis chains, evaluation, model answers and flashcards at three levels of depth.' },
          { icon: <MessageCircle className="size-5" />, title: 'Economics tutor', text: 'Ask anything. The tutor separates established theory, current evidence and its own illustrative examples.' },
        ].map((f, i) => (
          <Reveal key={f.title} className="md:col-span-2" delay={0.05 * i}>
            <TiltCard className="card relative h-full overflow-hidden p-6 sm:p-8">
              <Spot />
              <FeatureHead {...f} />
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Spot() {
  return <div aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 [background:radial-gradient(400px_circle_at_var(--mx,50%)_var(--my,0%),rgba(124,92,255,.14),transparent_60%)] hover:opacity-100" />;
}

function FeatureHead({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="relative">
      <div className="mb-4 grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500/25 to-cyan-400/10 text-brand-300 ring-1 ring-white/10">{icon}</div>
      <h3 className="text-xl font-semibold tracking-tight text-white">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-300">{text}</p>
    </div>
  );
}

function ExampleReport() {
  const aos = [['AO1', 3, 3], ['AO2', 2, 3], ['AO3', 2, 3], ['AO4', 1, 3]] as const;
  return (
    <div className="relative mt-6 rounded-2xl border hairline bg-ink-950/50 p-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wider text-ink-400">Illustrative report layout</span>
        <span className="font-mono text-sm text-white">8 / 12</span>
      </div>
      <div className="mt-3 space-y-2">
        {aos.map(([ao, v, m]) => (
          <div key={ao} className="flex items-center gap-3 text-xs">
            <span className="w-8 font-mono text-ink-300">{ao}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-400" style={{ width: `${(v / m) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ink-300"><span className="text-amber-400">Where you lost marks:</span> evaluation asserted “it depends on PED” without explaining <em>why</em> magnitude matters in this market.</p>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { t: 'Choose your paper', d: 'Paper 1, 2, 3, a custom topic test or a full mock series. Pick difficulty, timing and question types.' },
    { t: 'Sit it properly', d: 'A distraction-free exam room with a timer, autosave and sticky question navigation that works one-handed on iPhone.' },
    { t: 'Get marked like an examiner', d: 'Indicative marks per question with AO1–AO4 analysis, level descriptors for essays and uncertain answers flagged — never faked certainty.' },
    { t: 'Fix the pattern, not the paper', d: 'Mistakes flow into your mistake bank and dashboard, and targeted practice is generated from your actual weaknesses.' },
  ];
  return (
    <section id="how" className="relative scroll-mt-24 border-t hairline py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-cyan-300">How it works</p>
          <h2 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl">From blank page to <span className="font-serif italic text-gradient">top band.</span></h2>
          <p className="mt-4 max-w-md text-ink-300">A loop designed around how Edexcel actually rewards answers: knowledge, application, analysis and evaluation.</p>
        </Reveal>
        <ol className="space-y-4">
          {steps.map((s, i) => (
            <li key={s.t}>
              <Reveal delay={i * 0.06} className="card flex gap-5 p-6">
                <span className="font-serif text-4xl italic leading-none text-brand-300" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{s.t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-300">{s.d}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Coverage() {
  return (
    <section id="coverage" className="relative mx-auto max-w-6xl scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <Reveal>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand-300">Specification</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl">Built on the official 9EC0 specification — <span className="font-serif italic text-ink-300">and nothing else.</span></h2>
      </Reveal>
      <div className="mt-12 grid gap-4 sm:grid-cols-2">
        {SPEC_THEMES.map((t, i) => (
          <Reveal key={t.id} delay={i * 0.05}>
            <div className="card h-full p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-ink-400">THEME {t.id}</span>
                <span className="text-xs text-ink-400">Papers {t.papers.join(' & ')}</span>
              </div>
              <h3 className="mt-2 text-xl font-semibold text-white">{t.title}</h3>
              <ul className="mt-4 space-y-1.5 text-sm text-ink-300">
                {t.sections.map((s) => (
                  <li key={s.code} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint-400" /> <span><span className="font-mono text-ink-400">{s.code}</span> {s.title}</span></li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t hairline py-28 text-center sm:py-36">
      <div aria-hidden className="absolute left-1/2 top-1/2 size-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600/25 blur-[140px]" />
      <Reveal className="relative mx-auto max-w-3xl px-5">
        <h2 className="text-5xl font-semibold leading-[0.98] tracking-tight text-white sm:text-7xl">Your next paper starts <span className="font-serif italic text-gradient">now.</span></h2>
        <p className="mx-auto mt-5 max-w-lg text-ink-300">All core revision and AI exam features are free. Clear daily limits keep it that way — no card, no surprise charges.</p>
        <div className="mt-9 flex justify-center"><ButtonLink href="/register" size="lg">Create your free account <ArrowRight className="size-4" /></ButtonLink></div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t hairline px-5 pb-[calc(2rem+var(--safe-bottom))] pt-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 text-xs leading-relaxed text-ink-400 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2.5"><Logo className="size-6" /><span className="font-semibold tracking-[0.14em] text-ink-200">{BRAND.name}</span></div>
        <p className="max-w-2xl">{DISCLAIMERS.independence} {DISCLAIMERS.marking}</p>
        <nav className="flex gap-4" aria-label="Legal"><Link href="/privacy" className="hover:text-white">Privacy</Link><Link href="/terms" className="hover:text-white">Terms</Link></nav>
      </div>
    </footer>
  );
}
