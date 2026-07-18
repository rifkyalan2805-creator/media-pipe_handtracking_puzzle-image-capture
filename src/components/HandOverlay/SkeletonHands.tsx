import { useRef } from 'react';
import type { Hand, Vec2 } from '@types';
import { useAnimationFrame } from '@hooks';
import { useHandStore } from '@state';
import {
  fitCanvasToClient,
  HAND_CONNECTIONS,
  FINGER_TIP_INDICES,
  TRACKING_YELLOW,
} from '@utils';

/**
 * Draws the 21-landmark hand skeleton (dots + connections, fingertips
 * emphasized) on an overlay canvas, redrawn every frame from `useHandStore`.
 * Landmarks are mirrored in x to match the mirrored webcam.
 */
export function SkeletonHands() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useAnimationFrame(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = fitCanvasToClient(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    for (const hand of useHandStore.getState().hands) {
      drawHand(ctx, hand, width, height);
    }
  });

  return <canvas ref={canvasRef} className="layer layer--overlay" aria-hidden="true" />;
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  hand: Hand,
  width: number,
  height: number,
): void {
  const points: Vec2[] = hand.landmarks.map((p) => ({
    x: (1 - p.x) * width, // mirror x
    y: p.y * height,
  }));

  // Connections.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 2;
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(points[a].x, points[a].y);
    ctx.lineTo(points[b].x, points[b].y);
    ctx.stroke();
  }

  // Landmark dots with a soft glow; fingertips larger and yellow.
  ctx.save();
  ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
  ctx.shadowBlur = 8;
  for (let i = 0; i < points.length; i++) {
    const isTip = FINGER_TIP_INDICES.includes(i);
    ctx.beginPath();
    ctx.fillStyle = isTip ? TRACKING_YELLOW : '#FFFFFF';
    ctx.arc(points[i].x, points[i].y, isTip ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
