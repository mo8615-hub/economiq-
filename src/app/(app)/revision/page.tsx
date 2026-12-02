import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui/primitives';
import { SpecChecklist } from '@/components/revision/spec-checklist';
import { SPEC_THEMES } from '@/content/spec';

export const metadata: Metadata = { title: 'Revision' };

export default function RevisionPage() {
  return (
    <>
      <PageHeader eyebrow="Revision library" title="Specification checklist" description="Every examinable topic in Pearson Edexcel A level Economics A (9EC0), organised by theme and paper. Open any topic for notes, analysis, evaluation and exam practice." />
      <SpecChecklist themes={SPEC_THEMES} />
    </>
  );
}
