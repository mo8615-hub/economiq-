export type Extract = { id: string; title: string; body: string; table: { caption: string; columns: string[]; rows: string[][]; note: string } | null };
export type PaperSection = { id: string; title: string; instructions: string; marks: number; contextTitle: string; extracts: Extract[] };
export type Cover = {
  brand: string; qualification: string; paperCode: string; title: string; difficulty: string; time: string; totalMarks: number;
  instructions: string[]; information: string[]; disclaimer: string; syntheticData: string;
};
/** backupAI: written while the main AI's daily allowance was used up, by a less accurate backup model. */
export type PaperContent = { cover: Cover; sections: PaperSection[]; generatedWith: 'ai' | 'fixture'; backupAI?: boolean };
export type Question = {
  id: string; number: string; questionGroup: string; section: string; sortOrder: number; type: string; commandWord: string; marks: number;
  choiceGroup: string | null; topicCodes: string[];
  content: { stem: string; options?: { key: string; text: string }[]; extractRefs?: string[]; requiresDiagram?: boolean };
};
export type PaperRow = {
  id: string; kind: string; title: string; status: 'generating' | 'ready' | 'failed'; progress: { stage: string; pct: number; detail?: string };
  totalMarks: number; durationMinutes: number; error: string | null; createdAt: string; difficulty?: string; seriesId?: string | null;
  content?: PaperContent | null; validation?: { checks: string[]; sections: { id: string; attempts: number; review: { summary: string; minorIssues: number } | null }[] } | null;
};
export type AttemptRow = {
  id: string; paperId: string; status: 'in_progress' | 'submitted' | 'marking' | 'marked' | 'failed'; timed: boolean; timeLimitMinutes: number | null;
  choices: Record<string, string>; startedAt: string; submittedAt: string | null; score: number | null; maxScore: number | null;
};
export type AnswerRow = { questionId: string; text: string; selectedOption: string | null; source: 'typed' | 'handwriting' | 'pdf'; updatedAt: string };
export type AiStatus = { configured: boolean; testMode: boolean; freePlan: { maxQuestions: number; maxMarks: number } | null; usage: Record<'paper' | 'marking' | 'tutor' | 'ocr', { used: number; limit: number }> };

export const KIND_LABEL: Record<string, string> = { paper1: 'Paper 1', paper2: 'Paper 2', paper3: 'Paper 3', custom: 'Custom' };
