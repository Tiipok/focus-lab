import { createContext, useContext, useReducer, ReactNode, Dispatch } from 'react';
import { api } from '../api/client';

export interface GameState {
  username: string | null;
  userId: number | null;
  currentMode: string | null;
  isPlaying: boolean;
  sessionId: number | null;
}

type Action =
  | { type: 'LOGIN'; payload: { id: number; username: string } }
  | { type: 'SET_MODE'; payload: string }
  | { type: 'START_SESSION'; payload: number }
  | { type: 'END_SESSION' }
  | { type: 'LOGOUT' };

function loadInitialState(): GameState {
  const raw = localStorage.getItem('focuslab_user');
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      return {
        username: parsed.username || null,
        userId: parsed.id || null,
        currentMode: null,
        isPlaying: false,
        sessionId: null,
      };
    } catch {}
  }
  return {
    username: null,
    userId: null,
    currentMode: null,
    isPlaying: false,
    sessionId: null,
  };
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, username: action.payload.username, userId: action.payload.id };
    case 'SET_MODE':
      return { ...state, currentMode: action.payload };
    case 'START_SESSION':
      return { ...state, isPlaying: true, sessionId: action.payload };
    case 'END_SESSION':
      return { ...state, isPlaying: false, sessionId: null };
    case 'LOGOUT': {
      localStorage.removeItem('focuslab_token');
      localStorage.removeItem('focuslab_user');
      return { username: null, userId: null, currentMode: null, isPlaying: false, sessionId: null };
    }
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: Dispatch<Action>;
}>({ state: loadInitialState(), dispatch: () => {} });

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}

export async function registerUser(username: string, password: string, dispatch: Dispatch<Action>) {
  const result = await api.register(username, password);
  localStorage.setItem('focuslab_token', result.token);
  localStorage.setItem('focuslab_user', JSON.stringify({ id: result.id, username: result.username }));
  dispatch({ type: 'LOGIN', payload: { id: result.id, username: result.username } });
  return result;
}

export async function loginUser(username: string, password: string, dispatch: Dispatch<Action>) {
  const result = await api.login(username, password);
  localStorage.setItem('focuslab_token', result.token);
  localStorage.setItem('focuslab_user', JSON.stringify({ id: result.id, username: result.username }));
  dispatch({ type: 'LOGIN', payload: { id: result.id, username: result.username } });
  return result;
}

export async function saveSession(
  mode: string,
  params: Record<string, unknown>,
  score: number,
  accuracy: number,
  duration_sec: number,
  trial_count: number
) {
  return api.createSession({ mode, params, score, accuracy, duration_sec, trial_count });
}
