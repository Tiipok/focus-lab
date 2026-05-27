const BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('focuslab_token');
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE}${path}`, {
    headers,
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  register(username: string, password: string) {
    return request<{ id: number; username: string; token: string }>('/users/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  login(username: string, password: string) {
    return request<{ id: number; username: string; token: string }>('/users/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  createSession(data: {
    mode: string;
    params: Record<string, unknown>;
    score: number;
    accuracy: number;
    duration_sec: number;
    trial_count: number;
  }) {
    return request<{ id: number }>('/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getSessions(username?: string, limit?: number) {
    const params = new URLSearchParams();
    if (username) params.set('username', username);
    if (limit) params.set('limit', String(limit));
    return request<any[]>('/sessions?' + params.toString());
  },

  getSession(id: number) {
    return request<{ session: any; trials: any[] }>('/sessions/' + id);
  },

  createTrial(data: {
    session_id: number;
    trial_number: number;
    num_targets: number;
    num_distractors: number;
    speed: number;
    targets_correct: number;
    targets_total: number;
    reaction_time_ms: number;
  }) {
    return request<{ id: number }>('/trials', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getLeaderboard(mode?: string, limit = 50) {
    const params = new URLSearchParams();
    if (mode) params.set('mode', String(mode));
    params.set('limit', String(limit));
    return request<any[]>('/leaderboard?' + params.toString());
  },
};
