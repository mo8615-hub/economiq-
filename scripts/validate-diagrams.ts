/* Structural checks for every diagram spec: run with `npx tsx scripts/validate-diagrams.ts`. */
import { DIAGRAM_IDS } from '../src/content/diagram-ids';
import { coreDiagrams } from '../src/content/diagrams/core';
import { libraryDiagrams } from '../src/content/diagrams/library';

const all = [...coreDiagrams, ...libraryDiagrams];
let errors = 0;
const err = (m: string) => { errors++; console.error('✗ ' + m); };
const inRange = (p: number[]) => p.every((v) => v >= 0 && v <= 100);
for (const id of DIAGRAM_IDS) {
  const n = all.filter((d) => d.id === id).length;
  if (n === 0) err(`${id}: missing`);
  if (n > 1) err(`${id}: defined ${n} times`);
}
for (const d of all) {
  const keys = new Set<string>();
  for (const e of d.elements) {
    if (keys.has(e.key)) err(`${d.id}: duplicate key ${e.key}`);
    keys.add(e.key);
    const pts = e.kind === 'curve' || e.kind === 'area' ? e.points : e.kind === 'arrow' ? [e.from, e.to] : [e.at];
    for (const p of pts) if (!inRange(p)) err(`${d.id}.${e.key}: point ${p} outside 0..100`);
  }
  if (d.steps.length < 2) err(`${d.id}: needs ≥2 steps`);
  d.steps.forEach((s, i) => [...s.show, ...(s.highlight ?? [])].forEach((k) => keys.has(k) || err(`${d.id} step ${i + 1}: unknown key ${k}`)));
  if (d.quiz.length < 2) err(`${d.id}: needs ≥2 quiz questions`);
  d.quiz.forEach((q, i) => (q.answer < 0 || q.answer >= q.options.length) && err(`${d.id} quiz ${i + 1}: answer index out of range`));
  if (!d.topics.length) err(`${d.id}: no topics`);
}
console.log(`${all.length}/${DIAGRAM_IDS.length} diagrams, ${errors} error(s)`);
process.exit(errors ? 1 : 0);
