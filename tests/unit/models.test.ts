import { describe, it, expect } from 'vitest';
import { modelFor, supportsServerFallback, webSearchToolType, DEFAULT_MODEL, FREE_PLAN } from '@/lib/ai/models';

describe('model setting', () => {
  it('defaults to the low-cost Haiku model', () => {
    expect(DEFAULT_MODEL).toBe('claude-haiku-5-5');
    expect(modelFor('tutor', {})).toBe('claude-haiku-5-5');
  });
  it('uses ECONOMIQ_MODEL for every feature and accepts short names', () => {
    expect(modelFor('exams', { ECONOMIQ_MODEL: 'Sonnet' })).toBe('claude-sonnet-5-5');
    expect(modelFor('ocr', { ECONOMIQ_MODEL: ' opus ' })).toBe('claude-opus-5-5');
  });
  it('lets a per-feature setting win, and passes full ids through', () => {
    const env = { ECONOMIQ_MODEL: 'haiku', ECONOMIQ_MODEL_MARKING: 'claude-sonnet-5-5' };
    expect(modelFor('marking', env)).toBe('claude-sonnet-5-5');
    expect(modelFor('tutor', env)).toBe('claude-haiku-5-5');
  });
  it('ignores blank values', () => {
    expect(modelFor('tutor', { ECONOMIQ_MODEL_TUTOR: '  ', ECONOMIQ_MODEL: 'sonnet' })).toBe('claude-sonnet-5-5');
  });
  it('only sends fallback and new web search to models that support them', () => {
    expect(supportsServerFallback('claude-haiku-5-5')).toBe(false);
    expect(supportsServerFallback('claude-sonnet-5-5')).toBe(true);
    expect(webSearchToolType('claude-haiku-5-5')).toBe('web_search_20250305');
    expect(webSearchToolType('claude-opus-5-5')).toBe('web_search_20260209');
  });
  it('checks exam sections with the exam model unless set separately', () => {
    expect(modelFor('review', { ECONOMIQ_MODEL_EXAMS: 'sonnet' })).toBe('claude-sonnet-5-5');
    expect(modelFor('review', { ECONOMIQ_MODEL_EXAMS: 'sonnet', ECONOMIQ_MODEL_REVIEW: 'opus' })).toBe('claude-opus-5-5');
  });
  it('free plan limits match what was measured to fit', () => {
    expect(FREE_PLAN).toEqual({ maxQuestions: 6, maxMarks: 40 });
  });
});
