import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader, Skeleton } from '@/components/ui/primitives';
import { TutorChat } from '@/components/tutor/tutor-chat';

export const metadata: Metadata = { title: 'AI Tutor' };

export default function TutorPage() {
  return (
    <>
      <PageHeader eyebrow="AI tutor" title="Your economics tutor" />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <TutorChat />
      </Suspense>
    </>
  );
}
