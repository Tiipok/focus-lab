import { BaseMode } from './BaseMode';
import { GameEngine } from '../GameEngine';
import { rand, randInt } from '../../utils/random';

export interface Occluder {
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: number;
  life: number;
}

export class OcclusionMode extends BaseMode {
  id = 'occlusion';
  name = 'Occlusion';
  description = 'Objects periodically disappear behind occluding rectangles.';
  occluders: Occluder[] = [];
  spawnTimer = 0;
  maxOccluders = 5;
  minOccDuration = 2000;
  maxOccDuration = 5000;

  onTrialStart(_engine: GameEngine): void {
    this.occluders = [];
    this.spawnTimer = 0;
  }

  onTrackingUpdate(_engine: GameEngine, dt: number): void {
    this.spawnTimer += dt;
    if (this.spawnTimer > 2000 && this.occluders.length < this.maxOccluders) {
      this.spawnTimer = 0;
      const w = rand(120, 250);
      const h = rand(80, 180);
      const occ: Occluder = {
        x: rand(20, _engine.width - w - 20),
        y: rand(20, _engine.height - h - 20),
        w,
        h,
        alpha: 0.85,
        life: rand(this.minOccDuration, this.maxOccDuration),
      };
      this.occluders.push(occ);
    }

    for (let i = this.occluders.length - 1; i >= 0; i--) {
      this.occluders[i].life -= dt;
      if (this.occluders[i].life <= 0) {
        this.occluders.splice(i, 1);
      }
    }
  }

  onResponseStart(_engine: GameEngine): void {
    this.occluders = [];
  }
}
