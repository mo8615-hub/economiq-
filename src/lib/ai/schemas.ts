import { z } from 'zod';

/* ───────── Exam generation ───────── */

export const ExtractSchema = z.object({
  id: z.string().describe('Extract label, e.g. "A", "B", "C"'),
  title: z.string(),
  body: z.string().describe('Prose of the extract. Plain text; paragraphs separated by blank lines.'),
  table: z
    .object({
      caption: z.string(),
      columns: z.array(z.string()),
      rows: z.array(z.array(z.string())),
      note: z.string().describe('Units / notes for the table'),
    })
    .nullable(),
});

export const MarkSchemeSchema = z.object({
  answerSummary: z.string().describe('One-paragraph summary of what a full-mark answer contains'),
  knowledge: z.array(z.string()).describe('AO1 creditworthy knowledge points'),
  application: z.array(z.string()).describe('AO2 application points: use of context / data'),
  analysis: z.array(z.string()).describe('AO3 analytical chains that would be credited'),
  evaluation: z.array(z.string()).describe('AO4 evaluation points. Empty for questions without evaluation'),
  acceptableAlternatives: z.array(z.string()),
  calculation: z
    .object({ workings: z.string(), finalAnswer: z.string(), units: z.string() })
    .nullable()
    .describe('Required for calculation questions, otherwise null'),
  diagramRequirements: z.array(z.string()).describe('What an accurate diagram must show; empty if no diagram is expected'),
  aoMarks: z.object({ ao1: z.number().int(), ao2: z.number().int(), ao3: z.number().int(), ao4: z.number().int() }).describe('Allocation of the marks to AOs; must sum to the question marks'),
  pointMarking: z.array(z.string()).describe('For point-marked questions (≤5 marks): how each mark is earned, e.g. "1 mark for a correct definition". Empty for levelled questions.'),
  guidance: z.string().describe('Notes for markers, common errors, what not to credit'),
});

export const GeneratedQuestionSchema = z.object({
  number: z.string().describe('Must exactly match the blueprint number, e.g. "6(b)"'),
  stem: z.string().describe('The full question wording as printed on the paper, including any "With reference to Extract B..." phrasing'),
  topicCodes: z.array(z.string()).describe('Specification codes assessed, from the allowed list'),
  options: z.array(z.object({ key: z.string(), text: z.string() })).describe('Exactly four options A–D for multiple-choice; empty otherwise'),
  correctOption: z.string().nullable().describe('A, B, C or D for multiple-choice; null otherwise'),
  requiresDiagram: z.boolean(),
  extractRefs: z.array(z.string()).describe('Extract ids the question relies on'),
  markScheme: MarkSchemeSchema,
});

export const GeneratedSectionSchema = z.object({
  contextTitle: z.string().describe('Title for the data-response context; empty string if none'),
  extracts: z.array(ExtractSchema).describe('Data extracts for data-response sections; empty for sections without extracts'),
  questions: z.array(GeneratedQuestionSchema),
});
export type GeneratedSection = z.infer<typeof GeneratedSectionSchema>;
export type GeneratedQuestion = z.infer<typeof GeneratedQuestionSchema>;

export const ReviewSchema = z.object({
  approved: z.boolean(),
  issues: z.array(
    z.object({
      number: z.string().describe('Question number or "extracts"'),
      severity: z.enum(['critical', 'minor']),
      check: z.enum(['specification', 'mathematics', 'data-consistency', 'mark-scheme', 'command-word', 'clarity', 'originality']),
      problem: z.string(),
      fix: z.string(),
    }),
  ),
  summary: z.string(),
});
export type Review = z.infer<typeof ReviewSchema>;

/* ───────── Marking ───────── */

export const MISTAKE_CATEGORIES = [
  'missing_knowledge', 'incorrect_definition', 'weak_application', 'underdeveloped_analysis', 'weak_evaluation',
  'calculation_error', 'diagram_error', 'exam_technique', 'command_word',
] as const;

export const MarkResultSchema = z.object({
  awarded: z.number().int(),
  levelReached: z.string().nullable().describe('e.g. "KAA Level 2 (4/6), Evaluation Level 1 (2/4)" for levelled questions; null for point-marked'),
  aoAwarded: z.object({ ao1: z.number().int(), ao2: z.number().int(), ao3: z.number().int(), ao4: z.number().int() }),
  assessment: z.string().describe('Overall quality of the answer, 2–4 sentences, evidence-based'),
  strengths: z.array(z.string()).describe('Specific things done well, quoting or paraphrasing the answer'),
  lostMarks: z.array(z.object({ issue: z.string(), category: z.enum(MISTAKE_CATEGORIES), topicCode: z.string().nullable(), marksLost: z.number().int() })),
  improvements: z.array(z.string()).describe('Specific, actionable advice'),
  improvedAnswer: z.string().describe('A stronger model answer to this exact question, at the standard needed for full or near-full marks'),
  examinerInsight: z.string().describe('What separates a weaker answer from a higher-level response on this question'),
  calculationCheck: z.object({ studentAnswer: z.string(), correctAnswer: z.string(), methodCorrect: z.boolean(), unitsCorrect: z.boolean(), comment: z.string() }).nullable(),
  diagramCheck: z.string().nullable().describe('Assessment of labels, axes, curves, shifts and interpretation if a diagram was expected or described; null otherwise'),
  confidence: z.enum(['high', 'medium', 'low']),
  needsReview: z.boolean().describe('True if the answer is ambiguous, illegible, partly off-topic or the mark is borderline'),
  reviewReason: z.string().nullable(),
});
export type MarkResult = z.infer<typeof MarkResultSchema>;

/* ───────── OCR ───────── */

export const OcrSchema = z.object({
  answers: z.array(
    z.object({
      number: z.string().describe('Question number the text answers, matching the paper (e.g. "6(c)")'),
      text: z.string().describe('Faithful transcription. Mark unreadable words as [illegible]. Describe any diagram as [Diagram: axes..., curves..., shifts..., labels...]'),
      confidence: z.enum(['high', 'medium', 'low']),
    }),
  ),
  unassigned: z.string().describe('Any text that could not be matched to a question number'),
  notes: z.string().describe('Problems with image quality, missing pages etc.'),
});
export type OcrResult = z.infer<typeof OcrSchema>;
