import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { getModeById } from '../engine/modes';
import { GameEngine, GamePhase } from '../engine/GameEngine';
import { GameCanvas } from '../components/GameCanvas';
import { HUD } from '../components/HUD';
import { useGameLoop } from '../hooks/useCanvas';
import { useAudio } from '../hooks/useAudio';
import { useResponsive } from '../hooks/useResponsive';
import { DualTaskMode } from '../engine/modes/DualTaskMode';

export function Session() {
  const { modeId } = useParams();
  const navigate = useNavigate();
  const { state } = useGame();
  const audio = useAudio();
  const { getCanvasSize } = useResponsive();

  const engineRef = useRef<GameEngine | null>(null);
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [trial, setTrial] = useState(0);
  const [level, setLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedCount, setSelectedCount] = useState(0);
  const [started, setStarted] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [exitConfirm, setExitConfirm] = useState(false);

  const canvasSize = getCanvasSize(20);

  useEffect(() => {
    if (!state.username) {
      navigate('/');
      return;
    }
    if (!modeId) {
      navigate('/modes');
      return;
    }

    const mode = getModeById(modeId);
    if (!mode) {
      navigate('/modes');
      return;
    }

    const engine = new GameEngine();
    engine.init(canvasSize.width, canvasSize.height);
    engine.setMode(mode);
    engineRef.current = engine;
    setPhase('idle');
    setTrial(0);
    setLevel(0);
    setScore(0);
    setSelectedCount(0);

    return () => {
      engineRef.current = null;
    };
  }, [modeId, canvasSize.width, canvasSize.height]);

  const updateUI = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setPhase(engine.phase);
    setTrial(engine.currentTrial);
    setLevel(engine.currentLevel);
    setShowConfirm(engine.phase === 'response' && engine.getSelectedIds().size > 0);
    setSelectedCount(engine.getSelectedIds().size);
  }, []);

  useGameLoop(
    useCallback((dt: number) => {
      const engine = engineRef.current;
      if (!engine || engine.phase === 'idle') return;
      const prevPhase = engine.phase;
      engine.update(dt);
      if (prevPhase !== engine.phase || engine.phase === 'response') {
        updateUI();
        if (engine.phase === 'tracking') audio.playStart();
        if (engine.phase === 'done') {
          audio.playEnd();
          const results = engine.getFinalResults();
          navigate('/results', { state: { results, mode: engine.mode?.id } });
        }
      }
      updateUI();
    }, [updateUI, audio]),
    started
  );

  const handleObjectClick = useCallback(
    (id: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (engine.phase === 'response') {
        engine.selectObject(id);
        audio.playTick();
        updateUI();
      }
    },
    [updateUI, audio]
  );

  const handleConfirm = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const result = engine.confirmSelection();
    if (result) {
      if (result.targetsCorrect === result.targetsTotal) {
        audio.playCorrect();
      } else {
        audio.playWrong();
      }
      setScore(engine.getFinalResults().sessionScore);
      updateUI();
    }
  }, [updateUI, audio]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' && showConfirm) {
        e.preventDefault();
        handleConfirm();
        return;
      }
      if (e.key === ' ' && phase === 'tracking') {
        const engine = engineRef.current;
        if (engine?.mode instanceof DualTaskMode) {
          e.preventDefault();
          if (engine.mode.respondToFlash()) {
            audio.playCorrect();
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirm, phase, handleConfirm, audio]);

  const engine = engineRef.current;
  const mode = engine?.mode;

  if (!state.username) return null;

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: 8,
      gap: 8,
    }}>
      <div style={{ width: '100%', maxWidth: 820, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {!started ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={() => setExitConfirm(true)} style={{ padding: '8px 16px', fontSize: 13 }}>
              Back
            </button>
          </div>
        ) : (
          <button className="btn btn-secondary" onClick={() => setExitConfirm(true)} style={{ padding: '8px 16px', fontSize: 13 }}>
            Quit
          </button>
        )}
      </div>

      {!started ? (
        <div className="page" style={{ justifyContent: 'center' }}>
          <div className="card fade-in" style={{ textAlign: 'center', maxWidth: 400 }}>
            <h2 style={{ marginBottom: 12 }}>{mode?.name}</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6 }}>
              {mode?.description}
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
              10 trials · adaptive difficulty · click targets after tracking
            </p>
            <button
              className="btn"
              style={{ width: '100%', fontSize: 18, padding: '16px 32px' }}
              onClick={() => {
                setStarted(true);
                engineRef.current?.startTrial();
                audio.playStart();
                updateUI();
              }}
            >
              Start Session
            </button>
          </div>
        </div>
      ) : (
        <>
          <HUD
            phase={phase}
            trial={trial}
            totalTrials={engine?.totalTrials ?? 10}
            level={level}
            score={score}
            selectedCount={selectedCount}
            targetCount={engine?.params.targetCount ?? 0}
            modeName={mode?.name ?? ''}
          />

          <div style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            maxWidth: 820,
          }}>
            {engine && (
              <GameCanvas
                engine={engine}
                phase={phase}
                width={canvasSize.width}
                height={canvasSize.height}
                onObjectClick={handleObjectClick}
              />
            )}
          </div>

          {phase === 'response' && (
            <button
              className="btn btn-success"
              style={{ padding: '12px 48px', fontSize: 16, marginTop: 4 }}
              onClick={handleConfirm}
            >
              Confirm Selection ({selectedCount}/{engine?.params.targetCount ?? 0})
            </button>
          )}

          {phase === 'tracking' && engine?.mode instanceof DualTaskMode && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>
              Press <kbd style={{ background: 'var(--bg-card)', padding: '2px 8px', borderRadius: 4, border: '1px solid var(--text-secondary)' }}>SPACE</kbd> when the border flashes
            </div>
          )}
        </>
      )}

      {exitConfirm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
        }}>
          <div className="card fade-in" style={{ textAlign: 'center', maxWidth: 320 }}>
            <p style={{ marginBottom: 16 }}>End this session? Progress will be lost.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button className="btn btn-secondary" onClick={() => setExitConfirm(false)}>Continue Session</button>
              <button className="btn btn-danger" onClick={() => navigate('/modes')}>Quit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
