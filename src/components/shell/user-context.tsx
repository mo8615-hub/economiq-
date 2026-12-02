'use client';
import { createContext, use } from 'react';
import type { SessionUser } from '@/lib/auth/session';

const Ctx = createContext<SessionUser | null>(null);
export function UserProvider({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return <Ctx value={user}>{children}</Ctx>;
}
export function useUser() {
  const u = use(Ctx);
  if (!u) throw new Error('useUser must be used inside the signed-in app');
  return u;
}
