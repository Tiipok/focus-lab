import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame, loginUser, registerUser } from '../context/GameContext';

export function Home() {
  const { state, dispatch } = useGame();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!username.trim() || password.length < 4) return;
    setLoading(true);
    setError('');
    try {
      if (tab === 'register') {
        await registerUser(username.trim(), password, dispatch);
      } else {
        await loginUser(username.trim(), password, dispatch);
      }
      navigate('/modes');
    } catch (e: any) {
      setError(e.message || 'Connection failed. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  if (state.username) {
    navigate('/modes');
    return null;
  }

  return (
    <div className="page">
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h1 style={{ fontSize: 42, fontWeight: 800, background: 'linear-gradient(135deg, #6c5ce7, #00cec9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Focus Lab
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: 16 }}>
          Train your attention with Multiple Object Tracking
        </p>
      </div>

      <div className="card fade-in" style={{ maxWidth: 360, width: '100%' }}>
        <div style={{ display: 'flex', marginBottom: 16, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--text-secondary)' }}>
          <button
            onClick={() => setTab('login')}
            style={{
              flex: 1, padding: '10px', fontSize: 14, fontWeight: 600,
              background: tab === 'login' ? 'var(--accent)' : 'transparent',
              color: tab === 'login' ? '#fff' : 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}
          >Login</button>
          <button
            onClick={() => setTab('register')}
            style={{
              flex: 1, padding: '10px', fontSize: 14, fontWeight: 600,
              background: tab === 'register' ? 'var(--accent)' : 'transparent',
              color: tab === 'register' ? '#fff' : 'var(--text-secondary)',
              transition: 'all 0.2s',
            }}
          >Register</button>
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12, padding: '8px 12px', background: 'rgba(255,107,107,0.1)', borderRadius: 8 }}>
            {error}
          </div>
        )}

        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          style={{
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--text-secondary)',
            borderRadius: 'var(--radius)',
            padding: '12px 16px',
            width: '100%',
            marginBottom: 12,
            outline: 'none',
          }}
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Password (min 4 characters)"
          style={{
            background: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--text-secondary)',
            borderRadius: 'var(--radius)',
            padding: '12px 16px',
            width: '100%',
            marginBottom: 12,
            outline: 'none',
          }}
        />
        <button
          className="btn"
          style={{ width: '100%' }}
          onClick={handleSubmit}
          disabled={loading || !username.trim() || password.length < 4}
        >
          {loading ? 'Connecting...' : tab === 'login' ? 'Login' : 'Create Account'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        <button className="btn btn-secondary" onClick={() => navigate('/leaderboard')}>
          Leaderboard
        </button>
        <button className="btn btn-secondary" onClick={() => navigate('/history')}>
          History
        </button>
      </div>
    </div>
  );
}
