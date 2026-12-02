'use client';
import { useEffect, useState } from 'react';
import type { Overview } from './charts';

export function useOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/progress/overview', { cache: 'no-store' })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error((await r.json().catch(() => ({})))?.error ?? `HTTP ${r.status}`))))
      .then((d) => live && setData(d))
      .catch((e) => live && setError(e.message ?? 'Could not load your progress'));
    return () => { live = false; };
  }, []);
  return { data, error };
}
