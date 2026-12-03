'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/fetcher';

export type TopicStatus = 'learning' | 'revised' | 'confident';
type Progress = { topicCode: string; status: TopicStatus; sectionsViewed: string[] };

export function useTopicProgress() {
  const [progress, setProgress] = useState<Map<string, Progress> | null>(null);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const apply = useCallback((d: { progress: Progress[]; bookmarks: string[] }) => {
    setProgress(new Map(d.progress.map((p) => [p.topicCode, p])));
    setBookmarks(new Set(d.bookmarks));
  }, []);
  const load = useCallback(async () => apply(await api<{ progress: Progress[]; bookmarks: string[] }>('/api/progress/topic')), [apply]);
  useEffect(() => {
    let alive = true;
    api<{ progress: Progress[]; bookmarks: string[] }>('/api/progress/topic')
      .then((d) => { if (alive) apply(d); })
      .catch(() => { if (alive) setProgress(new Map()); });
    return () => { alive = false; };
  }, [apply]);
  return { progress, bookmarks, setBookmarks, reload: load };
}
