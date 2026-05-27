export interface User {
  id: number;
  username: string;
  created_at: string;
}

export interface Session {
  id: number;
  user_id: number;
  mode: string;
  params: string;
  score: number;
  accuracy: number;
  duration_sec: number;
  trial_count: number;
  created_at: string;
}

export interface Trial {
  id: number;
  session_id: number;
  trial_number: number;
  num_targets: number;
  num_distractors: number;
  speed: number;
  targets_correct: number;
  targets_total: number;
  reaction_time_ms: number;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  score: number;
  accuracy: number;
  mode: string;
  created_at: string;
}

export interface CreateSessionRequest {
  username: string;
  mode: string;
  params: string;
  score: number;
  accuracy: number;
  duration_sec: number;
  trial_count: number;
}

export interface CreateTrialRequest {
  session_id: number;
  trial_number: number;
  num_targets: number;
  num_distractors: number;
  speed: number;
  targets_correct: number;
  targets_total: number;
  reaction_time_ms: number;
}
