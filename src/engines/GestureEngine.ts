import type {
  GestureData,
  Hand,
  HandLandmark,
  PinchPhase,
  Vec2,
} from '@types';
import {
  GESTURE_HOLD_FRAMES,
  HAND_LANDMARK,
  clamp,
  detectFist,
  detectOpenHand,
  detectPinch,
  getBoundingBox,
  getLandmark,
  isFingerExtended,
} from '@utils';

const L = HAND_LANDMARK;

const NONE_GESTURE: GestureData = {
  gesture: 'none',
  confidence: 0,
  handIndex: -1,
  pinchPosition: null,
  isHolding: false,
};

interface HandPinchState {
  phase: PinchPhase;
  frames: number;
}

/**
 * Reads MediaPipe hand landmarks and classifies a single gesture per frame.
 * All gesture logic lives here — no React, no DOM, fully unit-testable.
 *
 * Pinch is governed by a per-hand state machine for stability:
 *   NONE → PINCH_DETECTED → (hold 10 frames) → PINCH_HOLDING → PINCH_RELEASED → NONE
 *
 * Dual-hand support: every hand is evaluated independently (its own pinch
 * state), and `update()` returns the highest-priority gesture along with its
 * `handIndex`, so two hands can pinch/grab without interfering.
 */
export class GestureEngine {
  private handStates: HandPinchState[] = [];

  /** Clear all per-hand state (call when tracking restarts). */
  reset(): void {
    this.handStates = [];
  }

  /**
   * Classify the current frame, returning one result PER hand (in hand order).
   * Each hand is evaluated independently with its own pinch state, so two hands
   * can gesture at the same time without one stealing the other.
   */
  update(hands: Hand[]): GestureData[] {
    if (hands.length === 0) {
      this.handStates = [];
      return [];
    }
    // Drop state for hands that are no longer present.
    if (this.handStates.length > hands.length) {
      this.handStates.length = hands.length;
    }

    const results: GestureData[] = [];
    for (let i = 0; i < hands.length; i++) {
      if (hands[i].landmarks.length < 21) continue;
      results.push(this.evaluateHand(hands[i].landmarks, i));
    }
    return results;
  }

  private evaluateHand(landmarks: HandLandmark[], index: number): GestureData {
    const state = this.ensureState(index);
    const thumbTip = getLandmark(landmarks, L.THUMB_TIP);
    const indexTip = getLandmark(landmarks, L.INDEX_TIP);
    const pinch = detectPinch(thumbTip, indexTip);
    const fist = detectFist(landmarks);

    // Pinch only when the hand is NOT clenched: a fist also brings the thumb and
    // index tips together, so without this guard a fist reads as a pinch.
    if (pinch.isPinching && !fist) {
      this.advancePinch(state);
      return {
        gesture: 'pinch',
        confidence: pinch.confidence,
        handIndex: index,
        pinchPosition: pinch.position,
        isHolding: state.phase === 'PINCH_HOLDING',
      };
    }

    // Not pinching: one-frame RELEASED transition, then back to NONE.
    state.phase =
      state.phase === 'PINCH_HOLDING' || state.phase === 'PINCH_DETECTED'
        ? 'PINCH_RELEASED'
        : 'NONE';
    state.frames = 0;

    const box = getBoundingBox(landmarks);
    const center: Vec2 = { x: box.centerX, y: box.centerY };

    if (fist) {
      return {
        gesture: 'fist',
        confidence: fistConfidence(landmarks),
        handIndex: index,
        pinchPosition: center,
        isHolding: false,
      };
    }
    if (detectOpenHand(landmarks)) {
      return {
        gesture: 'open',
        confidence: openConfidence(landmarks),
        handIndex: index,
        pinchPosition: center,
        isHolding: false,
      };
    }
    return { ...NONE_GESTURE, handIndex: index };
  }

  /** Drive the pinch state machine forward by one detected-pinch frame. */
  private advancePinch(state: HandPinchState): void {
    if (state.phase === 'NONE' || state.phase === 'PINCH_RELEASED') {
      state.phase = 'PINCH_DETECTED';
      state.frames = 1;
    } else {
      state.frames++;
      if (state.frames >= GESTURE_HOLD_FRAMES) {
        state.phase = 'PINCH_HOLDING';
      }
    }
  }

  private ensureState(index: number): HandPinchState {
    let state = this.handStates[index];
    if (!state) {
      state = { phase: 'NONE', frames: 0 };
      this.handStates[index] = state;
    }
    return state;
  }
}

/** Confidence from the fraction of fingers that are curled. */
function fistConfidence(landmarks: HandLandmark[]): number {
  const wrist = getLandmark(landmarks, L.WRIST);
  const fingers: ReadonlyArray<readonly [number, number]> = [
    [L.INDEX_TIP, L.INDEX_PIP],
    [L.MIDDLE_TIP, L.MIDDLE_PIP],
    [L.RING_TIP, L.RING_PIP],
    [L.PINKY_TIP, L.PINKY_PIP],
  ];
  const curled = fingers.filter(
    ([tip, pip]) =>
      !isFingerExtended(getLandmark(landmarks, tip), getLandmark(landmarks, pip), wrist),
  ).length;
  return clamp(curled / fingers.length, 0, 1);
}

/** Confidence from the fraction of fingers that are extended. */
function openConfidence(landmarks: HandLandmark[]): number {
  const wrist = getLandmark(landmarks, L.WRIST);
  const fingers: ReadonlyArray<readonly [number, number]> = [
    [L.INDEX_TIP, L.INDEX_PIP],
    [L.MIDDLE_TIP, L.MIDDLE_PIP],
    [L.RING_TIP, L.RING_PIP],
    [L.PINKY_TIP, L.PINKY_PIP],
  ];
  const extended = fingers.filter(([tip, pip]) =>
    isFingerExtended(getLandmark(landmarks, tip), getLandmark(landmarks, pip), wrist),
  ).length;
  return clamp(extended / fingers.length, 0, 1);
}
