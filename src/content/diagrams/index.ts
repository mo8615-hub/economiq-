import { DIAGRAM_IDS, type DiagramId } from '../diagram-ids';
import { coreDiagrams } from './core';
import { libraryDiagrams } from './library';
import type { DiagramSpec } from './types';

const all = [...coreDiagrams, ...libraryDiagrams];
export const DIAGRAMS: DiagramSpec[] = DIAGRAM_IDS.map((id) => all.find((d) => d.id === id)).filter((d): d is DiagramSpec => !!d);
export const getDiagram = (id: string) => DIAGRAMS.find((d) => d.id === id) ?? null;
export const diagramsForTopic = (code: string) => DIAGRAMS.filter((d) => d.topics.includes(code));
export type { DiagramId };
