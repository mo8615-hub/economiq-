import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DIAGRAMS } from '@/content/diagrams';
import { PageHeader, Badge } from '@/components/ui/primitives';

export const metadata: Metadata = { title: 'Diagrams' };

export default function DiagramsPage() {
  return (
    <>
      <PageHeader eyebrow="Interactive diagrams" title="Diagram library" description="Step through each diagram, reveal or hide labels, read why curves shift, then test yourself." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DIAGRAMS.map((d) => (
          <Link key={d.id} href={`/revision/diagrams/${d.id}`} className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:bg-white/[0.03]">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-white">{d.title}</p>
              <ArrowUpRight className="size-4 shrink-0 text-ink-400 transition group-hover:text-white" />
            </div>
            <p className="mt-2 line-clamp-2 flex-1 text-sm text-ink-300">{d.summary}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">{d.topics.slice(0, 4).map((t) => <Badge key={t} className="font-mono">{t}</Badge>)}</div>
          </Link>
        ))}
      </div>
    </>
  );
}
