import 'server-only';
import { NextResponse, connection } from 'next/server';
import type { z } from 'zod';
import { assertSameOrigin, getSessionUser, type SessionUser } from '@/lib/auth/session';

export class ApiError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

export const json = (data: unknown, init?: number | ResponseInit) =>
  NextResponse.json(data, typeof init === 'number' ? { status: init } : init);

/** Wraps a route handler with auth, CSRF origin check, input validation and uniform error output. */
export function handler<T, P extends Record<string, string> = Record<string, string>>(
  opts: { auth?: boolean; mutate?: boolean; schema?: z.ZodType<T> },
  fn: (ctx: { user: SessionUser; body: T; req: Request; params: P }) => Promise<Response>,
) {
  return async (req: Request, routeCtx?: { params?: Promise<P> }) => {
    // Mark the handler as request-time (never prerendered) before any try/catch can swallow Next's signal.
    await connection();
    try {
      if (opts.mutate && !(await assertSameOrigin())) throw new ApiError(403, 'Cross-site request blocked.', 'bad_origin');
      const user = await getSessionUser();
      if (opts.auth !== false && !user) throw new ApiError(401, 'Please sign in.', 'unauthenticated');
      let body = undefined as T;
      if (opts.schema) {
        let raw: unknown;
        try {
          raw = await req.json();
        } catch {
          throw new ApiError(400, 'Invalid JSON body.', 'bad_json');
        }
        const parsed = opts.schema.safeParse(raw);
        if (!parsed.success) throw new ApiError(400, parsed.error.issues[0]?.message ?? 'Invalid input.', 'invalid_input');
        body = parsed.data;
      }
      const params = ((await routeCtx?.params) ?? {}) as P;
      return await fn({ user: user as SessionUser, body, req, params });
    } catch (e) {
      if (e instanceof ApiError) return json({ error: e.message, code: e.code }, e.status);
      console.error('[api] unhandled', e);
      return json({ error: 'Something went wrong on our side. Please try again.', code: 'server_error' }, 500);
    }
  };
}

/** UUID guard for route params (avoids Postgres errors on malformed ids). */
export function assertUuid(id: string | undefined): string {
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new ApiError(404, 'Not found.');
  return id;
}
