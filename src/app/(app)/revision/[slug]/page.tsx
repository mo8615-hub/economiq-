import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ALL_TOPICS, TOPIC_BY_SLUG, getTopicContent } from '@/content';
import { getDiagram } from '@/content/diagrams';
import { TopicView } from '@/components/revision/topic-view';
import { Notice } from '@/components/ui/primitives';

export function generateStaticParams() {
  return ALL_TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = TOPIC_BY_SLUG.get((await params).slug);
  return { title: t ? `${t.code} ${t.title}` : 'Topic' };
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = TOPIC_BY_SLUG.get(slug);
  if (!topic) notFound();
  const content = getTopicContent(topic.code);
  const i = ALL_TOPICS.findIndex((t) => t.code === topic.code);
  if (!content) return <Notice tone="warn" title="Content not available yet">Revision notes for {topic.code} {topic.title} are not yet available.</Notice>;
  const diagrams = content.understanding.diagrams.map((id) => getDiagram(id)).filter((d) => d !== null);
  return <TopicView topic={topic} content={content} diagrams={diagrams} prev={ALL_TOPICS[i - 1]} next={ALL_TOPICS[i + 1]} />;
}
