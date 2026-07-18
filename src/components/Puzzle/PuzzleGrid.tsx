import { useRef } from 'react';
import type { Piece, Vec2 } from '@types';
import { PuzzleEngine } from '@engines';
import { useAnimationFrame } from '@hooks';
import { useEffectStore, usePuzzleStore } from '@state';
import { fitCanvasToClient, imageDataToCanvas, COMPLETE_GREEN } from '@utils';

const PLACED_COLOR = COMPLETE_GREEN;
const ENTRANCE_MS = 300;
const ENTRANCE_STAGGER_MS = 45;

const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/**
 * Renders the 3×3 puzzle: cell borders, empty slots, pieces at their current
 * slots, and the dragged piece (scaled + shadowed) on top. Drawn every frame
 * from `usePuzzleStore`; piece bitmaps are cached per id.
 */
export function PuzzleGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<PuzzleEngine | null>(null);
  if (engineRef.current === null) engineRef.current = new PuzzleEngine();
  const cacheRef = useRef(new Map<number, { img: ImageData; canvas: HTMLCanvasElement }>());
  const prevCountRef = useRef(0);
  const entranceStartRef = useRef(0);

  useAnimationFrame(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = fitCanvasToClient(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // While shattering, the 3D pieces take over — hide the 2D grid.
    if (useEffectStore.getState().isShattering) return;

    const { pieces, dragPosition, draggedPieceId } = usePuzzleStore.getState();

    // Trigger the staggered entrance when a fresh puzzle appears.
    if (prevCountRef.current === 0 && pieces.length > 0) {
      entranceStartRef.current = performance.now();
    }
    prevCountRef.current = pieces.length;
    if (pieces.length === 0) return;

    const elapsed = performance.now() - entranceStartRef.current;

    const engine = engineRef.current!;
    const vp = { width, height };
    const cell = engine.cellSize(vp);

    const bitmapFor = (piece: Piece): HTMLCanvasElement => {
      const cached = cacheRef.current.get(piece.id);
      if (cached && cached.img === piece.imageData) return cached.canvas;
      const bitmap = imageDataToCanvas(piece.imageData);
      cacheRef.current.set(piece.id, { img: piece.imageData, canvas: bitmap });
      return bitmap;
    };

    // 1. Slots (empty fill + cell borders).
    for (let i = 0; i < engine.slotCount; i++) {
      const occupied = pieces.some((p) => p.currentSlot === i);
      drawSlot(ctx, engine.slotCenter(i, vp), cell, occupied);
    }

    // 2. Settled pieces (with staggered entrance).
    for (const piece of pieces) {
      if (piece.currentSlot < 0) continue;
      const entrance = easeOut(
        clamp01((elapsed - ENTRANCE_STAGGER_MS * piece.currentSlot) / ENTRANCE_MS),
      );
      drawPiece(
        ctx,
        bitmapFor(piece),
        engine.slotCenter(piece.currentSlot, vp),
        cell,
        piece.isPlaced,
        false,
        entrance,
      );
    }

    // 3. Dragged piece on top.
    if (draggedPieceId !== null && dragPosition) {
      const piece = pieces.find((p) => p.id === draggedPieceId);
      if (piece) drawPiece(ctx, bitmapFor(piece), dragPosition, cell, false, true, 1);
    }
  });

  return <canvas ref={canvasRef} className="layer layer--puzzle" aria-hidden="true" />;
}

function drawSlot(
  ctx: CanvasRenderingContext2D,
  center: Vec2,
  cell: number,
  occupied: boolean,
): void {
  const x = center.x - cell / 2;
  const y = center.y - cell / 2;
  if (!occupied) {
    ctx.fillStyle = 'rgba(18, 18, 18, 0.55)';
    ctx.fillRect(x, y, cell, cell);
  }
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, cell, cell);
}

function drawPiece(
  ctx: CanvasRenderingContext2D,
  bitmap: HTMLCanvasElement,
  center: Vec2,
  cell: number,
  placed: boolean,
  dragged: boolean,
  entrance: number,
): void {
  const scale = dragged ? 1.1 : 0.7 + 0.3 * entrance;
  const size = cell * scale;
  const x = center.x - size / 2;
  const y = center.y - size / 2;

  ctx.save();
  ctx.globalAlpha = entrance;
  if (dragged) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 20;
  }
  ctx.drawImage(bitmap, x, y, size, size);
  ctx.restore();

  if (placed && entrance >= 1) {
    ctx.strokeStyle = PLACED_COLOR;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, size, size);
  }
}
