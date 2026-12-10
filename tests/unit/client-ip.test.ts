import { describe, it, expect } from 'vitest';
import { ipFrom } from '@/lib/auth/rate-limit';

const h = (o: Record<string, string>) => new Headers(o);

describe('client IP for rate limits', () => {
  it('on Vercel, ignores a forged X-Forwarded-For and uses the edge-set address', () => {
    expect(ipFrom(h({ 'x-forwarded-for': '1.2.3.4', 'x-real-ip': '203.0.113.7' }), true)).toBe('203.0.113.7');
    expect(ipFrom(h({ 'x-forwarded-for': '1.2.3.4', 'x-vercel-forwarded-for': '203.0.113.8' }), true)).toBe('203.0.113.8');
  });
  it('elsewhere, uses the first X-Forwarded-For hop, or "local"', () => {
    expect(ipFrom(h({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1' }), false)).toBe('198.51.100.1');
    expect(ipFrom(h({}), false)).toBe('local');
  });
});
