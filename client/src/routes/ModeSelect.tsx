import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { MODES } from '../engine/modes';

export function ModeSelect() {
  const navigate = useNavigate();
  const { state, dispatch } = useGame();

  if (!state.username) {
    navigate('/');
    return null;
  }

  return (
    <div className="page" style={{ justifyContent: 'flex-start', paddingTop: 40 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>Choose Mode</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
          Welcome, <b style={{ color: 'var(--accent)' }}>{state.username}</b>
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 16,
        maxWidth: 900,
        width: '100%',
      }}>
        {MODES.map((mode) => (
          <button
            key={mode.id}
            className="card fade-in"
            onClick={() => {
              dispatch({ type: 'SET_MODE', payload: mode.id });
              navigate(`/session/${mode.id}`);
            }}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              border: '1px solid transparent',
              transition: 'border-color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'transparent')}
          >
            <h3 style={{ fontSize: 18, color: 'var(--accent)', marginBottom: 6 }}>{mode.name}</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {mode.description}
            </p>
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/leaderboard')}>Leaderboard</button>
        <button className="btn btn-secondary" onClick={() => navigate('/history')}>History</button>
        <button className="btn btn-secondary" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => { dispatch({ type: 'LOGOUT' }); navigate('/'); }}>
          Logout
        </button>
      </div>
    </div>
  );
}
