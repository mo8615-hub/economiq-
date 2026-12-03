import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { DIAGRAMS, getDiagram } from '@/content/diagrams';
import { TOPIC_BY_CODE } from '@/content';
import { DiagramPlayer } from '@/components/diagrams/diagram-player';
import { PageHeader } from '@/components/ui/primitives';

export function generateStaticParams() {
  return DIAGRAMS.map((d) => ({ id: d.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: getDiagram((await params).id)?.title ?? 'Diagram' };
}

export default async function DiagramPage({ params }: { params: Promise<{ id: string }> }) {
  const d = getDiagram((await params).id);
  if (!d) notFound();
  return (
    <>
      <Link href="/revision/diagrams" className="mb-5 inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-white"><ArrowLeft className="size-4" /> All diagrams</Link>
      <PageHeader title={d.title} description={d.summary} />
      <DiagramPlayer spec={d} headingLevel={2} />
      <div className="mt-6">
        <p className="mb-2 text-sm text-ink-400">Used in these specification topics</p>
        <div className="flex flex-wrap gap-2">
          {d.topics.map((c) => {
            const t = TOPIC_BY_CODE.get(c);
            return t ? <Link key={c} href={`/revision/${t.slug}`} className="glass rounded-full px-3.5 py-1.5 text-sm text-ink-100 hover:bg-white/10"><span className="font-mono text-ink-400">{c}</span> {t.title}</Link> : null;
          })}
        </div>
      </div>
    </>
  );
}
