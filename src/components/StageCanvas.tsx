import React, { useEffect, useRef } from 'react';
import { STAGE_H, STAGE_W } from '../data/models';
import type { StudioController } from '../engine/controller';
import { renderStageFrame } from '../engine/renderer';
import type { StudioMode } from '../types/studio';

interface StageCanvasProps {
  controller: StudioController;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  mode: StudioMode;
  stopMotion: boolean;
  isRecording: boolean;
  recordingSeconds: number;
  maxSeconds: number;
}

export const StageCanvas: React.FC<StageCanvasProps> = ({
  controller,
  canvasRef,
  mode,
  stopMotion,
  isRecording,
  recordingSeconds,
  maxSeconds,
}) => {
  const draggingRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastDrawTime = 0;

    const loop = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;
      controller.tick(dt);

      const frameInterval = stopMotion ? 1000 / 12 : 0;
      if (!stopMotion || now - lastDrawTime >= frameInterval || isRecording) {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            renderStageFrame(ctx, controller.getRenderState());
          }
        }
        lastDrawTime = now;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [controller, canvasRef, stopMotion, isRecording]);

  const toStageCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * STAGE_W,
      y: ((clientY - rect.top) / rect.height) * STAGE_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode !== 'build') return;
    const pt = toStageCoords(e.clientX, e.clientY);
    const hit = controller.handlePointerDown(pt.x, pt.y);
    if (hit) {
      draggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current || mode !== 'build') return;
    const pt = toStageCoords(e.clientX, e.clientY);
    controller.handlePointerMove(pt.x, pt.y);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    controller.handlePointerUp();
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (mode !== 'build') return;
    e.preventDefault();
    controller.rotateSelected(e.deltaY > 0 ? 7.5 : -7.5);
  };

  const fmt = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative rounded-[20px] overflow-hidden border border-zinc-300 bg-zinc-900 shadow-lg">
        <canvas
          ref={canvasRef}
          width={STAGE_W}
          height={STAGE_H}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          aria-label="Palco de gravação 1080 por 1920 para vídeos infantis"
          className={`block aspect-[9/16] h-[min(76dvh,760px)] w-auto max-w-full select-none ${
            mode === 'build' ? 'touch-none cursor-grab active:cursor-grabbing' : ''
          }`}
        />

        {isRecording && (
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between rounded-lg bg-zinc-950/85 px-3 py-1.5 text-xs font-medium text-white">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span>REC 1080×1920</span>
            </span>
            <span className="font-mono-tabular">
              {fmt(recordingSeconds)} / {fmt(maxSeconds)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono-tabular">
        <span>1080×1920</span>
        <span aria-hidden="true">·</span>
        <span>9:16 Vertical</span>
        <span aria-hidden="true">·</span>
        <span>{stopMotion ? '12 fps Stop-Motion' : '30 fps Fluido'}</span>
      </div>
    </div>
  );
};
