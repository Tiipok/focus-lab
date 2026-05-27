import { useState } from 'react';
import { DifficultyParams, getDifficulty } from '../engine/difficulty';

const PRESETS = [
  { label: 'Beginner', level: 0 },
  { label: 'Easy', level: 1 },
  { label: 'Medium', level: 2 },
  { label: 'Hard', level: 3 },
  { label: 'Expert', level: 4 },
];

interface Props {
  params: DifficultyParams;
  onApply: (params: DifficultyParams) => void;
  onClose: () => void;
}

export function SettingsPanel({ params, onApply, onClose }: Props) {
  const [level, setLevel] = useState(
    PRESETS.findIndex((p) => p.level === 0)
  );
  const [custom, setCustom] = useState<DifficultyParams>({ ...params });

  const handlePreset = (lvl: number) => {
    setLevel(lvl);
    onApply(getDifficulty(lvl));
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
    }}>
      <div className="card fade-in" style={{ maxWidth: 420, width: '90%' }}>
        <h2 style={{ marginBottom: 16, fontSize: 20 }}>Settings</h2>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
            Difficulty Preset
          </label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {PRESETS.map((p) => (
              <button
                key={p.label}
                className={`btn ${level === p.level ? '' : 'btn-secondary'}`}
                style={{ padding: '8px 14px', fontSize: 12 }}
                onClick={() => handlePreset(p.level)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
            Trials per session
          </label>
          <input
            type="number"
            min={3}
            max={30}
            value={custom.totalObjects}
            onChange={(e) => setCustom({ ...custom, totalObjects: Math.max(3, Number(e.target.value)) })}
            style={{
              background: 'var(--bg-primary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--text-secondary)',
              borderRadius: 8,
              padding: '8px 12px',
              width: '100%',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
