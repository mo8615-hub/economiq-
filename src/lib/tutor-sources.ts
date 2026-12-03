/**
 * How tutor sources are stored at the end of an assistant message, and read back. Shared by the server (writes)
 * and the chat UI (reads) so the format lives in one place.
 */
export type Source = { url: string; title: string };
export const SOURCES_MARK = '\n\n---\nSources:\n';

export function withSources(text: string, sources: Source[]) {
  return sources.length ? `${text}${SOURCES_MARK}${sources.map((s) => `- ${s.title.replace(/\s+/g, ' ')} | ${s.url}`).join('\n')}` : text;
}

export function parseStored(content: string): { text: string; sources: Source[] } {
  const [text, src] = content.split(SOURCES_MARK);
  const sources = (src ?? '').split('\n').flatMap((raw) => {
    const l = raw.replace(/^- /, '');
    const at = l.lastIndexOf(' | '); // titles can contain " | " (e.g. "Report | Bank of England"); URLs can't
    if (at < 0) return [];
    const title = l.slice(0, at), url = l.slice(at + 3).trim();
    return /^https?:\/\//.test(url) ? [{ title, url }] : [];
  });
  return { text, sources };
}
