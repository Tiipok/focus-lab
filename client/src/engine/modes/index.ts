import { BaseMode } from './BaseMode';
import { ClassicMode } from './ClassicMode';
import { MovingBackgroundMode } from './MovingBackgroundMode';
import { DistractorFlashMode } from './DistractorFlashMode';
import { OcclusionMode } from './OcclusionMode';
import { DualTaskMode } from './DualTaskMode';
import { FieldOfViewMode } from './FieldOfViewMode';

export type { BaseMode };
export { ClassicMode, MovingBackgroundMode, DistractorFlashMode, OcclusionMode, DualTaskMode, FieldOfViewMode };

export const MODES: BaseMode[] = [
  new ClassicMode(),
  new MovingBackgroundMode(),
  new DistractorFlashMode(),
  new OcclusionMode(),
  new DualTaskMode(),
  new FieldOfViewMode(),
];

export function getModeById(id: string): BaseMode | undefined {
  return MODES.find((m) => m.id === id);
}
