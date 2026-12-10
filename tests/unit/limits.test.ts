import { describe, it, expect, vi, afterEach } from 'vitest';
import { limitFor } from '@/lib/usage';

afterEach(() => vi.unstubAllEnvs());

describe('daily limits', () => {
  it('uses the lower free-AI-plan limits only when the site runs on Groq', () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '');
    vi.stubEnv('GROQ_API_KEY', 'gsk_test');
    expect([limitFor('free', 'paper'), limitFor('free', 'marking'), limitFor('free', 'tutor'), limitFor('free', 'ocr')]).toEqual([4, 4, 30, 10]);
    vi.stubEnv('GROQ_API_KEY', '');
    vi.stubEnv('ANTHROPIC_API_KEY', 'sk-ant-test');
    expect([limitFor('free', 'paper'), limitFor('free', 'marking'), limitFor('free', 'tutor'), limitFor('free', 'ocr')]).toEqual([5, 8, 60, 20]);
  });
  it('keeps the normal limits in test mode', () => {
    vi.stubEnv('GROQ_API_KEY', 'gsk_test');
    vi.stubEnv('AI_FIXTURES', '1');
    vi.stubEnv('E2E_TEST', '1');
    expect(limitFor('free', 'paper')).toBe(5);
  });
});
