import { Rich } from '@/components/ui/rich';
import type { Extract } from './types';

export function ExtractCard({ extract }: { extract: Extract }) {
  return (
    <article id={`extract-${extract.id}`} className="card scroll-mt-28 p-5" aria-labelledby={`extract-${extract.id}-title`}>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-300">Extract {extract.id}</p>
      <h3 id={`extract-${extract.id}-title`} className="mt-1 font-semibold text-white">{extract.title}</h3>
      {extract.table && (
        <figure className="mt-4">
          <figcaption className="mb-2 text-sm font-medium text-ink-200">{extract.table.caption}</figcaption>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-max border-collapse text-sm">
              <thead>
                <tr>{extract.table.columns.map((c, i) => <th key={i} scope="col" className="border-b border-white/15 px-3 py-2 text-left font-medium text-ink-200">{c}</th>)}</tr>
              </thead>
              <tbody>
                {extract.table.rows.map((r, i) => (
                  <tr key={i} className="odd:bg-white/[0.02]">{r.map((cell, j) => j === 0 ? <th key={j} scope="row" className="px-3 py-2 text-left font-normal text-ink-100">{cell}</th> : <td key={j} className="px-3 py-2 font-mono tabular-nums text-ink-100">{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 rounded-lg bg-amber-400/5 px-3 py-2 text-xs text-amber-400 ring-1 ring-inset ring-amber-400/20">{extract.table.note}</p>
        </figure>
      )}
      <Rich text={extract.body} className="prose-eq mt-4 space-y-3 text-[15px] leading-relaxed text-ink-100" />
    </article>
  );
}
