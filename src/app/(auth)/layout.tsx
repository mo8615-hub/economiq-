import Link from 'next/link';
import { BRAND } from '@/config/brand';
import { Logo } from '@/components/shell/logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-0 size-[32rem] rounded-full bg-brand-600/25 blur-[120px]" />
        <div className="absolute -right-20 bottom-0 size-[28rem] rounded-full bg-cyan-400/10 blur-[120px]" />
      </div>
      <main id="main" className="relative w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3" aria-label={`${BRAND.name} home`}>
          <Logo className="size-10" />
          <span className="text-xl font-semibold tracking-[0.14em] text-white">{BRAND.name}</span>
        </Link>
        {children}
      </main>
    </div>
  );
}
