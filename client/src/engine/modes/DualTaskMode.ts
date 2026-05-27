import { BaseMode } from './BaseMode';
import { GameEngine } from '../GameEngine';
import { rand } from '../../utils/random';

export class DualTaskMode extends BaseMode {
  id = 'dual-task';
  name = 'Dual Task';
  description = 'Track targets AND press SPACE when the screen border flashes.';
  borderFlash = false;
  borderFlashTimer = 0;
  nextFlashTime = 4000;
  flashDuration = 1500;
  missedFlash = false;
  borderAlpha = 0;
  respondedToFlash = false;

  onTrialStart(_engine: GameEngine): void {
    this.borderFlash = false;
    this.borderFlashTimer = 0;
    this.nextFlashTime = rand(2000, 6000);
    this.missedFlash = false;
    this.borderAlpha = 0;
    this.respondedToFlash = false;
  }

  onTrackingUpdate(_engine: GameEngine, dt: number): void {
    this.borderFlashTimer += dt;
    if (!this.borderFlash && this.borderFlashTimer >= this.nextFlashTime) {
      this.borderFlash = true;
      this.borderFlashTimer = 0;
      this.respondedToFlash = false;
    }
    if (this.borderFlash) {
      this.borderAlpha = 0.5 + Math.sin(this.borderFlashTimer * 0.01) * 0.3;
      if (this.borderFlashTimer >= this.flashDuration) {
        this.borderFlash = false;
        this.borderFlashTimer = 0;
        this.nextFlashTime = rand(4000, 8000);
        if (!this.respondedToFlash) {
          this.missedFlash = true;
        }
      }
    }
  }

  onResponseStart(_engine: GameEngine): void {
    this.borderFlash = false;
    this.borderAlpha = 0;
  }

  respondToFlash(): boolean {
    if (this.borderFlash && !this.respondedToFlash) {
      this.respondedToFlash = true;
      this.borderFlash = false;
      this.borderAlpha = 0;
      return true;
    }
    return false;
  }
}
