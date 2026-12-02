import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const svg = readFileSync('public/icons/icon.svg', 'utf8');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const p = await b.newPage();
for (const [name, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['apple-touch-icon.png', 180, 0], ['icon-maskable-512.png', 512, 64]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<html><body style="margin:0;background:#05060a;display:grid;place-items:center;width:${size}px;height:${size}px">${svg.replace('<svg', `<svg width="${size - pad * 2}" height="${size - pad * 2}"`)}</body></html>`);
  await p.screenshot({ path: `public/icons/${name}`, omitBackground: false });
}
await b.close();
console.log('icons ok');
