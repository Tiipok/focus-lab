import { BaseMode } from './BaseMode';

export class ClassicMode extends BaseMode {
  id = 'classic';
  name = 'Classic MOT';
  description = 'Track the red targets as they move among gray distractors.';
}
