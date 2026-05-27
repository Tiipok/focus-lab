import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { MODES } from '../engine/modes';

export function Leaderboard() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<any[]>([]);
  const [modeFilter, setModeFilter] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getLeaderboard(modeFilter || undefined)
      .then(setEntries)
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [modeFilter]);

  return (
    <div className="page" style={{ justifyContent: 'flex-start', paddingTop: 40 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Leaderboard</h1>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        <button
          className={`btn ${modeFilter === '' ? '' : 'btn-secondary'}`}
          style={{ padding: '6px 14px', fontSize: 12 }}
          onClick={() => setModeFilter('')}
        >All</button>
        {MODES.map((m) => (
          <button
            key={m.id}
            className={`btn ${modeFilter === m.id ? '' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: 12 }}
            onClick={() => setModeFilter(m.id)}
          >{m.name}</button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading...</p>
      ) : entries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No sessions yet. Complete a training session to appear here!</p>
        </div>
      ) : (
        <div className="card" style={{ maxWidth: 600, width: '100%', padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--bg-secondary)' }}>
                <th style={thStyle}>#</th>
                <th style={thStyle}>Player</th>
                <th style={thStyle}>Mode</th>
                <th style={thStyle}>Score</th>
                <th style={thStyle}>Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e: any, i: number) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--bg-secondary)' }}>
                  <td style={tdStyle}>{e.rank}</td>
                  <td style={tdStyle}>{e.username}</td>
                  <td style={tdStyle}>{getModeById(e.mode)?.name || e.mode}</td>
                  <td style={{ ...tdStyle, color: 'var(--success)', fontWeight: 700 }}>{e.score}</td>
                  <td style={tdStyle}>{Math.round(e.accuracy * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
        <button className="btn btn-secondary" onClick={() => navigate('/')}>Home</button>
        <button className="btn btn-secondary" onClick={() => navigate('/modes')}>Modes</button>
        <button className="btn btn-secondary" onClick={() => navigate('/history')}>History</button>
      </div>
    </div>
  );
}

function getModeById(id: string) {
  return MODES.find((m) => m.id === id);
}

const thStyle: React.CSSProperties = {
  padding: '10px 12px', textAlign: 'left', fontSize: 11,
  color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1,
};
const tdStyle: React.CSSProperties = {
  padding: '10px 12px', fontSize: 14,
};
