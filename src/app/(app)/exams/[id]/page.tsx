'use client';
import { useParams } from 'next/navigation';
import { PaperView } from '@/components/exams/paper-view';

export default function PaperPage() {
  const { id } = useParams<{ id: string }>();
  return <PaperView id={id} />;
}
