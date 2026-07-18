/**
 * Indices of the 21 MediaPipe Hands landmarks, named for readability.
 * See: https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker
 */
export const HAND_LANDMARK = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const;

/** Bone connections between landmarks, for drawing the hand skeleton. */
export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], // thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // index
  [5, 9], [9, 10], [10, 11], [11, 12], // middle
  [9, 13], [13, 14], [14, 15], [15, 16], // ring
  [13, 17], [17, 18], [18, 19], [19, 20], // pinky
  [0, 17], // palm base
];

/** Landmark indices of the five fingertips (drawn emphasized). */
export const FINGER_TIP_INDICES: readonly number[] = [4, 8, 12, 16, 20];

/**
 * Theme colors as raw hex, for canvas drawing (which can't use Tailwind
 * classes). Keep in sync with the `@theme` tokens in `index.css`
 * (`--color-tracking-yellow`, `--color-complete-green`).
 */
export const TRACKING_YELLOW = '#ffd700';
export const COMPLETE_GREEN = '#22c55e';

export const APP_NAME = 'Hand Puzzle';
export const DEFAULT_MAX_HANDS = 2;

/* --- Gesture recognition thresholds (Session 3) -----------------------------
 * All distances are MediaPipe normalized image coords (0..1), 2D unless noted.
 * -------------------------------------------------------------------------- */

/** Thumb↔index tip distance below which a pinch is registered. */
export const PINCH_THRESHOLD = 0.05;
/**
 * Legacy absolute fingertip→wrist distance for a fist. Kept for reference;
 * `detectFist` now uses scale-invariant finger-curl detection instead.
 */
export const FIST_MAX_DISTANCE = 0.15;
/** How much farther (ratio) a tip must be vs its PIP to count as extended. */
export const FINGER_EXTENSION_THRESHOLD = 0.3;
/** Consecutive pinch frames before it's a confirmed hold (~300ms @ 30fps). */
export const GESTURE_HOLD_FRAMES = 10;
