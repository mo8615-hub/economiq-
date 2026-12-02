'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/fetcher';
import type { AiStatus } from './types';

export function useAiStatus() {
  const [status, setStatus] = useState<AiStatus | null>(null);
  useEffect(() => {
    api<AiStatus>('/api/ai/status').then(setStatus).catch(() => setStatus(null));
  }, []);
  return status;
}
