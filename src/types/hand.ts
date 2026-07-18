import type { BoundingBox, Vec3 } from './common';

/** A single normalized hand landmark: x,y in [0,1], z is relative depth. */
export type HandLandmark = Vec3;

export type Handedness = 'Left' | 'Right';

/**
 * One detected hand: 21 normalized landmarks plus optional world-space
 * landmarks (metric, origin at the hand's geometric center) and metadata.
 * This is the reusable shape consumed by the gesture engine (Session 4).
 */
export interface Hand {
  landmarks: HandLandmark[];
  worldLandmarks?: HandLandmark[];
  handedness: Handedness;
  score: number;
  /**
   * Axis-aligned bounding box over the landmarks (normalized 0..1). `minX`/`minY`
   * are the top-left corner; also carries `width`/`height`/center. Computed once
   * at detection time so consumers don't recompute it every frame.
   */
  bbox: BoundingBox;
}

/** Configuration for the MediaPipe HandLandmarker. Mirrors task option names. */
export interface HandTrackingConfig {
  /** Max hands to detect (this project uses 2). */
  maxHands: number;
  minHandDetectionConfidence: number;
  minHandPresenceConfidence: number;
  minTrackingConfidence: number;
  /** Inference backend; GPU is faster but falls back to CPU when unavailable. */
  delegate: 'GPU' | 'CPU';
  /** URL/path to the `hand_landmarker.task` model asset. */
  modelAssetPath: string;
  /** Base path to the MediaPipe wasm fileset (must match the package version). */
  wasmBasePath: string;
}

export interface HandTrackingResult {
  hands: Hand[];
  /** Capture timestamp in ms (monotonic, for the MediaPipe video pipeline). */
  timestamp: number;
}

/** Lifecycle status of the hand-tracking pipeline. */
export type HandTrackingStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'running'
  | 'error';
