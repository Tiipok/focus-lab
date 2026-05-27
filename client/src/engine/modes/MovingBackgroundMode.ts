import { BaseMode } from './BaseMode';
import { GameEngine } from '../GameEngine';

export class MovingBackgroundMode extends BaseMode {
  id = 'moving-bg';
  name = 'Moving Background';
  description = 'Track targets over a moving checkerboard pattern that oscillates back and forth.';
  bgOffset = 0;
  startTime = 0;

  onTrialStart(_engine: GameEngine): void {
    this.startTime = performance.now();
    this.bgOffset = 0;
  }

  onTrackingUpdate(_engine: GameEngine, _dt: number): void {
    const elapsed = performance.now() - this.startTime;
    this.bgOffset = Math.sin(elapsed * 0.001) * 120;
  }
}
