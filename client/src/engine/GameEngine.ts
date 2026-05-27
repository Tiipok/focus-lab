import { MovingObject, createObjects, updatePositions } from './physics';
import { DifficultyParams, getDifficulty, computeNextLevel } from './difficulty';
import { BaseMode } from './modes/BaseMode';

export type GamePhase = 'idle' | 'cue' | 'tracking' | 'response' | 'feedback' | 'done';

export interface GameResult {
  sessionScore: number;
  totalTrials: number;
  correctTrials: number;
  totalTargets: number;
  correctTargets: number;
  averageReactionMs: number;
  durationSec: number;
  finalLevel: number;
}

export interface TrialResult {
  targetsCorrect: number;
  targetsTotal: number;
  reactionTimeMs: number;
  trialNumber: number;
  params: DifficultyParams;
}

export class GameEngine {
  objects: MovingObject[] = [];
  phase: GamePhase = 'idle';
  phaseTimer = 0;
  cueDuration = 2000;
  trackingDuration = 7000;
  feedbackDuration = 1500;

  currentLevel = 0;
  currentTrial = 0;
  totalTrials = 10;

  params: DifficultyParams;
  trialResults: TrialResult[] = [];

  width = 600;
  height = 400;
  margin = 50;

  mode: BaseMode | null = null;

  private responseStartTime = 0;
  private selectedIds: Set<number> = new Set();
  private recentAccuracies: number[] = [];
  private flashTimer = 0;

  constructor() {
    this.params = getDifficulty(0);
  }

  init(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.currentLevel = 0;
    this.currentTrial = 0;
    this.trialResults = [];
    this.recentAccuracies = [];
    this.selectedIds = new Set();
    this.flashTimer = 0;
    this.params = getDifficulty(0);
  }

  setMode(mode: BaseMode): void {
    this.mode = mode;
  }

  startTrial(): void {
    if (!this.mode) return;
    this.phase = 'cue';
    this.phaseTimer = 0;
    this.params = getDifficulty(this.currentLevel);
    this.mode.onTrialStart(this);
    this.objects = createObjects(
      this.params.totalObjects,
      this.params.targetCount,
      { speed: this.params.speed, width: this.width, height: this.height, margin: this.margin },
      this.params.objectRadius
    );
    for (const obj of this.objects) {
      obj.color = obj.isTarget ? '#ff6b6b' : '#636e72';
    }
    this.selectedIds = new Set();
    this.flashTimer = 0;
    if (this.mode.onCueStart) {
      this.mode.onCueStart(this);
    }
  }

  update(dt: number): void {
    if (this.phase === 'idle' || this.phase === 'done') return;
    this.phaseTimer += dt;

    if (this.phase === 'cue') {
      this.flashTimer += dt;
      this.mode?.onCueUpdate?.(this, dt);
      if (this.phaseTimer >= this.cueDuration) {
        this.phase = 'tracking';
        this.phaseTimer = 0;
        this.cueDuration = Math.max(1500, this.params.durationMs * 0.3);
        this.trackingDuration = this.params.durationMs;
        for (const obj of this.objects) {
          obj.color = '#636e72';
        }
        this.mode?.onTrackingStart?.(this);
      }
    }

    if (this.phase === 'tracking') {
      this.mode?.onTrackingUpdate?.(this, dt);
      updatePositions(this.objects, this.width, this.height, this.margin);
      if (this.phaseTimer >= this.trackingDuration) {
        this.phase = 'response';
        this.phaseTimer = 0;
        this.responseStartTime = performance.now();
        this.mode?.onResponseStart?.(this);
      }
    }

    if (this.phase === 'response') {
      this.mode?.onResponseUpdate?.(this, dt);
    }

    if (this.phase === 'feedback') {
      if (this.phaseTimer >= this.feedbackDuration) {
        this.currentTrial++;
        if (this.currentTrial >= this.totalTrials) {
          this.phase = 'done';
        } else {
          this.startTrial();
        }
      }
    }
  }

  selectObject(id: number): void {
    if (this.phase !== 'response') return;
    if (this.selectedIds.has(id)) {
      this.selectedIds.delete(id);
    } else {
      this.selectedIds.add(id);
    }
  }

  confirmSelection(): TrialResult | null {
    if (this.phase !== 'response') return null;
    let correct = 0;
    for (const id of this.selectedIds) {
      const obj = this.objects.find((o) => o.id === id);
      if (obj?.isTarget) correct++;
    }
    const total = this.params.targetCount;
    const reactionMs = Math.round(performance.now() - this.responseStartTime);
    const accuracy = total > 0 ? correct / total : 0;

    const result: TrialResult = {
      targetsCorrect: correct,
      targetsTotal: total,
      reactionTimeMs: reactionMs,
      trialNumber: this.currentTrial,
      params: { ...this.params },
    };
    this.trialResults.push(result);
    this.recentAccuracies.push(accuracy);
    if (this.recentAccuracies.length > 5) this.recentAccuracies.shift();
    const avgAcc = this.recentAccuracies.reduce((a, b) => a + b, 0) / this.recentAccuracies.length;
    this.currentLevel = computeNextLevel(avgAcc, this.currentLevel);

    this.phase = 'feedback';
    this.phaseTimer = 0;
    this.mode?.onFeedbackStart?.(this, accuracy);
    return result;
  }

  getSelectedIds(): Set<number> {
    return this.selectedIds;
  }

  getFinalResults(): GameResult {
    const totalTargets = this.trialResults.reduce((s, r) => s + r.targetsTotal, 0);
    const correctTargets = this.trialResults.reduce((s, r) => s + r.targetsCorrect, 0);
    const correctTrials = this.trialResults.filter((r) => r.targetsCorrect === r.targetsTotal).length;
    const totalReaction = this.trialResults.reduce((s, r) => s + r.reactionTimeMs, 0);
    const durationSec = Math.round(this.currentTrial * (this.cueDuration + this.trackingDuration + this.feedbackDuration) / 1000);

    const score = Math.round(correctTargets * 100 + correctTrials * 50 - totalReaction * 0.1);

    return {
      sessionScore: Math.max(0, score),
      totalTrials: this.currentTrial,
      correctTrials,
      totalTargets,
      correctTargets,
      averageReactionMs: this.trialResults.length > 0 ? totalReaction / this.trialResults.length : 0,
      durationSec,
      finalLevel: this.currentLevel,
    };
  }
}
