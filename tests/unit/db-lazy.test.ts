import { describe, it, expect, vi, afterEach } from 'vitest';

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe('database module', () => {
  it('can be imported without DATABASE_URL (so builds never need a database)', async () => {
    vi.stubEnv('DATABASE_URL', '');
    const mod = await import('@/lib/db');
    expect(mod.db).toBeDefined();
    // ...and only complains when actually used.
    expect(() => mod.db.select).toThrow(/DATABASE_URL is not set/);
  });
});
