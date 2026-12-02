import { Fragment } from 'react';
/** Renders plain text with **bold** and line breaks / paragraphs. Never uses dangerouslySetInnerHTML. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const paras = text.split(/\n{2,}/);
  return (
    <div className={className}>
      {paras.map((p, i) => (
        <p key={i}>
          {p.split('\n').map((line, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {line.split(/(\*\*[^*]+\*\*)/g).map((seg, k) => (seg.startsWith('**') && seg.endsWith('**') ? <strong key={k}>{seg.slice(2, -2)}</strong> : <Fragment key={k}>{seg}</Fragment>))}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}
