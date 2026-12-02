'use client';
import { createContext, use, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import type { SessionUser } from '@/lib/auth/session';

const Ctx = createContext<SessionUser | null>(null);
export function UserProvider({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const reduce = user.preferences?.reducedMotion === true;
  // Apply the saved reduce-motion preference on every device the student signs in on.
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reduce);
    try { localStorage.setItem('eq-reduced-motion', String(reduce)); } catch {}
  }, [reduce]);
  return <Ctx value={user}><MotionConfig reducedMotion={reduce ? 'always' : 'user'}>{children}</MotionConfig></Ctx>;
}
export function useUser() {
  const u = use(Ctx);
  if (!u) throw new Error('useUser must be used inside the signed-in app');
  return u;
}
