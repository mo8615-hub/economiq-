'use client';
import { useParams } from 'next/navigation';
import { ResultsView } from '@/components/exams/results-view';

export default function ResultsPage() {
  const { id } = useParams<{ id: string }>();
  return <ResultsView id={id} />;
}
