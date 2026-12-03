import Link from 'next/link';
import { NotebookPen } from 'lucide-react';
import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/primitives';
import { SpecChecklist } from '@/components/revision/spec-checklist';
import { SPEC_THEMES } from '@/content/spec';

export const metadata: Metadata = { title: 'Revision' };

export default function RevisionPage() {
  return (
    <>
      <PageHeader eyebrow="Revision library" title="Specification checklist" description="Every examinable topic in Pearson Edexcel A level Economics A (9EC0), organised by theme and paper. Open any topic for notes, analysis, evaluation and exam practice."
        actions={<Link href="/profile#obsidian" className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2 text-sm text-ink-200 hover:bg-white/10"><NotebookPen className="size-4" aria-hidden />Export to Obsidian</Link>} />
      <SpecChecklist themes={SPEC_THEMES} />
    </>
  );
}
