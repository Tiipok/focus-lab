import { useCallback, useRef } from 'react';

export function useAudio() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback((freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) => {
    try {
      const ctx = getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {
    }
  }, [getCtx]);

  const playCorrect = useCallback(() => {
    playTone(880, 0.15, 'sine');
  }, [playTone]);

  const playWrong = useCallback(() => {
    playTone(220, 0.3, 'square');
  }, [playTone]);

  const playStart = useCallback(() => {
    playTone(660, 0.1, 'sine');
    setTimeout(() => playTone(880, 0.2, 'sine'), 150);
  }, [playTone]);

  const playEnd = useCallback(() => {
    playTone(440, 0.15, 'sine');
    setTimeout(() => playTone(330, 0.3, 'sine'), 200);
  }, [playTone]);

  const playTick = useCallback(() => {
    playTone(1000, 0.05, 'sine', 0.05);
  }, [playTone]);

  return { playCorrect, playWrong, playStart, playEnd, playTick };
}
