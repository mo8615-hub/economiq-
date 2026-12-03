'use client';
/** Small fetch helpers for client components with consistent error messages. */
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { ...(init?.json !== undefined ? { 'content-type': 'application/json' } : {}), ...init?.headers },
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && typeof window !== 'undefined') hardNavigate('/login');
  if (!res.ok) throw Object.assign(new Error((data as { error?: string }).error ?? `Request failed (${res.status})`), { status: res.status, code: (data as { code?: string }).code });
  return data as T;
}

/**
 * Full page load, used deliberately after sign-out, account deletion or an expired session so that every piece of
 * in-memory client state (cached user, drafts, router cache) is discarded. Use the router for normal navigation.
 */
export function hardNavigate(path: string) {
  window.location.assign(path);
}
