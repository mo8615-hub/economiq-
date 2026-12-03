/**
 * Builds an Obsidian vault (Obsidian Flavored Markdown + a JSON Canvas map + a Base) from the 9EC0 content and the
 * student's own progress. Pure: no DB access, so it is unit-tested directly.
 */
import type { TopicContent } from '@/content/types';
import { CATEGORY_LABEL } from '@/lib/analytics';

export type VaultTopic = { code: string; title: string; themeId: number; themeTitle: string; sectionCode: string; sectionTitle: string; papers: number[] };
export type VaultInput = {
  topics: VaultTopic[];
  content: (code: string) => TopicContent | null;
  /** Revision status per topic code; omitted topics are "not_started". */
  status: Map<string, string>;
  mistakes: { category: string; topicCode: string | null; description: string; marksLost: number; createdAt: Date; paperTitle: string | null; questionNumber: string | null }[];
  papers: { title: string; score: number; max: number; markedAt: Date; ao?: Record<string, number>; aoMax?: Record<string, number> }[];
  level: 'simple' | 'standard' | 'advanced';
  includeProgress: boolean;
  isDemo: boolean;
  exportedAt: Date;
};

const STATUS_LABEL: Record<string, string> = { not_started: 'Not started', learning: 'Learning', revised: 'Revised', confident: 'Confident' };

/** File-name safe for Windows, macOS, iOS and Obsidian links (no \ / : * ? " < > | # ^ [ ]). */
export const safeName = (s: string) => s.replace(/[\\/:*?"<>|#^[\]]/g, '-').replace(/\s+/g, ' ').trim().slice(0, 120);
export const topicNote = (t: { code: string; title: string }) => safeName(`${t.code} ${t.title}`);
const themeNote = (t: { themeId: number; themeTitle: string }) => safeName(`Theme ${t.themeId} - ${t.themeTitle}`);
const yamlStr = (s: string) => JSON.stringify(s); // JSON strings are valid YAML double-quoted scalars
const date = (d: Date) => d.toISOString().slice(0, 10);
/** Keeps content from breaking out of a callout or accidentally creating links. */
const inCallout = (s: string) => s.split('\n').map((l) => `> ${l}`).join('\n');
const noWiki = (s: string) => s.replace(/\[\[/g, '[ [').replace(/\]\]/g, '] ]');

function topicMarkdown(t: VaultTopic, c: TopicContent | null, i: VaultInput, prev?: VaultTopic, next?: VaultTopic) {
  const status = i.status.get(t.code) ?? 'not_started';
  const fm = [
    '---',
    `title: ${yamlStr(`${t.code} ${t.title}`)}`,
    `spec_code: ${yamlStr(t.code)}`,
    `theme: ${t.themeId}`,
    `section: ${yamlStr(`${t.sectionCode} ${t.sectionTitle}`)}`,
    `papers: [${t.papers.join(', ')}]`,
    ...(i.includeProgress ? [`status: ${yamlStr(STATUS_LABEL[status] ?? status)}`] : []),
    'tags:',
    '  - economics/9EC0',
    `  - economics/theme${t.themeId}`,
    `source: ECONOMIQ`,
    `exported: ${date(i.exportedAt)}`,
    '---',
  ];
  const out = [...fm, '', `# ${t.code} ${t.title}`, '', `Part of [[${themeNote(t)}]] · ${t.sectionCode} ${t.sectionTitle} · Paper${t.papers.length > 1 ? 's' : ''} ${t.papers.join(', ')}`, ''];
  if (!c) return [...out, '> [!warning] Notes for this topic are not available yet.', ''].join('\n');
  const L = (x: { simple: string; standard: string; advanced: string }) => noWiki(x[i.level]);

  out.push('> [!abstract] Summary', inCallout(noWiki(c.summary)), '');
  if (c.specOutcomes.length) out.push('## What the specification expects', '', ...c.specOutcomes.map((o) => `- **(${o.ref})** ${noWiki(o.text)}`), '');
  out.push('## Knowledge', '', L(c.knowledge.notes), '');
  if (c.knowledge.definitions.length) out.push('### Key definitions', '', ...c.knowledge.definitions.map((d) => `- **${noWiki(d.term)}** — ${noWiki(d.definition)}`), '');
  if (c.knowledge.theories.length) out.push('### Theories and models', '', ...c.knowledge.theories.flatMap((th) => [`> [!info] ${noWiki(th.name)}`, inCallout(noWiki(th.explanation)), '']));
  if (c.knowledge.equations.length) out.push('### Formulae', '', ...c.knowledge.equations.map((e) => `- **${noWiki(e.name)}:** \`${e.formula.replace(/`/g, "'")}\`${e.notes ? ` — ${noWiki(e.notes)}` : ''}`), '');
  if (c.knowledge.assumptions.length) out.push('### Assumptions', '', ...c.knowledge.assumptions.map((a) => `- ${noWiki(a)}`), '');

  out.push('## Understanding', '', L(c.understanding.explanation), '');
  if (c.understanding.steps.length) out.push(...c.understanding.steps.map((s, k) => `${k + 1}. ${noWiki(s)}`), '');
  for (const ex of c.understanding.examples) {
    out.push(`> [!example] ${ex.kind === 'real-world' ? 'Real-world example' : 'Illustrative example (made-up numbers)'}: ${noWiki(ex.title)}`, inCallout(noWiki(ex.body)), '');
  }

  out.push('## Analysis', '');
  for (const ch of c.analysis.chains) out.push(`**${noWiki(ch.title)}**`, '', ...ch.steps.map((s, k) => `${k + 1}. ${noWiki(s)}`), '');
  if (c.analysis.shortVsLongRun) out.push('**Short run vs long run.** ' + noWiki(c.analysis.shortVsLongRun), '');
  if (c.analysis.microMacroLinks.length) out.push('**Links across the specification**', '', ...c.analysis.microMacroLinks.map((l) => `- ${noWiki(l)}`), '');

  out.push('## Evaluation', '');
  for (const p of c.evaluation.points) out.push(`> [!question] ${noWiki(p.title)}`, inCallout(noWiki(p.body)), '');
  if (c.evaluation.stakeholders.length) {
    out.push('| Stakeholder | Impact |', '| --- | --- |', ...c.evaluation.stakeholders.map((s) => `| ${noWiki(s.group).replace(/\|/g, '/')} | ${noWiki(s.impact).replace(/\|/g, '/').replace(/\n/g, ' ')} |`), '');
  }
  if (c.evaluation.limitations.length) out.push('**Limitations**', '', ...c.evaluation.limitations.map((l) => `- ${noWiki(l)}`), '');
  if (i.level === 'advanced' && c.evaluation.advanced) out.push('> [!tip] Going further', inCallout(noWiki(c.evaluation.advanced)), '');

  out.push('## Exam practice', '');
  for (const q of c.exam.questions) {
    out.push(`> [!question] ${noWiki(q.question)} (${q.marks} marks)`, '');
    out.push(`> [!success]- Model answer`, inCallout(noWiki(q.modelAnswer)), '');
    if (q.markScheme.length) out.push(`> [!check]- Mark scheme points`, ...q.markScheme.map((m) => `> - ${noWiki(m)}`), '');
  }
  if (c.exam.examinerAdvice.length) out.push('> [!tip] Exam technique', ...c.exam.examinerAdvice.map((a) => `> - ${noWiki(a)}`), '');
  if (c.exam.commonMistakes.length) out.push('> [!warning] Common mistakes', ...c.exam.commonMistakes.map((a) => `> - ${noWiki(a)}`), '');

  const mine = i.includeProgress ? i.mistakes.filter((m) => m.topicCode === t.code) : [];
  if (mine.length) out.push('## My mistakes on this topic', '', ...mine.map((m) => `- **${CATEGORY_LABEL[m.category] ?? m.category}** (−${m.marksLost}): ${noWiki(m.description)}`), '', 'See [[Mistake bank]].', '');

  if (c.flashcards.length) {
    // `question::answer` is the inline format used by the popular Spaced Repetition community plugin.
    out.push('## Flashcards', '', '#flashcards/9EC0', '', ...c.flashcards.map((f) => `${noWiki(f.front).replace(/\n/g, ' ').replace(/::/g, ':')}::${noWiki(f.back).replace(/\n/g, ' ').replace(/::/g, ':')}`), '');
  }

  out.push('---', '', [prev && `← [[${topicNote(prev)}]]`, `[[Home]]`, next && `[[${topicNote(next)}]] →`].filter(Boolean).join(' · '), '');
  return out.join('\n');
}

function canvas(i: VaultInput) {
  const nodes: Record<string, unknown>[] = [];
  const edges: Record<string, unknown>[] = [];
  const W = 400, H = 60, GAP = 16, COL = 480;
  const statusColor: Record<string, string> = { confident: '4', revised: '5', learning: '3' };
  nodes.push({ id: 'home', type: 'file', file: 'Home.md', x: COL * 1.5 - W / 2, y: -260, width: W, height: 120, color: '6' });
  [1, 2, 3, 4].forEach((th, col) => {
    const ts = i.topics.filter((t) => t.themeId === th);
    if (!ts.length) return;
    const x = col * COL;
    const gid = `theme-${th}`;
    nodes.push({ id: gid, type: 'group', label: `Theme ${th}: ${ts[0].themeTitle}`, x: x - 20, y: -40, width: W + 40, height: ts.length * (H + GAP) + 100 });
    nodes.push({ id: `${gid}-note`, type: 'file', file: `Themes/${themeNote(ts[0])}.md`, x, y: 0, width: W, height: H });
    edges.push({ id: `e-home-${th}`, fromNode: 'home', fromSide: 'bottom', toNode: `${gid}-note`, toSide: 'top' });
    ts.forEach((t, k) => {
      const st = i.status.get(t.code) ?? 'not_started';
      nodes.push({ id: `t-${t.code}`, type: 'file', file: `Topics/${topicNote(t)}.md`, x, y: (k + 1) * (H + GAP) + 20, width: W, height: H, ...(i.includeProgress && statusColor[st] ? { color: statusColor[st] } : {}) });
    });
  });
  return JSON.stringify({ nodes, edges }, null, 2);
}

const BASE = `# Every 9EC0 topic as a sortable table. Requires the Bases core plugin (Settings → Core plugins).
filters:
  and:
    - 'file.inFolder("Topics")'
    - 'file.hasTag("economics/9EC0")'
properties:
  note.spec_code:
    displayName: "Code"
  note.theme:
    displayName: "Theme"
  note.status:
    displayName: "My status"
views:
  - type: table
    name: "All topics"
    order:
      - note.spec_code
      - file.name
      - note.theme
      - note.status
    sort:
      - property: note.spec_code
        direction: ASC
  - type: table
    name: "By theme"
    groupBy:
      property: note.theme
      direction: ASC
    order:
      - note.spec_code
      - file.name
      - note.status
  - type: table
    name: "Still to revise"
    filters:
      or:
        - 'status == "Not started"'
        - 'status == "Learning"'
    order:
      - note.spec_code
      - file.name
      - note.status
`;

export function buildVault(i: VaultInput): { path: string; content: string }[] {
  const files: { path: string; content: string }[] = [];
  const themes = [...new Map(i.topics.map((t) => [t.themeId, t])).values()];

  // Topics
  i.topics.forEach((t, k) => files.push({ path: `Topics/${topicNote(t)}.md`, content: topicMarkdown(t, i.content(t.code), i, i.topics[k - 1], i.topics[k + 1]) }));

  // Themes
  for (const th of themes) {
    const ts = i.topics.filter((t) => t.themeId === th.themeId);
    const sections = [...new Map(ts.map((t) => [t.sectionCode, t.sectionTitle])).entries()];
    const body = ['---', `title: ${yamlStr(`Theme ${th.themeId}: ${th.themeTitle}`)}`, 'tags:', '  - economics/9EC0', `  - economics/theme${th.themeId}`, '---', '', `# Theme ${th.themeId}: ${th.themeTitle}`, '', `Assessed on Paper${th.papers.length > 1 ? 's' : ''} ${th.papers.join(', ')}. Back to [[Home]].`, ''];
    for (const [code, title] of sections) {
      body.push(`## ${code} ${title}`, '');
      for (const t of ts.filter((x) => x.sectionCode === code)) {
        const st = i.status.get(t.code) ?? 'not_started';
        body.push(i.includeProgress ? `- [${st === 'revised' || st === 'confident' ? 'x' : ' '}] [[${topicNote(t)}]] — ${STATUS_LABEL[st]}` : `- [[${topicNote(t)}]]`);
      }
      body.push('');
    }
    files.push({ path: `Themes/${themeNote(th)}.md`, content: body.join('\n') });
  }

  // Mistake bank
  if (i.includeProgress) {
    const mb = ['---', 'title: "Mistake bank"', 'tags:', '  - economics/9EC0', '  - economics/mistakes', '---', '', '# Mistake bank', '', 'Open mistakes from your marked ECONOMIQ practice papers, grouped by type. Back to [[Home]].', ''];
    if (!i.mistakes.length) mb.push('> [!success] No open mistakes. They appear here after a paper is marked.', '');
    const byCat = new Map<string, VaultInput['mistakes']>();
    for (const m of i.mistakes) byCat.set(m.category, [...(byCat.get(m.category) ?? []), m]);
    for (const [cat, ms] of [...byCat.entries()].sort((a, b) => b[1].reduce((s, m) => s + m.marksLost, 0) - a[1].reduce((s, m) => s + m.marksLost, 0))) {
      mb.push(`## ${CATEGORY_LABEL[cat] ?? cat} (${ms.reduce((s, m) => s + m.marksLost, 0)} marks)`, '');
      for (const m of ms) {
        const t = m.topicCode ? i.topics.find((x) => x.code === m.topicCode) : undefined;
        mb.push(`- [ ] ${noWiki(m.description)} (−${m.marksLost})${t ? ` · [[${topicNote(t)}]]` : ''}${m.paperTitle ? ` · Q${m.questionNumber} ${noWiki(m.paperTitle)}` : ''}`);
      }
      mb.push('');
    }
    files.push({ path: 'Mistake bank.md', content: mb.join('\n') });

    const pp = ['---', 'title: "Practice paper results"', 'tags:', '  - economics/9EC0', '---', '', '# Practice paper results', '', '> [!info] Original AI-generated practice papers marked by ECONOMIQ. These are practice results, not official grades.', ''];
    if (!i.papers.length) pp.push('No marked papers yet.', '');
    else {
      pp.push('| Date | Paper | Score | % | AO1 | AO2 | AO3 | AO4 |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
      for (const p of i.papers) {
        const ao = (k: string) => (p.aoMax?.[k] ? `${p.ao?.[k] ?? 0}/${p.aoMax[k]}` : '–');
        pp.push(`| ${date(p.markedAt)} | ${noWiki(p.title).replace(/\|/g, '/')} | ${p.score}/${p.max} | ${p.max ? Math.round((p.score / p.max) * 100) : 0}% | ${ao('ao1')} | ${ao('ao2')} | ${ao('ao3')} | ${ao('ao4')} |`);
      }
      pp.push('');
    }
    files.push({ path: 'Practice paper results.md', content: pp.join('\n') });
  }

  // Home
  const done = i.topics.filter((t) => ['revised', 'confident'].includes(i.status.get(t.code) ?? '')).length;
  const home = [
    '---', 'title: "ECONOMIQ – Edexcel Economics A (9EC0)"', 'tags:', '  - economics/9EC0', `exported: ${date(i.exportedAt)}`, '---', '',
    '# ECONOMIQ revision vault', '',
    `Exported from ECONOMIQ on ${date(i.exportedAt)} for Pearson Edexcel A level Economics A (9EC0). Notes are at the **${i.level}** explanation level.`, '',
    ...(i.isDemo ? ['> [!warning] Demonstration account', '> Progress in this vault is sample data, not a real student\'s results.', ''] : []),
    ...(i.includeProgress ? [`**Progress:** ${done}/${i.topics.length} topics revised or confident.`, ''] : []),
    '## Themes', '', ...themes.map((t) => `- [[${themeNote(t)}]]`), '',
    '## Tools', '',
    '- [[Specification map.canvas|Specification map]] — every topic on one canvas' + (i.includeProgress ? ', coloured by your status' : ''),
    '- [[Topics.base|Topics table]] — sortable table of all topics (needs the Bases core plugin)',
    ...(i.includeProgress ? ['- [[Mistake bank]]', '- [[Practice paper results]]'] : []),
    '', '> [!note] About this content',
    '> ECONOMIQ is independent and not affiliated with or endorsed by Pearson. Revision notes are original and paraphrase the specification; they are not official Pearson material. Illustrative examples use made-up numbers and are labelled as such.',
    '',
  ].join('\n');
  files.unshift({ path: 'Home.md', content: home });
  files.push({ path: 'Specification map.canvas', content: canvas(i) });
  files.push({ path: 'Topics.base', content: BASE });
  return files;
}
