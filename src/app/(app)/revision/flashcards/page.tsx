import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHeader, Skeleton } from '@/components/ui/primitives';
import { FlashcardTrainer } from '@/components/revision/flashcard-trainer';

export const metadata: Metadata = { title: 'Flashcards' };

export default function FlashcardsPage() {
  return (
    <>
      <PageHeader eyebrow="Active recall" title="Flashcards" description="Spaced repetition across every specification topic. Rate each card honestly — the schedule adapts to you." />
      <Suspense fallback={<Skeleton className="h-80" />}>
        <FlashcardTrainer />
      </Suspense>
    </>
  );
}
