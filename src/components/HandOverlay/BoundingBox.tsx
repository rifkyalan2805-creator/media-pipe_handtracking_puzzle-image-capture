import { useRef } from 'react';
import type { Hand } from '@types';
import { useAnimationFrame } from '@hooks';
import { useHandStore, usePuzzleStore } from '@state';
import { fitCanvasToClient, TRACKING_YELLOW, COMPLETE_GREEN } from '@utils';

const PADDING = 14;
const BRACKET = 26;

/**
 * Draws a corner-bracket bounding box around each detected hand. Yellow while
 * tracking, green once the puzzle is complete.
 */
export function BoundingBox() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useAnimationFrame(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = fitCanvasToClient(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const color = usePuzzleStore.getState().isComplete ? COMPLETE_GREEN : TRACKING_YELLOW;
    for (const hand of useHandStore.getState().hands) {
      drawBox(ctx, hand, width, height, color);
    }
  });

  return <canvas ref={canvasRef} className="layer layer--overlay" aria-hidden="true" />;
}

function drawBox(
  ctx: CanvasRenderingContext2D,
  hand: Hand,
  width: number,
  height: number,
  color: string,
): void {
  const bbox = hand.bbox;
  // Mirror x: min/max swap sides.
  const left = (1 - bbox.maxX) * width - PADDING;
  const right = (1 - bbox.minX) * width + PADDING;
  const top = bbox.minY * height - PADDING;
  const bottom = bbox.maxY * height + PADDING;

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const len = Math.min(BRACKET, (right - left) / 2, (bottom - top) / 2);

  // Four L-shaped corner brackets.
  corner(ctx, left, top, len, len);
  corner(ctx, right, top, -len, len);
  corner(ctx, left, bottom, len, -len);
  corner(ctx, right, bottom, -len, -len);
}

function corner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + dx, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + dy);
  ctx.stroke();
}
