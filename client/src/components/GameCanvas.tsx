import { useRef, useEffect, useCallback } from 'react';
import { GameEngine, GamePhase } from '../engine/GameEngine';
import { OcclusionMode } from '../engine/modes/OcclusionMode';
import { MovingBackgroundMode } from '../engine/modes/MovingBackgroundMode';
import { DualTaskMode } from '../engine/modes/DualTaskMode';
import { FieldOfViewMode } from '../engine/modes/FieldOfViewMode';

interface Props {
  engine: GameEngine;
  phase: GamePhase;
  width: number;
  height: number;
  onObjectClick: (id: number) => void;
}

export function GameCanvas({ engine, phase, width, height, onObjectClick }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef(engine);
  engineRef.current = engine;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, width, height);

    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = width;
    bgCanvas.height = height;
    const bgCtx = bgCanvas.getContext('2d')!;
    if (bgCtx) {
      bgCtx.fillStyle = '#0f0f2a';
      bgCtx.fillRect(0, 0, width, height);

      const mode = engineRef.current.mode;
      if (mode instanceof MovingBackgroundMode) {
        const offset = mode.bgOffset;
        const tileSize = 48;
        const cols = Math.ceil(width / tileSize) + 2;
        const rows = Math.ceil(height / tileSize) + 2;
        const dx = (offset % tileSize + tileSize) % tileSize - tileSize;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const cx = c * tileSize + dx;
            const cy = r * tileSize;
            const isDark = (r + c) % 2 === 0;
            bgCtx.fillStyle = isDark ? '#151530' : '#1a1a3a';
            bgCtx.fillRect(cx, cy, tileSize, tileSize);
          }
        }
      }

      if (mode instanceof FieldOfViewMode) {
        const camX = mode.cameraX || 0;
        const camY = mode.cameraY || 0;
        ctx.save();
        ctx.translate(-camX, -camY);
        ctx.strokeStyle = '#2d2d5e';
        ctx.lineWidth = 1;
        ctx.strokeRect(0, 0, mode.worldWidth || width, mode.worldHeight || height);
      }

      ctx.drawImage(bgCanvas, 0, 0);
      if (mode instanceof FieldOfViewMode) {
        ctx.restore();
      }
    }

    const objs = engineRef.current.objects;
    const selectedIds = engineRef.current.getSelectedIds();
    const isResponse = phase === 'response';
    const isFeed = phase === 'feedback';

    ctx.save();
    const fovMode = engineRef.current.mode;
    if (fovMode instanceof FieldOfViewMode) {
      ctx.translate(-fovMode.cameraX, -fovMode.cameraY);
    }

    for (const obj of objs) {
      const isSelected = selectedIds.has(obj.id);
      let color = obj.color;

      if (isResponse && isSelected) {
        color = '#ffd93d';
      }
      if (isFeed && obj.isTarget) {
        color = isSelected ? '#00b894' : '#ff6b6b';
      }

      ctx.beginPath();
      ctx.arc(obj.x, obj.y, obj.r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      if (isResponse && isSelected) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (phase === 'cue' && obj.isTarget) {
        const pulse = 1 + Math.sin(performance.now() * 0.008) * 0.15;
        ctx.beginPath();
        ctx.arc(obj.x, obj.y, obj.r * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,107,107,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    fovMode instanceof FieldOfViewMode && ctx.restore();

    const occlusionMode = engineRef.current.mode;
    if (occlusionMode instanceof OcclusionMode) {
      for (const occ of occlusionMode.occluders) {
        ctx.fillStyle = `rgba(10,10,26,${occ.alpha})`;
        ctx.fillRect(occ.x, occ.y, occ.w, occ.h);
        ctx.strokeStyle = 'rgba(108,92,231,0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(occ.x, occ.y, occ.w, occ.h);
      }
    }

    const dualMode = engineRef.current.mode;
    if (dualMode instanceof DualTaskMode && dualMode.borderFlash) {
      ctx.strokeStyle = `rgba(255,107,107,${dualMode.borderAlpha})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, width - 8, height - 8);
    }
  }, [phase, width, height]);

  useEffect(() => {
    let animId: number;
    const loop = () => {
      draw();
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [draw]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (phase !== 'response') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;

      const fovMode = engineRef.current.mode;
      let ox = mx;
      let oy = my;
      if (fovMode instanceof FieldOfViewMode) {
        ox += fovMode.cameraX;
        oy += fovMode.cameraY;
      }

      for (const obj of engineRef.current.objects) {
        const dx = ox - obj.x;
        const dy = oy - obj.y;
        if (dx * dx + dy * dy <= obj.r * obj.r) {
          onObjectClick(obj.id);
          return;
        }
      }
    },
    [phase, onObjectClick]
  );

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onClick={handleClick}
      style={{
        borderRadius: '12px',
        display: 'block',
        maxWidth: '100%',
        maxHeight: '100%',
        touchAction: 'none',
        cursor: phase === 'response' ? 'pointer' : 'default',
      }}
    />
  );
}
