export type SpecSubtopic = { code: string; slug: string; title: string };
export type SpecSection = { code: string; title: string; subtopics: SpecSubtopic[] };
export type SpecTheme = { id: 1 | 2 | 3 | 4; code: string; title: string; papers: number[]; sections: SpecSection[] };

/** Three explanation depths shown on every topic page. */
export type Leveled = { simple: string; standard: string; advanced: string };

export type Definition = { term: string; definition: string };
export type Equation = { name: string; formula: string; notes?: string };
export type Flashcard = { id: string; front: string; back: string };
export type ExamQuestion = {
  id: string;
  question: string;
  marks: number;
  commandWord: string;
  modelAnswer: string;
  markScheme: string[];
  examinerTip?: string;
};

/** Full revision content for one specification subtopic (e.g. 1.2.3). */
export type TopicContent = {
  code: string;
  /** Paraphrased learning outcomes mapped to the specification sub-points (a), (b)... */
  specOutcomes: { ref: string; text: string }[];
  summary: string;
  knowledge: {
    notes: Leveled;
    definitions: Definition[];
    theories: { name: string; explanation: string }[];
    equations: Equation[];
    assumptions: string[];
  };
  understanding: {
    explanation: Leveled;
    steps: string[];
    examples: { title: string; body: string; kind: 'real-world' | 'illustrative' }[];
    diagrams: string[]; // diagram ids from the diagram library
  };
  analysis: {
    chains: { title: string; steps: string[] }[];
    shortVsLongRun: string;
    microMacroLinks: string[];
  };
  evaluation: {
    points: { title: string; body: string }[];
    stakeholders: { group: string; impact: string }[];
    limitations: string[];
    advanced: string;
  };
  exam: {
    questions: ExamQuestion[];
    examinerAdvice: string[];
    commonMistakes: string[];
  };
  flashcards: Flashcard[];
};
