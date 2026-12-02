/**
 * Assessment structures for Pearson Edexcel A level Economics A (9EC0), from the official specification
 * (Issue 2) "Assessment summary": Papers 1 and 2 = three sections (A: multiple-choice and short-answer;
 * B: one data-response question in parts; C: choice of one from two extended open-response questions);
 * Paper 3 = two sections, each one data-response question in parts including a choice of one from two
 * extended open-response questions. 2 hours, 100 marks each. Weightings 35% / 35% / 30%.
 *
 * Section mark totals and per-part tariffs are modelled on recent Pearson papers. They are kept in this one
 * file so they can be adjusted if Pearson changes the format.
 */
export type CommandWord =
  | 'Define' | 'Calculate' | 'Explain' | 'Draw' | 'Examine' | 'Assess' | 'Discuss' | 'Evaluate' | 'To what extent' | 'Choose';

export type QuestionType =
  | 'multiple-choice' | 'definition' | 'calculation' | 'explain' | 'examine' | 'assess' | 'discuss' | 'evaluate'
  | 'data-response' | 'extended-essay';

export type PaperKind = 'paper1' | 'paper2' | 'paper3' | 'custom' | 'mock';
export type Difficulty = 'foundation' | 'standard' | 'challenging' | 'advanced';

export const PAPER_INFO: Record<'paper1' | 'paper2' | 'paper3', { code: string; title: string; themes: number[]; weighting: string; minutes: number; marks: number }> = {
  paper1: { code: '9EC0/01', title: 'Paper 1: Markets and business behaviour', themes: [1, 3], weighting: '35%', minutes: 120, marks: 100 },
  paper2: { code: '9EC0/02', title: 'Paper 2: The national and global economy', themes: [2, 4], weighting: '35%', minutes: 120, marks: 100 },
  paper3: { code: '9EC0/03', title: 'Paper 3: Microeconomics and macroeconomics', themes: [1, 2, 3, 4], weighting: '30%', minutes: 120, marks: 100 },
};

export const DIFFICULTY_INFO: Record<Difficulty, { label: string; guidance: string }> = {
  foundation: { label: 'Foundation', guidance: 'Accessible contexts, clear data, emphasis on core definitions and single-step reasoning. Still A level command words.' },
  standard: { label: 'Standard A level', guidance: 'Typical Edexcel 9EC0 demand: unfamiliar but approachable contexts, multi-step analysis, balanced evaluation.' },
  challenging: { label: 'Challenging', guidance: 'Less familiar contexts, data requiring careful interpretation, questions that reward precise chains of reasoning and prioritised judgements.' },
  advanced: { label: 'Advanced exam practice', guidance: 'Top-grade stretch: synoptic links across themes, subtle data traps, questions where the strongest answers challenge assumptions of the model.' },
};

/** Level-of-response bands used by Edexcel style levelled mark schemes (KAA + evaluation). */
export function levelBands(marks: number): { kaa: { level: number; range: [number, number] }[]; evaluation: { level: number; range: [number, number] }[] } | null {
  const table: Record<number, { kaa: [number, number][]; ev: [number, number][] }> = {
    8: { kaa: [[1, 2], [3, 4], [5, 6]], ev: [[1, 1], [2, 2]] },
    10: { kaa: [[1, 2], [3, 4], [5, 6]], ev: [[1, 2], [3, 4]] },
    12: { kaa: [[1, 2], [3, 5], [6, 8]], ev: [[1, 2], [3, 4]] },
    15: { kaa: [[1, 3], [4, 6], [7, 9]], ev: [[1, 3], [4, 6]] },
    20: { kaa: [[1, 4], [5, 8], [9, 12]], ev: [[1, 4], [5, 8]] },
    25: { kaa: [[1, 4], [5, 10], [11, 16]], ev: [[1, 3], [4, 6], [7, 9]] },
  };
  const t = table[marks];
  if (!t) return null;
  return { kaa: t.kaa.map((range, i) => ({ level: i + 1, range })), evaluation: t.ev.map((range, i) => ({ level: i + 1, range })) };
}

export type Slot = {
  /** Display number, e.g. "1(a)", "6(c)", "7" */
  number: string;
  questionGroup: string; // e.g. "1", "6"
  section: 'A' | 'B' | 'C';
  marks: number;
  type: QuestionType;
  commandWord: CommandWord;
  /** Students answer exactly one slot from each choice group. */
  choiceGroup?: string;
  usesExtracts: boolean;
};

export type SectionPlan = { id: 'A' | 'B' | 'C'; title: string; instructions: string; marks: number; slots: Slot[] };

const sectionA = (): SectionPlan => {
  // Five short questions totalling 25 marks. Each mixes an objective item with short open responses.
  const patterns: { type: QuestionType; cw: CommandWord; marks: number }[][] = [
    [{ type: 'multiple-choice', cw: 'Choose', marks: 1 }, { type: 'explain', cw: 'Explain', marks: 4 }],
    [{ type: 'definition', cw: 'Define', marks: 2 }, { type: 'calculation', cw: 'Calculate', marks: 3 }],
    [{ type: 'multiple-choice', cw: 'Choose', marks: 1 }, { type: 'explain', cw: 'Explain', marks: 4 }],
    [{ type: 'calculation', cw: 'Calculate', marks: 2 }, { type: 'explain', cw: 'Explain', marks: 3 }],
    [{ type: 'definition', cw: 'Define', marks: 2 }, { type: 'explain', cw: 'Explain', marks: 3 }],
  ];
  const slots: Slot[] = [];
  patterns.forEach((parts, qi) => {
    parts.forEach((p, pi) => {
      slots.push({ number: `${qi + 1}(${String.fromCharCode(97 + pi)})`, questionGroup: String(qi + 1), section: 'A', marks: p.marks, type: p.type, commandWord: p.cw, usesExtracts: false });
    });
  });
  return { id: 'A', title: 'Section A', instructions: 'Answer ALL questions. Write your answers in the spaces provided. For multiple-choice items select one answer.', marks: 25, slots };
};

const dataResponse = (group: string, section: 'A' | 'B', parts: { marks: number; type: QuestionType; cw: CommandWord }[]): Slot[] =>
  parts.map((p, i) => ({ number: `${group}(${String.fromCharCode(97 + i)})`, questionGroup: group, section, marks: p.marks, type: p.type, commandWord: p.cw, usesExtracts: true }));

export function paperPlan(kind: 'paper1' | 'paper2' | 'paper3'): SectionPlan[] {
  if (kind === 'paper3') {
    const sec = (id: 'A' | 'B', group: string): SectionPlan => {
      const parts = dataResponse(group, id, [
        { marks: 5, type: 'explain', cw: 'Explain' },
        { marks: 8, type: 'examine', cw: 'Examine' },
        { marks: 12, type: 'discuss', cw: 'Discuss' },
      ]);
      const n = parts.length;
      const choice: Slot[] = ['Evaluate', 'To what extent'].map((cw, i) => ({
        number: `${group}(${String.fromCharCode(97 + n + i)})`, questionGroup: group, section: id, marks: 25, type: 'extended-essay' as const,
        commandWord: cw as CommandWord, choiceGroup: `${id}-essay`, usesExtracts: true,
      }));
      return { id, title: `Section ${id}`, instructions: `Read the extracts carefully. Answer ALL parts of question ${group} up to (${String.fromCharCode(96 + n)}), then EITHER (${String.fromCharCode(97 + n)}) OR (${String.fromCharCode(98 + n)}).`, marks: 50, slots: [...parts, ...choice] };
    };
    return [sec('A', '1'), sec('B', '2')];
  }
  const b: SectionPlan = {
    id: 'B', title: 'Section B', marks: 50,
    instructions: 'Read the extracts carefully and answer ALL parts of question 6.',
    slots: dataResponse('6', 'B', [
      { marks: 5, type: 'explain', cw: 'Explain' },
      { marks: 8, type: 'examine', cw: 'Examine' },
      { marks: 10, type: 'assess', cw: 'Assess' },
      { marks: 12, type: 'discuss', cw: 'Discuss' },
      { marks: 15, type: 'evaluate', cw: 'Evaluate' },
    ]),
  };
  const c: SectionPlan = {
    id: 'C', title: 'Section C', marks: 25,
    instructions: 'Answer ONE question from this section: EITHER question 7 OR question 8.',
    slots: [
      { number: '7', questionGroup: '7', section: 'C', marks: 25, type: 'extended-essay', commandWord: 'Evaluate', choiceGroup: 'C-essay', usesExtracts: false },
      { number: '8', questionGroup: '8', section: 'C', marks: 25, type: 'extended-essay', commandWord: 'To what extent', choiceGroup: 'C-essay', usesExtracts: false },
    ],
  };
  return [sectionA(), b, c];
}

/** Marks a candidate can actually score (choice questions count once per group). */
export function attainableMarks(slots: { marks: number; choiceGroup?: string | null }[]): number {
  const seen = new Set<string>();
  let total = 0;
  for (const s of slots) {
    if (s.choiceGroup) {
      if (seen.has(s.choiceGroup)) continue;
      seen.add(s.choiceGroup);
    }
    total += s.marks;
  }
  return total;
}

export const TYPE_DEFAULTS: Record<QuestionType, { cw: CommandWord; marks: number; label: string }> = {
  'multiple-choice': { cw: 'Choose', marks: 1, label: 'Multiple choice' },
  definition: { cw: 'Define', marks: 2, label: 'Definition' },
  calculation: { cw: 'Calculate', marks: 3, label: 'Calculation' },
  explain: { cw: 'Explain', marks: 5, label: 'Explain' },
  examine: { cw: 'Examine', marks: 8, label: 'Examine' },
  assess: { cw: 'Assess', marks: 10, label: 'Assess' },
  discuss: { cw: 'Discuss', marks: 12, label: 'Discuss' },
  evaluate: { cw: 'Evaluate', marks: 15, label: 'Evaluate' },
  'data-response': { cw: 'Examine', marks: 8, label: 'Data response' },
  'extended-essay': { cw: 'Evaluate', marks: 25, label: 'Extended essay' },
};

/**
 * Custom topic exam: build slots from requested question types until the requested total is reached.
 * Data-response slots share one set of extracts.
 */
/** Realistic 9EC0 tariffs per question type. */
export const TARIFFS: Record<QuestionType, number[]> = {
  'multiple-choice': [1], definition: [2, 3], calculation: [2, 3, 4], explain: [3, 4, 5], examine: [8], assess: [10, 12],
  discuss: [12, 15], evaluate: [12, 15, 25], 'data-response': [8, 10, 12], 'extended-essay': [25],
};
const LEVELLED: QuestionType[] = ['examine', 'assess', 'discuss', 'evaluate', 'data-response', 'extended-essay'];

export function customPlan(opts: { types: QuestionType[]; totalMarks: number; questionCount: number }): SectionPlan[] {
  const types = opts.types.length ? opts.types : (['multiple-choice', 'explain', 'examine', 'evaluate'] as QuestionType[]);
  const slots: Slot[] = [];
  let remaining = Math.max(5, Math.min(100, opts.totalMarks));
  const count = Math.max(1, Math.min(20, opts.questionCount));
  for (let i = 0; i < count && remaining > 0; i++) {
    const t = types[i % types.length];
    let m = TYPE_DEFAULTS[t].marks;
    if (i === count - 1 && remaining > m && LEVELLED.includes(t)) {
      // Leftover marks go into a final levelled question, using a real 9EC0 tariff.
      m = Math.max(m, ...TARIFFS[t].filter((x) => x <= remaining));
    }
    if (m > remaining) {
      const fit = TARIFFS[t].filter((x) => x <= remaining).sort((a, b) => b - a)[0];
      if (!fit) continue;
      m = fit;
    }
    remaining -= m;
    const type: QuestionType = t;
    const cw = m >= 25 ? 'Evaluate' : m >= 15 && !['evaluate', 'discuss', 'extended-essay'].includes(type) ? 'Evaluate' : TYPE_DEFAULTS[type].cw;
    const n = String(slots.length + 1);
    slots.push({ number: n, questionGroup: n, section: 'A', marks: m, type, commandWord: cw, usesExtracts: type === 'data-response' });
  }
  return [{ id: 'A', title: 'Questions', instructions: 'Answer ALL questions.', marks: slots.reduce((a, s) => a + s.marks, 0), slots }];
}
