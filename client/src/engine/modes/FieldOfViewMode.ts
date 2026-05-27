import { BaseMode } from './BaseMode';
import { GameEngine } from '../GameEngine';

export class FieldOfViewMode extends BaseMode {
  id = 'fov';
  name = 'Field of View';
  description = 'Objects spread across a wider area. Use peripheral vision to track.';
  cameraX = 0;
  cameraY = 0;
  worldWidth = 0;
  worldHeight = 0;

  onTrialStart(_engine: GameEngine): void {
    this.worldWidth = _engine.width * 1.5;
    this.worldHeight = _engine.height * 1.5;
    this.cameraX = 0;
    this.cameraY = 0;
  }

  onTrackingUpdate(_engine: GameEngine, dt: number): void {
    const targetCenterX = _engine.objects
      .filter((o) => o.isTarget)
      .reduce((s, o) => s + o.x, 0) / _engine.objects.filter((o) => o.isTarget).length;
    const targetCenterY = _engine.objects
      .filter((o) => o.isTarget)
      .reduce((s, o) => s + o.y, 0) / _engine.objects.filter((o) => o.isTarget).length;

    this.cameraX += (targetCenterX - _engine.width / 2 - this.cameraX) * 0.05;
    this.cameraY += (targetCenterY - _engine.height / 2 - this.cameraY) * 0.05;
  }
}
