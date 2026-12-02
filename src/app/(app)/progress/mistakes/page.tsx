import { Suspense } from 'react';
import { PageHeader } from '@/components/ui/primitives';
import { MistakeBank } from '@/components/progress/mistake-bank';

export default function MistakesPage() {
  return (
    <div>
      <PageHeader eyebrow="Progress" title="Mistake bank" description="Every mark you lost on a marked paper, grouped by type. Practise the weak spots, then mark them fixed." />
      <Suspense fallback={<div className="card h-64 animate-pulse" />}><MistakeBank /></Suspense>
    </div>
  );
}
