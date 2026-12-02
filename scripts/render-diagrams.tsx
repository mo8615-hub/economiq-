/* Renders every step of every diagram to PNG for visual review.
   Usage: npx tsx scripts/render-diagrams.tsx [diagramId ...]  → /tmp/claude-0/diagrams/<id>-<step>.png */
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { DIAGRAMS } from '../src/content/diagrams';
import { DiagramPlayer } from '../src/components/diagrams/diagram-player';

const only = process.argv.slice(2);
const out = '/tmp/claude-0/diagrams';
mkdirSync(out, { recursive: true });
const css = `body{margin:0;background:#05060a;color:#e7eaf3;font-family:system-ui;width:900px}`;
async function main() {
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage({ viewport: { width: 900, height: 700 } });
for (const d of DIAGRAMS.filter((d) => !only.length || only.includes(d.id))) {
  for (let i = 0; i < d.steps.length; i++) {
    const html = renderToStaticMarkup(<DiagramPlayer spec={d} initialStep={i} staticRender compact />);
    const svg = html.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? '';
    await p.setContent(`<html><head><style>${css}</style></head><body><div style="width:560px;padding:12px">${svg}</div><p style="padding:0 16px;font-size:13px">${d.id} — step ${i + 1}: ${d.steps[i].title}</p></body></html>`);
    await p.screenshot({ path: `${out}/${d.id}-${i + 1}.png`, clip: { x: 0, y: 0, width: 590, height: 520 } });
  }
}
await b.close();
console.log('rendered to', out);
}
main();
