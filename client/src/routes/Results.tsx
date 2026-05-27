import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useGame, saveSession } from '../context/GameContext';
import { GameResult } from '../engine/GameEngine';

export function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useGame();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const results = (location.state as any)?.results as GameResult | undefined;
  const mode = (location.state as any)?.mode as string | undefined;

  useEffect(() => {
    if (!results || !state.username) {
      navigate('/');
    }
  }, [results, state.username, navigate]);

  useEffect(() => {
    if (!results || !mode || saved || saving) return;
    const doSave = async () => {
      setSaving(true);
      try {
        await saveSession(
          mode,
          { level: results.finalLevel },
          results.sessionScore,
          results.totalTargets > 0 ? results.correctTargets / results.totalTargets : 0,
          results.durationSec,
          results.totalTrials
        );
        setSaved(true);
      } catch (e) {
        console.warn('Failed to save session:', e);
        setSaved(true);
      } finally {
        setSaving(false);
      }
    };
    doSave();
  }, [results, mode, saved, saving]);

  if (!results) return null;

  const accuracy = results.totalTargets > 0
    ? Math.round((results.correctTargets / results.totalTargets) * 100)
    : 0;
  const correctRate = results.totalTrials > 0
    ? Math.round((results.correctTrials / results.totalTrials) * 100)
    : 0;

  return (
    <div className="page">
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>Session Complete</h1>

      <div className="card fade-in" style={{
        maxWidth: 400, width: '100%', display: 'grid',
        gridTemplateColumns: '1fr 1fr', gap: 16,
      }}>
        <ResultItem label="Score" value={String(results.sessionScore)} color="var(--accent)" />
        <ResultItem label="Accuracy" value={`${accuracy}%`} color={accuracy >= 70 ? 'var(--success)' : 'var(--danger)'} />
        <ResultItem label="Trials" value={`${results.correctTrials}/${results.totalTrials}`} sub={`${correctRate}% rate`} />
        <ResultItem label="Targets" value={`${results.correctTargets}/${results.totalTargets}`} />
        <ResultItem label="Avg Reaction" value={`${Math.round(results.averageReactionMs)}ms`} />
        <ResultItem label="Duration" value={`${results.durationSec}s`} />
        <ResultItem label="Final Level" value={`${results.finalLevel + 1}`} />
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn" onClick={() => navigate('/modes')}>
          Train Again
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/leaderboard')}>
          Leaderboard
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>
          Home
        </button>
      </div>
    </div>
  );
}

function ResultItem({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div style={{ textAlign: 'center', padding: 8 }}>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: color || 'var(--text-primary)' }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{sub}</div>}
    </div>
  );
}
