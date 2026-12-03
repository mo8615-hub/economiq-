import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { zip, crc32 } from '@/lib/zip';
import { buildVault, safeName } from '@/lib/obsidian/vault';
import { ALL_TOPICS, getTopicContent } from '@/content';

const base = { topics: ALL_TOPICS, content: getTopicContent, status: new Map<string, string>(), mistakes: [], papers: [], level: 'standard' as const, includeProgress: true, isDemo: false, exportedAt: new Date('2026-12-01T10:00:00Z') };

describe('zip writer', () => {
  it('computes the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
  it('produces an archive that unzip accepts, with UTF-8 names intact', () => {
    const dir = mkdtempSync(join(tmpdir(), 'zip-'));
    const file = join(dir, 'a.zip');
    writeFileSync(file, zip([{ path: 'V/Theme 2 – UK.md', content: '# £ ✓' }, { path: 'V/b.txt', content: 'hello' }]));
    expect(execFileSync('unzip', ['-tq', file]).toString()).toMatch(/No errors/);
    execFileSync('unzip', ['-q', file, '-d', dir]);
    expect(readFileSync(join(dir, 'V/Theme 2 – UK.md'), 'utf8')).toBe('# £ ✓');
  });
});

describe('Obsidian vault', () => {
  const files = buildVault(base);
  const byPath = new Map(files.map((f) => [f.path, f.content]));
  const names = new Set(files.map((f) => f.path.replace(/^.*\//, '').replace(/\.md$/, '')));

  it('has one note per topic, theme notes, a home note, a canvas and a base', () => {
    expect(files.filter((f) => f.path.startsWith('Topics/'))).toHaveLength(ALL_TOPICS.length);
    expect(files.filter((f) => f.path.startsWith('Themes/'))).toHaveLength(4);
    for (const p of ['Home.md', 'Mistake bank.md', 'Practice paper results.md', 'Specification map.canvas', 'Topics.base']) expect(byPath.has(p), p).toBe(true);
  });

  it('every wikilink resolves to a note in the vault', () => {
    for (const f of files.filter((x) => x.path.endsWith('.md'))) {
      for (const [, target] of f.content.matchAll(/\[\[([^\]|#]+)/g)) expect(names.has(target) || names.has(target.replace(/\.(canvas|base)$/, '')), `${f.path} → ${target}`).toBe(true);
    }
  });

  it('canvas is valid JSON Canvas: unique ids, edges resolve, file nodes exist', () => {
    const c = JSON.parse(byPath.get('Specification map.canvas')!);
    const ids = c.nodes.map((n: { id: string }) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of c.edges) expect(ids.includes(e.fromNode) && ids.includes(e.toNode)).toBe(true);
    for (const n of c.nodes.filter((x: { type: string }) => x.type === 'file')) expect(byPath.has(n.file), n.file).toBe(true);
  });

  it('topic notes start with valid frontmatter', () => {
    const t = byPath.get(`Topics/${safeName('1.2.3 Price, income and cross elasticities of demand')}.md`)!;
    expect(t.startsWith('---\ntitle: "1.2.3 Price, income and cross elasticities of demand"\nspec_code: "1.2.3"')).toBe(true);
    expect(t).toContain('status: "Not started"');
    expect(t).toMatch(/^## Flashcards$/m);
  });

  it('leaves out personal progress when asked, and labels demo accounts', () => {
    const anon = buildVault({ ...base, includeProgress: false });
    expect(anon.some((f) => f.path === 'Mistake bank.md')).toBe(false);
    expect(anon.find((f) => f.path.startsWith('Topics/'))!.content).not.toContain('status:');
    expect(buildVault({ ...base, isDemo: true })[0].content).toContain('Demonstration account');
  });

  it('includes the student\'s open mistakes and results', () => {
    const v = buildVault({ ...base, status: new Map([['1.2.3', 'confident']]), mistakes: [{ category: 'weak_evaluation', topicCode: '1.2.3', description: 'No judgement on [[PED]]', marksLost: 4, createdAt: new Date(), paperTitle: 'Paper 1', questionNumber: '6(e)' }], papers: [{ title: 'Paper 1', score: 50, max: 80, markedAt: new Date('2026-11-30'), ao: { ao1: 5 }, aoMax: { ao1: 8 } }] });
    const mb = v.find((f) => f.path === 'Mistake bank.md')!.content;
    expect(mb).toContain('Weak evaluation (4 marks)');
    expect(mb).not.toContain('[[PED]]'); // student/AI text can't inject links
    expect(v.find((f) => f.path === 'Practice paper results.md')!.content).toContain('| 2026-11-30 | Paper 1 | 50/80 | 63% | 5/8 |');
    expect(v.find((f) => f.path.startsWith('Themes/Theme 1'))!.content).toMatch(/- \[x\] \[\[1\.2\.3 .*Confident/);
  });

  it('file names are safe on every OS', () => {
    for (const f of files) expect(f.path).not.toMatch(/[\\:*?"<>|#^[\]]/);
  });
});
