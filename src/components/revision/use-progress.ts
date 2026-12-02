'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/fetcher';

export type TopicStatus = 'learning' | 'revised' | 'confident';
type Progress = { topicCode: string; status: TopicStatus; sectionsViewed: string[] };

export function useTopicProgress() {
  const [progress, setProgress] = useState<Map<string, Progress> | null>(null);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const load = useCallback(async () => {
    const d = await api<{ progress: Progress[]; bookmarks: string[] }>('/api/progress/topic');
    setProgress(new Map(d.progress.map((p) => [p.topicCode, p])));
    setBookmarks(new Set(d.bookmarks));
  }, []);
  useEffect(() => {
    load().catch(() => setProgress(new Map()));
  }, [load]);
  return { progress, bookmarks, setBookmarks, reload: load };
}
