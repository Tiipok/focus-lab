import { useRef, useEffect, useCallback } from 'react';

export function useCanvas(draw: (ctx: CanvasRenderingContext2D) => void, width: number, height: number) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      drawRef.current(ctx);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [width, height]);

  return canvasRef;
}

export function useGameLoop(callback: (dt: number) => void, running: boolean) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!running) return;
    let lastTime = performance.now();
    let animId: number;
    const loop = (now: number) => {
      const dt = now - lastTime;
      lastTime = now;
      cbRef.current(dt);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [running]);
}
