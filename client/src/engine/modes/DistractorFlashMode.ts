import { BaseMode } from './BaseMode';
import { GameEngine } from '../GameEngine';
import { randInt } from '../../utils/random';

export class DistractorFlashMode extends BaseMode {
  id = 'distractor-flash';
  name = 'Distractor Flash';
  description = 'Distractors flash different colors to distract you from tracking targets.';
  flashTimer = 0;
  flashInterval = 1200;
  flashDuration = 200;
  flashingIndices: number[] = [];
  flashActive = false;

  onTrialStart(_engine: GameEngine): void {
    this.flashTimer = 0;
    this.flashActive = false;
    this.flashingIndices = [];
  }

  onTrackingUpdate(_engine: GameEngine, dt: number): void {
    this.flashTimer += dt;
    if (!this.flashActive && this.flashTimer >= this.flashInterval) {
      this.flashTimer = 0;
      this.flashActive = true;
      const distractors = _engine.objects
        .map((o, i) => ({ o, i }))
        .filter(({ o }) => !o.isTarget);
      if (distractors.length > 0) {
        const count = Math.min(3, distractors.length);
        const chosen: number[] = [];
        const shuffled = [...distractors].sort(() => Math.random() - 0.5);
        for (let i = 0; i < count; i++) {
          chosen.push(shuffled[i].i);
          _engine.objects[shuffled[i].i].color = '#ffd93d';
        }
        this.flashingIndices = chosen;
      }
    }
    if (this.flashActive && this.flashTimer >= this.flashDuration) {
      this.flashActive = false;
      this.flashTimer = 0;
      for (const idx of this.flashingIndices) {
        _engine.objects[idx].color = '#636e72';
      }
      this.flashingIndices = [];
    }
  }
}
