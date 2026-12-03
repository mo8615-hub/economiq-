import { describe, it, expect } from 'vitest';
import { parseStored, withSources } from '@/lib/tutor-sources';

describe('tutor source storage', () => {
  it('round-trips sources whose titles contain " | "', () => {
    const sources = [
      { title: 'Monetary Policy Report - November 2025 | Bank of England', url: 'https://www.bankofengland.co.uk/monetary-policy-report/2025/november-2025' },
      { title: 'Consumer price inflation, UK', url: 'https://www.ons.gov.uk/economy/inflationandpriceindices' },
    ];
    const stored = withSources('Answer text', sources);
    expect(parseStored(stored)).toEqual({ text: 'Answer text', sources });
  });
  it('keeps text intact and ignores non-http lines', () => {
    expect(parseStored('Plain reply')).toEqual({ text: 'Plain reply', sources: [] });
    expect(parseStored(withSources('x', [{ title: 'Bad', url: 'javascript:alert(1)' }])).sources).toEqual([]);
  });
  it('flattens newlines in titles so one source stays on one line', () => {
    const s = parseStored(withSources('x', [{ title: 'Line one\nline two', url: 'https://obr.uk/efo' }]));
    expect(s.sources).toEqual([{ title: 'Line one line two', url: 'https://obr.uk/efo' }]);
  });
});
