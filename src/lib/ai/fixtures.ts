import 'server-only';
import type { Slot } from '@/lib/exams/structure';
import type { GeneratedSection, MarkResult, OcrResult } from './schemas';

/**
 * TEST-ONLY deterministic outputs, used when AI_FIXTURES=1 and E2E_TEST=1 so the end-to-end tests can run
 * without an API key. The UI shows a "TEST MODE" banner whenever these are active. Never enabled in production.
 */
export function fixtureSection(slots: Slot[], allowedTopics: string[]): GeneratedSection {
  const usesExtracts = slots.some((s) => s.usesExtracts);
  const topic = allowedTopics[0] ?? '1.1.1';
  return {
    contextTitle: usesExtracts ? 'TEST FIXTURE: The market for electric bicycles in Northfield' : '',
    extracts: usesExtracts
      ? [
          {
            id: 'A',
            title: 'Figure 1: E-bike sales and prices in Northfield',
            body: 'TEST FIXTURE. Northfield is a fictional city. Sales of e-bikes rose strongly after the council introduced a purchase subsidy.',
            table: { caption: 'E-bike market, Northfield', columns: ['Year', 'Average price (£)', 'Units sold (000s)'], rows: [['2024', '1,500', '20'], ['2025', '1,200', '26']], note: 'Fictional data.' },
          },
          { id: 'B', title: 'Extract B: A subsidy debate', body: 'TEST FIXTURE. Critics argue that the subsidy mainly benefits higher-income households who would have bought an e-bike anyway.', table: null },
        ]
      : [],
    questions: slots.map((s) => {
      const isMcq = s.type === 'multiple-choice';
      const isCalc = s.type === 'calculation';
      const ao =
        s.marks >= 8
          ? { ao1: Math.ceil(s.marks * 0.2), ao2: Math.ceil(s.marks * 0.2), ao3: Math.floor(s.marks * 0.3), ao4: 0 }
          : { ao1: Math.ceil(s.marks / 2), ao2: Math.floor(s.marks / 2), ao3: 0, ao4: 0 };
      ao.ao4 = s.marks - ao.ao1 - ao.ao2 - ao.ao3;
      return {
        number: s.number,
        stem: isMcq
          ? 'TEST FIXTURE: Which of the following would cause a rightward shift of the demand curve for e-bikes?'
          : isCalc
            ? 'TEST FIXTURE: Using Extract A, calculate the percentage change in units sold between 2024 and 2025.'
            : `TEST FIXTURE: ${s.commandWord} the likely effects of the e-bike subsidy on the market${s.usesExtracts ? ', with reference to Extract B' : ''}.`,
        topicCodes: [topic],
        options: isMcq
          ? [
              { key: 'A', text: 'A fall in the price of e-bikes' },
              { key: 'B', text: 'A rise in the price of public transport fares' },
              { key: 'C', text: 'An increase in the cost of batteries' },
              { key: 'D', text: 'A tax on e-bike producers' },
            ]
          : [],
        correctOption: isMcq ? 'B' : null,
        requiresDiagram: s.marks >= 8,
        extractRefs: s.usesExtracts ? ['B'] : [],
        markScheme: {
          answerSummary: 'TEST FIXTURE mark scheme summary.',
          knowledge: ['Definition of a subsidy'],
          application: ['Use of Northfield data'],
          analysis: s.marks >= 8 ? ['Subsidy shifts supply right, lowering price and raising quantity'] : [],
          evaluation: s.marks >= 8 ? ['Depends on price elasticity of demand'] : [],
          acceptableAlternatives: [],
          calculation: isCalc ? { workings: '(26 − 20) ÷ 20 × 100', finalAnswer: '30', units: '%' } : null,
          diagramRequirements: s.marks >= 8 ? ['Supply shifts right, new equilibrium labelled'] : [],
          aoMarks: ao,
          pointMarking: s.marks <= 5 && s.marks > 1 ? Array.from({ length: s.marks }, (_, i) => `1 mark for point ${i + 1}`) : [],
          guidance: 'TEST FIXTURE guidance.',
        },
      };
    }),
  };
}

export function fixtureMark(maxMarks: number, answer: string): MarkResult {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const awarded = words === 0 ? 0 : Math.min(maxMarks, Math.max(1, Math.round(maxMarks * 0.5)));
  const ao1 = Math.min(awarded, Math.ceil(awarded / 2));
  return {
    awarded,
    levelReached: maxMarks >= 8 ? 'TEST FIXTURE level' : null,
    aoAwarded: { ao1, ao2: awarded - ao1, ao3: 0, ao4: 0 },
    assessment: 'TEST FIXTURE assessment. This is not a real mark.',
    strengths: ['TEST FIXTURE strength'],
    lostMarks: awarded < maxMarks ? [{ issue: 'TEST FIXTURE: evaluation not developed', category: 'weak_evaluation', topicCode: null, marksLost: maxMarks - awarded }] : [],
    improvements: ['TEST FIXTURE improvement'],
    improvedAnswer: 'TEST FIXTURE improved answer.',
    examinerInsight: 'TEST FIXTURE insight.',
    calculationCheck: null,
    diagramCheck: null,
    confidence: 'low',
    needsReview: false,
    reviewReason: null,
  };
}

export function fixtureOcr(numbers: string[]): OcrResult {
  return {
    answers: numbers.slice(0, 2).map((n) => ({ number: n, text: `TEST FIXTURE transcription for ${n}. Demand increases because [illegible] incomes rise.`, confidence: 'medium' as const })),
    unassigned: '',
    notes: 'TEST FIXTURE: no real OCR was performed.',
  };
}
