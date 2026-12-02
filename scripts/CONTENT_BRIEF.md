# ECONOMIQ revision content brief (for content-writing agents)

You are an expert A-level Economics teacher and Pearson Edexcel examiner writing the revision library for
**Pearson Edexcel A level Economics A (9EC0)**. Not Economics B, not International A level.

## Inputs
- Official spec, parsed: `/home/user/ref/spec.json` (codes, titles, sub-points a), b)...; some sub-point text is truncated by PDF extraction).
- Full official spec text: `/home/user/ref/spec.txt` — use it to read the complete wording of each sub-point.
- TypeScript type you must satisfy: `/home/user/economiq/src/content/types.ts` → `TopicContent`.
- Diagram ids you may reference in `understanding.diagrams`: `/home/user/economiq/src/content/diagram-ids.ts`. Only use ids from that list (use `[]` if none fits).

## Output
Write ONE file at the path you are given, of this shape:

```ts
import type { TopicContent } from '../types';
export const topics: TopicContent[] = [ /* one object per subtopic, in spec order */ ];
```

One `TopicContent` object for EVERY subtopic code you are assigned (check against spec.json). `code` must equal the spec code exactly (e.g. `'1.2.3'`).

## Required depth per topic
- `specOutcomes`: one entry per spec sub-point (`ref: 'a'`, `'b'`...), PARAPHRASED in plain student-friendly language (do not copy the spec verbatim). Cover every sub-point.
- `summary`: 1–2 sentences.
- `knowledge.notes`: three levels — `simple` (clear, plain English, ~80–120 words), `standard` (A-level exam standard, ~200–300 words, precise terminology), `advanced` (analysis/evaluation depth, ~150–250 words, nuance, debates, limitations of the model).
- `knowledge.definitions`: 4–8 precise exam-ready definitions. `theories`: 1–4. `equations`: include every relevant formula (e.g. PED = %ΔQd / %ΔP) with notes on interpretation/units; `[]` if genuinely none. `assumptions`: 2–5.
- `understanding.explanation`: three levels as above but focused on HOW/WHY things happen. `steps`: 4–7 step-by-step explanation steps. `examples`: 2–4. Mark each `kind: 'real-world'` only for well-established, verifiable facts (e.g. "The UK introduced the Soft Drinks Industry Levy in 2018"). NEVER invent statistics and present them as real. If you need numbers to illustrate, use `kind: 'illustrative'` and make it obvious they are hypothetical. Avoid precise real statistics you are not certain of; prefer qualitative real-world facts.
- `analysis.chains`: 2–3 developed chains of reasoning (each 4–6 linked steps, cause → effect → consequence). `shortVsLongRun`: paragraph. `microMacroLinks`: 2–4 links to other spec areas, citing spec codes (e.g. "Links to 2.6.2 monetary policy: ...").
- `evaluation.points`: 4–6 evaluation points (magnitude, time period, elasticity, assumptions, data reliability, unintended consequences, context). `stakeholders`: 3–5. `limitations`: 2–4. `advanced`: one paragraph of high-level evaluative judgement showing what a top-band answer does.
- `exam.questions`: 3 ORIGINAL exam-style questions in genuine Edexcel 9EC0 style with these command words/tariffs: one short (e.g. "Define"/"Explain"/"Calculate" 2–5 marks), one "Examine" (8 marks) or "Assess" (10/12 marks), one "Discuss"/"Evaluate" (15 or 25 marks). For each: `modelAnswer` (a genuinely high-quality answer; 25-markers ~450–650 words with clear KAA paragraphs + evaluation + conclusion), `markScheme` (bullet points of creditworthy content; for levelled questions, include the KAA level descriptors briefly and separate evaluation marks, e.g. 'KAA L3 (5–6): ...', 'Evaluation L2 (3–4): ...'), `examinerTip`. Do NOT copy or adapt real Pearson past-paper questions — write original ones. `id`: `'<code>-q1'` etc.
- `exam.examinerAdvice`: 3–5. `exam.commonMistakes`: 3–6 specific mistakes students actually make on this topic (e.g. confusing movement along vs shift).
- `flashcards`: 8 cards (`id`: `'<code>-f1'`...), mixing definitions, formula, diagram-reasoning and evaluation prompts. Concise backs.

## Quality rules
- Economically correct, using correct conventions (e.g. P on vertical axis, MC cuts AC at its minimum, PED is negative but often quoted as absolute).
- UK context where natural (Bank of England, OBR, ONS, HMRC, CMA, NMW/NLW), but no made-up figures.
- British English spelling. Plain text inside strings; you may use **bold** and line breaks (`\n`) sparingly. Use Unicode symbols (Δ, ×, ÷, →, ≥) rather than LaTeX.
- Escape properly for TypeScript (prefer template literals or double-quoted strings; watch apostrophes).

## Verify before finishing
1. `cd /home/user/economiq && npx tsc --noEmit -p tsconfig.json` must report no errors in your file (ignore errors in files you did not write; if errors exist elsewhere, report them but do not fix other files).
2. Run `node -e` or a tsx script to confirm every assigned code is present exactly once and every `understanding.diagrams` id is valid, e.g.:
   `npx tsx -e "import('./src/content/topics/<file>.ts').then(m=>{console.log(m.topics.map(t=>t.code).join(' '))})"`
3. Report: the codes written, approximate word count, and any doubts about spec interpretation. Keep the report short.
