import type { HandLandmark, PinchData } from '@types';
import { distance, getLandmark } from './handMath';
import {
  FINGER_EXTENSION_THRESHOLD,
  HAND_LANDMARK,
  PINCH_THRESHOLD,
} from './constants';

/**
 * Stateless gesture primitives. Each function answers one yes/no (or measured)
 * question about a single hand's landmarks. The stateful logic (hold frames,
 * state machine, dual-hand) lives in GestureEngine.
 */

const L = HAND_LANDMARK;

/** Detect a thumb↔index pinch and report distance, midpoint and confidence. */
export function detectPinch(thumbTip: HandLandmark, indexTip: HandLandmark): PinchData {
  const d = distance(thumbTip, indexTip);
  return {
    isPinching: d < PINCH_THRESHOLD,
    distance: d,
    position: { x: (thumbTip.x + indexTip.x) / 2, y: (thumbTip.y + indexTip.y) / 2 },
    confidence: clamp01(1 - d / (PINCH_THRESHOLD * 2)),
  };
}

/**
 * A finger is extended when its tip is meaningfully farther from the wrist than
 * its PIP joint (orientation-independent). The margin uses FINGER_EXTENSION_THRESHOLD.
 */
export function isFingerExtended(
  tip: HandLandmark,
  pip: HandLandmark,
  wrist: HandLandmark,
): boolean {
  const tipDist = distance(tip, wrist);
  const pipDist = distance(pip, wrist);
  return tipDist > pipDist && tipDist - pipDist > FINGER_EXTENSION_THRESHOLD * pipDist;
}

/**
 * Closed fist: all four fingers curled. Defined via `isFingerExtended` so it is
 * scale-invariant (a fixed fingertip→wrist distance fails for hands close to
 * the camera, where normalized distances grow).
 */
export function detectFist(landmarks: HandLandmark[]): boolean {
  const wrist = getLandmark(landmarks, L.WRIST);
  const fingers: ReadonlyArray<readonly [number, number]> = [
    [L.INDEX_TIP, L.INDEX_PIP],
    [L.MIDDLE_TIP, L.MIDDLE_PIP],
    [L.RING_TIP, L.RING_PIP],
    [L.PINKY_TIP, L.PINKY_PIP],
  ];
  return fingers.every(
    ([tip, pip]) =>
      !isFingerExtended(getLandmark(landmarks, tip), getLandmark(landmarks, pip), wrist),
  );
}

/** Open hand: all four fingers (index→pinky) are extended. */
export function detectOpenHand(landmarks: HandLandmark[]): boolean {
  const wrist = getLandmark(landmarks, L.WRIST);
  const fingers: ReadonlyArray<readonly [number, number]> = [
    [L.INDEX_TIP, L.INDEX_PIP],
    [L.MIDDLE_TIP, L.MIDDLE_PIP],
    [L.RING_TIP, L.RING_PIP],
    [L.PINKY_TIP, L.PINKY_PIP],
  ];
  return fingers.every(([tip, pip]) =>
    isFingerExtended(getLandmark(landmarks, tip), getLandmark(landmarks, pip), wrist),
  );
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}
