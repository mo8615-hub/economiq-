'use client';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Globe, History, Loader2, Plus, Sparkles, Trash2, X, ExternalLink, BookOpen } from 'lucide-react';
import { api, hardNavigate } from '@/lib/fetcher';
import { SPEC_THEMES } from '@/content/spec';
import { Notice } from '@/components/ui/primitives';
import { Rich } from '@/components/ui/rich';
import { cn, timeAgo } from '@/lib/utils';
import { TestModeBanner } from '@/components/exams/test-mode-banner';
import { useModal } from '@/lib/a11y';
import { parseStored } from '@/lib/tutor-sources';

type Msg = { id: string; role: 'user' | 'assistant'; content: string; sources?: { url: string; title: string }[]; pending?: boolean; status?: string };
type Conv = { id: string; updatedAt: string; firstMessage: string; count: number };

const TOPICS = new Map(SPEC_THEMES.flatMap((t) => t.sections.flatMap((s) => s.subtopics.map((x) => [x.code, x] as const))));
const STARTERS = [
  'Explain price elasticity of demand with a real-world example',
  'How do I structure a 25-mark evaluate essay?',
  'What is the difference between monetary and fiscal policy?',
  'Give me a chain of analysis for a rise in interest rates',
];


export function TutorChat() {
  const sp = useSearchParams();
  const topicCode = sp.get('topic') ?? undefined;
  const topic = topicCode ? TOPICS.get(topicCode) : undefined;
  const [convs, setConvs] = useState<Conv[]>([]);
  const [meta, setMeta] = useState<{ webSearch: boolean; configured: boolean; testMode: boolean } | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState(topic ? `Help me understand ${topic.title}.` : '');
  const [web, setWeb] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const drawerRef = useModal(drawer, () => setDrawer(false));

  const loadConvs = useCallback(() => api<{ conversations: Conv[]; webSearch: boolean; configured: boolean; testMode: boolean }>('/api/tutor').then((r) => { setConvs(r.conversations); setMeta(r); }).catch((e) => setError(e.message)), []);
  useEffect(() => { loadConvs(); }, [loadConvs]);
  // Keep the newest message above the sticky composer and bottom nav.
  useEffect(() => { if (messages.length) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' }); }, [messages]);
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  }, [input]);

  /** Bumped whenever the visible conversation changes, so a reply still streaming for the old one is ignored. */
  const view = useRef(0);

  async function open(id: string) {
    setDrawer(false);
    setError(null);
    const my = ++view.current;
    try {
      const r = await api<{ messages: { id: string; role: 'user' | 'assistant'; content: string }[] }>(`/api/tutor?c=${id}`);
      if (my !== view.current) return;
      // Switch only once the messages are here, so the id and what's on screen always match.
      setConversationId(id);
      setMessages(r.messages.map((m) => (m.role === 'assistant' ? { ...m, ...parseStored(m.content) } : m)));
    } catch (e) {
      if (my === view.current) setError(`Couldn't open that conversation: ${(e as Error).message}`);
    }
  }

  function startNew() {
    view.current++;
    setConversationId(null);
    setMessages([]);
    setDrawer(false);
    setError(null);
  }

  async function remove(id: string) {
    if (!confirm('Delete this conversation?')) return;
    try {
      await api(`/api/tutor?c=${id}`, { method: 'DELETE' });
      if (id === conversationId) startNew();
    } catch (e) {
      setError(`Couldn't delete that conversation: ${(e as Error).message}`);
    }
    loadConvs();
  }

  async function send(text = input) {
    const msg = text.trim();
    if (!msg || busy) return;
    setBusy(true);
    setError(null);
    setInput('');
    const uid = `u${Date.now()}`, aid = `a${Date.now()}`;
    setMessages((m) => [...m, { id: uid, role: 'user', content: msg }, { id: aid, role: 'assistant', content: '', pending: true, status: web ? 'Thinking…' : 'Thinking…' }]);
    const my = view.current;
    const live = () => my === view.current; // false once the student switched conversation
    const patch = (fn: (m: Msg) => Msg) => { if (live()) setMessages((all) => all.map((m) => (m.id === aid ? fn(m) : m))); };
    try {
      const res = await fetch('/api/tutor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conversationId, message: msg, web, topicCode: messages.length ? undefined : topicCode }) });
      if (!res.ok || !res.body) {
        const d = await res.json().catch(() => ({}));
        if (res.status === 401) hardNavigate('/login');
        throw new Error(d.error ?? `Request failed (${res.status})`);
      }
      // The server has already saved the question under this id; adopt it now so a retry after an error
      // continues the same conversation instead of starting an orphan one.
      const cid = res.headers.get('x-conversation-id');
      if (cid && live()) setConversationId(cid);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.t === 'text') patch((m) => ({ ...m, content: m.content + ev.v, status: undefined }));
          else if (ev.t === 'status') patch((m) => ({ ...m, status: ev.v }));
          else if (ev.t === 'sources') patch((m) => ({ ...m, sources: ev.v }));
          else if (ev.t === 'error') throw new Error(ev.v);
          else if (ev.t === 'done') { if (live()) setConversationId(ev.conversationId); patch((m) => ({ ...m, id: ev.id ?? m.id, pending: false })); }
        }
      }
      loadConvs();
    } catch (e) {
      if (live()) {
        setError((e as Error).message);
        setMessages((all) => all.filter((m) => m.id !== aid || m.content));
      }
    } finally {
      setBusy(false);
    }
  }

  const list = (
    <div className="space-y-1">
      <button onClick={startNew} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-white hover:bg-white/5"><Plus className="size-4" />New conversation</button>
      {convs.map((c) => (
        <div key={c.id} className={cn('group flex items-center gap-1 rounded-xl', c.id === conversationId && 'bg-white/[0.06]')}>
          <button onClick={() => open(c.id)} className="min-w-0 flex-1 px-3 py-2 text-left">
            <span className="block truncate text-sm text-ink-100">{c.firstMessage}</span>
            <span className="text-[11px] text-ink-400">{timeAgo(c.updatedAt)}</span>
          </button>
          <button onClick={() => remove(c.id)} aria-label="Delete conversation" className="mr-1 grid size-8 place-items-center rounded-full text-ink-400 opacity-0 hover:text-rose-400 group-hover:opacity-100 focus:opacity-100 [@media(hover:none)]:opacity-100"><Trash2 className="size-3.5" /></button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-400">Conversations</p>
        {list}
      </aside>

      <section className="flex min-w-0 min-h-[calc(100dvh-13rem)] flex-col lg:min-h-[calc(100dvh-9rem)]" aria-label="Tutor chat">
        <div className="mb-3 flex items-center justify-between gap-2">
          <button onClick={() => setDrawer(true)} aria-haspopup="dialog" className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-ink-300 ring-1 ring-white/10 lg:hidden"><History className="size-4" />History</button>
          {topic && <Link href={`/revision/${topic.slug}`} className="inline-flex min-w-0 items-center gap-1.5 truncate rounded-full bg-cyan-400/10 px-3 py-1.5 text-xs text-cyan-300 ring-1 ring-cyan-400/25"><BookOpen className="size-3.5 shrink-0" /><span className="truncate">{topic.code} {topic.title}</span></Link>}
        </div>
        <TestModeBanner show={!!meta?.testMode} />
        {meta && !meta.configured && <Notice tone="warn" title="The AI tutor isn't configured yet" className="mb-4">This server has no AI key set (GROQ_API_KEY or ANTHROPIC_API_KEY). Revision notes, flashcards and diagrams still work.</Notice>}

        <div className="flex-1 space-y-5 pb-4" role="log" aria-live="polite" aria-busy={busy} aria-label="Conversation">
          {!messages.length && (
            <div className="flex flex-col items-center pt-6 text-center">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-cyan-400 shadow-[0_10px_40px_-10px_rgba(124,92,255,.7)]"><Sparkles className="size-6 text-white" /></motion.div>
              <h2 className="mt-4 text-xl font-semibold text-white">Ask anything about 9EC0 economics</h2>
              <p className="mt-1 max-w-md text-sm text-ink-300">Clear explanations with theory, evidence and illustrative examples kept separate. I won&apos;t make up statistics or sources.</p>
              <div className="mt-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {STARTERS.map((s) => <button key={s} onClick={() => send(s)} disabled={!meta?.configured} className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 text-left text-sm text-ink-200 transition hover:border-white/20 hover:bg-white/[0.04] disabled:opacity-50">{s}</button>)}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              {m.role === 'user' ? (
                <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-white px-4 py-2.5 text-[15px] text-ink-950"><Rich text={m.content} /></div>
              ) : (
                <div className="w-full max-w-[95%]">
                  {m.status && !m.content && <p className="flex items-center gap-2 text-sm text-ink-400"><Loader2 className="size-4 animate-spin" />{m.status}</p>}
                  {m.status && m.content && <p className="mb-1 text-xs text-ink-400">{m.status}</p>}
                  {m.content && <Rich text={m.content} className="space-y-3 text-[15px] leading-relaxed text-ink-100 [&_strong]:text-white" />}
                  {m.pending && m.content && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-brand-300 align-middle" aria-hidden />}
                  {!!m.sources?.length && (
                    <div className="mt-3 rounded-2xl border border-white/10 p-3">
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">Sources</p>
                      <ul className="space-y-1">{m.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-cyan-300 hover:underline"><ExternalLink className="size-3.5 shrink-0" /><span className="line-clamp-1">{s.title}</span></a></li>)}</ul>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
          <div ref={endRef} />
        </div>

        {error && <Notice tone="error" className="mb-3">{error}</Notice>}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="sticky bottom-[calc(var(--nav-h)+var(--safe-bottom)+0.5rem)] lg:bottom-4">
          <div className="rounded-3xl border border-white/10 bg-ink-900/95 p-2 shadow-2xl backdrop-blur-xl transition-colors focus-within:border-brand-400/60">
            <label htmlFor="tutor-input" className="sr-only">Ask the tutor</label>
            <textarea id="tutor-input" ref={taRef} value={input} onChange={(e) => setInput(e.target.value)} rows={1} maxLength={6000}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Ask about a topic, a diagram or an exam question…" className="max-h-[200px] w-full resize-none bg-transparent px-3 py-2 text-[16px] text-white outline-none placeholder:text-ink-400" />
            <div className="flex items-center justify-between px-1">
              {meta?.webSearch ? (
                <button type="button" role="switch" aria-checked={web} onClick={() => setWeb((w) => !w)} className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ring-1 transition', web ? 'bg-cyan-400/15 text-cyan-300 ring-cyan-400/40' : 'text-ink-400 ring-white/10 hover:text-white')}>
                  <Globe className="size-3.5" />Search official sources
                </button>
              ) : <span />}
              <button type="submit" disabled={busy || !input.trim() || !meta?.configured} aria-label="Send" className="grid size-9 place-items-center rounded-full bg-white text-ink-950 transition active:scale-95 disabled:opacity-40">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
              </button>
            </div>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-ink-400">AI can make mistakes. Check important facts with your teacher or the specification.{web && ' Searches ONS, Bank of England, OBR, gov.uk, IFS, IMF, World Bank, OECD, WTO and EU sites only.'}</p>
        </form>
      </section>

      <AnimatePresence>
        {drawer && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="absolute inset-0 bg-black/60" aria-label="Close" tabIndex={-1} onClick={() => setDrawer(false)} />
            <motion.div ref={drawerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Conversations" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }} className="pt-safe absolute inset-y-0 left-0 w-[82%] max-w-xs overflow-y-auto bg-ink-900 p-3">
              <div className="mb-2 flex items-center justify-between px-2"><p className="text-sm font-medium text-white">Conversations</p><button onClick={() => setDrawer(false)} aria-label="Close" className="grid size-9 place-items-center rounded-full text-ink-300"><X className="size-5" /></button></div>
              {list}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
