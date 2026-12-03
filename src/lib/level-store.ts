'use client';
import { useSyncExternalStore } from 'react';

export type Level = 'simple' | 'standard' | 'advanced';
const KEY = 'eq-level';
const EVENT = 'eq-level-change';
const isLevel = (v: unknown): v is Level => v === 'simple' || v === 'standard' || v === 'advanced';

function subscribe(cb: () => void) {
  window.addEventListener('storage', cb);
  window.addEventListener(EVENT, cb);
  return () => { window.removeEventListener('storage', cb); window.removeEventListener(EVENT, cb); };
}
function read(): Level | null {
  try { const v = localStorage.getItem(KEY); return isLevel(v) ? v : null; } catch { return null; }
}

/** The explanation level chosen on this device, falling back to the account preference (same on server and client). */
export function useLevel(fallback: Level = 'standard'): [Level, (l: Level) => void] {
  const saved = useSyncExternalStore(subscribe, read, () => null);
  const set = (l: Level) => {
    try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
    window.dispatchEvent(new Event(EVENT));
  };
  return [saved ?? fallback, set];
}
