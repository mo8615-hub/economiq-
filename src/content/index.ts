import { SPEC_THEMES } from './spec';
import type { SpecSubtopic, SpecTheme, TopicContent } from './types';
import { topics as t1a } from './topics/t1a';
import { topics as t1b } from './topics/t1b';
import { topics as t2a } from './topics/t2a';
import { topics as t2b } from './topics/t2b';
import { topics as t3a } from './topics/t3a';
import { topics as t3b } from './topics/t3b';
import { topics as t4a } from './topics/t4a';
import { topics as t4b } from './topics/t4b';

const CONTENT = new Map<string, TopicContent>([...t1a, ...t1b, ...t2a, ...t2b, ...t3a, ...t3b, ...t4a, ...t4b].map((t) => [t.code, t]));

export type TopicRef = SpecSubtopic & { themeId: number; themeTitle: string; sectionCode: string; sectionTitle: string; papers: number[] };

export const ALL_TOPICS: TopicRef[] = SPEC_THEMES.flatMap((t: SpecTheme) =>
  t.sections.flatMap((s) => s.subtopics.map((st) => ({ ...st, themeId: t.id, themeTitle: t.title, sectionCode: s.code, sectionTitle: s.title, papers: t.papers }))),
);
export const TOPIC_BY_CODE = new Map(ALL_TOPICS.map((t) => [t.code, t]));
export const TOPIC_BY_SLUG = new Map(ALL_TOPICS.map((t) => [t.slug, t]));
export const getTopicContent = (code: string) => CONTENT.get(code) ?? null;
export const topicsForPaper = (paper: 1 | 2 | 3) => ALL_TOPICS.filter((t) => t.papers.includes(paper));
export const ALL_FLASHCARDS = ALL_TOPICS.flatMap((t) => (CONTENT.get(t.code)?.flashcards ?? []).map((f) => ({ ...f, topicCode: t.code, topicTitle: t.title })));
export const FLASHCARD_BY_ID = new Map(ALL_FLASHCARDS.map((f) => [f.id, f]));
export { SPEC_THEMES };
