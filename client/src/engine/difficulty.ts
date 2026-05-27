export interface DifficultyParams {
  totalObjects: number;
  targetCount: number;
  speed: number;
  durationMs: number;
  objectRadius: number;
}

export interface DifficultyLevel {
  label: string;
  params: DifficultyParams;
}

const BASE_DIFFICULTY: DifficultyLevel[] = [
  { label: 'Beginner', params: { totalObjects: 6, targetCount: 2, speed: 1.5, durationMs: 5000, objectRadius: 18 } },
  { label: 'Easy', params: { totalObjects: 8, targetCount: 3, speed: 2, durationMs: 6000, objectRadius: 16 } },
  { label: 'Medium', params: { totalObjects: 10, targetCount: 4, speed: 2.5, durationMs: 7000, objectRadius: 14 } },
  { label: 'Hard', params: { totalObjects: 12, targetCount: 5, speed: 3, durationMs: 8000, objectRadius: 13 } },
  { label: 'Expert', params: { totalObjects: 16, targetCount: 6, speed: 3.5, durationMs: 10000, objectRadius: 12 } },
];

export function getDifficulty(level: number): DifficultyParams {
  const idx = Math.min(level, BASE_DIFFICULTY.length - 1);
  return { ...BASE_DIFFICULTY[idx].params };
}

export function computeNextLevel(
  recentAccuracy: number,
  currentLevel: number
): number {
  if (recentAccuracy >= 0.8) return currentLevel + 1;
  if (recentAccuracy <= 0.3) return Math.max(0, currentLevel - 1);
  return currentLevel;
}
