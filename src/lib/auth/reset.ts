import 'server-only';
import { randomBytes, createHash } from 'node:crypto';

export const RESET_MINUTES = 30;
export const newResetToken = () => randomBytes(32).toString('base64url');
export const hashResetToken = (t: string) => createHash('sha256').update(t).digest('hex');

/**
 * Base URL for links in emails. Production requires APP_URL so a forged Host header can never point a reset link at
 * another site; in development the request's own origin is used.
 */
export function appUrl(req: Request): string | null {
  const configured = process.env.APP_URL?.replace(/\/+$/, '');
  if (configured) return configured;
  return process.env.NODE_ENV === 'production' ? null : new URL(req.url).origin;
}
