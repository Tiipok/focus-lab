import { GamePhase } from '../engine/GameEngine';

interface Props {
  phase: GamePhase;
  trial: number;
  totalTrials: number;
  level: number;
  score: number;
  selectedCount: number;
  targetCount: number;
  modeName: string;
}

export function HUD({ phase, trial, totalTrials, level, score, selectedCount, targetCount, modeName }: Props) {
  return (
    <div style={{
      display: 'flex',
      gap: 16,
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '8px 16px',
      background: 'var(--bg-secondary)',
      borderRadius: 'var(--radius)',
      fontSize: 14,
      minHeight: 44,
    }}>
      <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{modeName}</span>
      <span>Level <b>{level + 1}</b></span>
      <span>Trial <b>{trial + 1}/{totalTrials}</b></span>
      <span>Score <b style={{ color: 'var(--success)' }}>{score}</b></span>
      {phase === 'response' && (
        <span>Selected <b style={{ color: 'var(--warning)' }}>{selectedCount}/{targetCount}</b></span>
      )}
      {phase === 'cue' && <span style={{ color: 'var(--warning)' }}>Memorize targets...</span>}
      {phase === 'tracking' && <span style={{ color: 'var(--text-secondary)' }}>Tracking...</span>}
      {phase === 'feedback' && <span style={{ color: 'var(--success)' }}>Result</span>}
    </div>
  );
}
