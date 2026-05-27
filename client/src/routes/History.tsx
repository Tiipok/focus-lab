import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { api } from '../api/client';
import { MODES } from '../engine/modes';

export function History() {
  const navigate = useNavigate();
  const { state } = useGame();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!state.username) {
      navigate('/');
      return;
    }
    api.getSessions(state.username, 50)
      .then(setSessions)
      .catch(() => setSessions([]))
      .finally(() => setLoading(false));
  }, [state.username]);

  return (
    <div className="page" style={{ justifyContent: 'flex-start', paddingTop: 40 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>Training History</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
        {state.username ? `Sessions for ${state.username}` : ''}
      </p>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      ) : sessions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No sessions yet.</p>
        </div>
      ) : (
        <div style={{ maxWidth: 700, width: '100%', display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '60vh', overflowY: 'auto' }}>
          {sessions.map((s: any) => (
            <div
              key={s.id}
              className="card"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', cursor: 'pointer' }}
              onClick={() => navigate(`/leaderboard`)}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{getModeName(s.mode)}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {new Date(s.created_at).toLocaleDateString()} · {s.trial_count} trials
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: 'var(--success)' }}>{s.score}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {Math.round(s.accuracy * 100)}% · {s.duration_sec}s
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>Home</button>
        <button className="btn btn-secondary" onClick={() => navigate('/modes')}>Modes</button>
        <button className="btn btn-secondary" onClick={() => navigate('/leaderboard')}>Leaderboard</button>
      </div>
    </div>
  );
}

function getModeName(id: string) {
  const mode = MODES.find((m) => m.id === id);
  return mode?.name || id;
}
