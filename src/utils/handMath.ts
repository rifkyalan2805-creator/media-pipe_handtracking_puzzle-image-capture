import type { BoundingBox, HandLandmark, Vec2 } from '@types';

/**
 * Generic landmark math (no gesture semantics). Operates on the 21 MediaPipe
 * hand landmarks in normalized coords. Distances are 2D (x,y) — depth (z) is
 * ignored, which is what the gesture thresholds are tuned against.
 */

/** Get a landmark by index (0..20). */
export function getLandmark(landmarks: HandLandmark[], index: number): HandLandmark {
  return landmarks[index];
}

/** Euclidean 2D distance between two points. */
export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Convert a normalized landmark to pixel coordinates. */
export function normalizePosition(
  landmark: Vec2,
  videoWidth: number,
  videoHeight: number,
): Vec2 {
  return { x: landmark.x * videoWidth, y: landmark.y * videoHeight };
}

/** Min/max bounding box (normalized) over all landmarks, with size + center. */
export function getBoundingBox(landmarks: HandLandmark[]): BoundingBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const p of landmarks) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
    centerX: (minX + maxX) / 2,
    centerY: (minY + maxY) / 2,
  };
}
