'use client';
import { useParams } from 'next/navigation';
import { MarkSchemeView } from '@/components/exams/mark-scheme-view';

export default function MarkSchemePage() {
  const { id } = useParams<{ id: string }>();
  return <MarkSchemeView id={id} />;
}
