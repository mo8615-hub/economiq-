import type { Metadata } from 'next';
import { Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/ui/primitives';
import { ButtonLink } from '@/components/ui/button';
import { PaperList } from '@/components/exams/paper-list';

export const metadata: Metadata = { title: 'AI Exams' };

export default function ExamsPage() {
  return (
    <>
      <PageHeader eyebrow="AI exams" title="Practice papers" description="Original papers in the exact 9EC0 format with matching mark schemes. Sit them timed, type or photograph your answers, and get examiner-style feedback."
        actions={<ButtonLink href="/exams/new"><Sparkles className="size-4" /> New paper</ButtonLink>} />
      <PaperList />
    </>
  );
}
