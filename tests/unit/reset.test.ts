import { describe, it, expect, afterEach, vi } from 'vitest';
import { appUrl, hashResetToken, newResetToken } from '@/lib/auth/reset';
import { emailConfigured } from '@/lib/email/send';
import { resetEmail } from '@/lib/email/templates';

afterEach(() => vi.unstubAllEnvs());
const req = new Request('https://attacker.example/api/auth/forgot');

describe('password reset configuration', () => {
  it('is unavailable with no email provider', () => {
    vi.stubEnv('RESEND_API_KEY', ''); vi.stubEnv('EMAIL_FROM', ''); vi.stubEnv('E2E_TEST', '');
    expect(emailConfigured()).toBe(false);
  });
  it('uses the test outbox only in non-production test mode', () => {
    vi.stubEnv('RESEND_API_KEY', ''); vi.stubEnv('E2E_TEST', '1');
    vi.stubEnv('NODE_ENV', 'development'); expect(emailConfigured()).toBe(true);
    vi.stubEnv('NODE_ENV', 'production'); expect(emailConfigured()).toBe(false);
  });
  it('is available with a real provider', () => {
    vi.stubEnv('RESEND_API_KEY', 're_test'); vi.stubEnv('EMAIL_FROM', 'ECONOMIQ <no-reply@example.com>');
    expect(emailConfigured()).toBe(true);
  });
  it('never builds production links from the request host', () => {
    vi.stubEnv('NODE_ENV', 'production'); vi.stubEnv('APP_URL', '');
    expect(appUrl(req)).toBeNull();
    vi.stubEnv('APP_URL', 'https://economiq.example/');
    expect(appUrl(req)).toBe('https://economiq.example');
  });
});

describe('reset tokens and email', () => {
  it('tokens are long, URL-safe, unique and only stored hashed', () => {
    const a = newResetToken(), b = newResetToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(a).not.toBe(b);
    expect(hashResetToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashResetToken(a)).not.toContain(a);
  });
  it('escapes the name in the HTML email', () => {
    const m = resetEmail({ name: '<img src=x onerror=alert(1)>', link: 'https://economiq.example/reset-password#token=abc', minutes: 30 });
    expect(m.html).not.toContain('<img src=x');
    expect(m.html).toContain('&lt;img');
    expect(m.text).toContain('https://economiq.example/reset-password#token=abc');
  });
});
