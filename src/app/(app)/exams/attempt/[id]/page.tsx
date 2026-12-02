'use client';
import { useParams } from 'next/navigation';
import { AttemptView } from '@/components/exams/attempt-view';

export default function AttemptPage() {
  const { id } = useParams<{ id: string }>();
  return <AttemptView id={id} />;
}
