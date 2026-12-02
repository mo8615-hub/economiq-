import type { DiagramId } from '../diagram-ids';

/**
 * Diagrams are declared as data in a 0–100 coordinate space (origin bottom-left) and drawn by one shared
 * renderer, so axis conventions, colours and labelling stay consistent across the whole library.
 */
export type Pt = [number, number];
export type Tone = 'demand' | 'supply' | 'cost' | 'revenue' | 'neutral' | 'highlight' | 'gain' | 'loss' | 'muted';

export type DiagramElement =
  | { key: string; kind: 'curve'; points: Pt[]; label?: string; labelAt?: 'start' | 'end'; tone?: Tone; dashed?: boolean; smooth?: boolean }
  | { key: string; kind: 'area'; points: Pt[]; label?: string; labelPos?: Pt; tone?: Tone }
  | { key: string; kind: 'point'; at: Pt; label?: string; tone?: Tone }
  /** Dashed guide lines from a point to both axes, with optional axis tick labels (e.g. P1, Q1). */
  | { key: string; kind: 'guide'; at: Pt; xTick?: string; yTick?: string; tone?: Tone }
  | { key: string; kind: 'arrow'; from: Pt; to: Pt; label?: string; tone?: Tone }
  | { key: string; kind: 'text'; at: Pt; text: string; tone?: Tone; anchor?: 'start' | 'middle' | 'end' };

export type DiagramStep = {
  title: string;
  text: string;
  /** Element keys visible at this step (cumulative visibility is NOT automatic — list everything to show). */
  show: string[];
  highlight?: string[];
};

export type DiagramQuiz = { q: string; options: string[]; answer: number; explain: string };

export type DiagramSpec = {
  id: DiagramId;
  title: string;
  topics: string[]; // spec codes
  summary: string;
  xLabel: string;
  yLabel: string;
  elements: DiagramElement[];
  steps: DiagramStep[];
  quiz: DiagramQuiz[];
  /** Short explanations students can select ("Why does the curve shift?"). */
  explanations?: { title: string; text: string }[];
};
