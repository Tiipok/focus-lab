import { GameEngine } from '../GameEngine';

export abstract class BaseMode {
  abstract id: string;
  abstract name: string;
  abstract description: string;

  onTrialStart(_engine: GameEngine): void {}
  onCueStart(_engine: GameEngine): void {}
  onCueUpdate(_engine: GameEngine, _dt: number): void {}
  onTrackingStart(_engine: GameEngine): void {}
  onTrackingUpdate(_engine: GameEngine, _dt: number): void {}
  onResponseStart(_engine: GameEngine): void {}
  onResponseUpdate(_engine: GameEngine, _dt: number): void {}
  onFeedbackStart(_engine: GameEngine, _accuracy: number): void {}
}
