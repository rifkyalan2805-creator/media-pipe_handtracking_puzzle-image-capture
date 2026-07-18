import type { Vec2 } from './common';

/** Gestures classified by the GestureEngine. */
export type GestureType = 'none' | 'pinch' | 'fist' | 'open';

/** Pinch state-machine phases (per hand). */
export type PinchPhase =
  | 'NONE'
  | 'PINCH_DETECTED'
  | 'PINCH_HOLDING'
  | 'PINCH_RELEASED';

/** Result of `detectPinch`. */
export interface PinchData {
  isPinching: boolean;
  /** Normalized 2D distance between thumb and index tips. */
  distance: number;
  /** Midpoint between thumb and index tips (normalized coords). */
  position: Vec2;
  confidence: number;
}

/**
 * Standard gesture output: type + confidence + which hand + target coords.
 * `pinchPosition` is the gesture anchor in normalized coords — the pinch
 * midpoint for pinch, or the hand's bounding-box center for fist/open.
 */
export interface GestureData {
  gesture: GestureType;
  confidence: number;
  handIndex: number;
  pinchPosition: Vec2 | null;
  isHolding: boolean;
}
