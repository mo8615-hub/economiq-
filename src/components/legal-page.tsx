import Link from 'next/link';
import { BRAND } from '@/config/brand';
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-16">
      <Link href="/" className="text-sm text-ink-400 hover:text-white">← {BRAND.name}</Link>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white">{title}</h1>
      <div className="prose-eq mt-8 space-y-5 text-[15px] [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </main>
  );
}
