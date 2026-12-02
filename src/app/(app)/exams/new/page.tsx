import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader, Skeleton } from '@/components/ui/primitives';
import { ExamGenerator } from '@/components/exams/generator';

export const metadata: Metadata = { title: 'New paper' };

export default function NewExamPage() {
  return (
    <>
      <PageHeader eyebrow="AI exams" title="Generate a paper" description="Choose a paper, difficulty and topics. Every paper follows the 9EC0 structure and is checked before you see it." />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <ExamGenerator />
      </Suspense>
    </>
  );
}
