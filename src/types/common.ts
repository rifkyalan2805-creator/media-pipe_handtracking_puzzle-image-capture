/** Shared primitive types used across the whole app. */

export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 extends Vec2 {
  z: number;
}

/** Axis-aligned bounding box (normalized coords) over a set of landmarks. */
export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
}

/** Top-level orchestration phase of the application. */
export type AppPhase = 'boot' | 'ready' | 'running' | 'paused' | 'error';

export interface CameraConfig {
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

export type WebcamStatus = 'idle' | 'requesting' | 'active' | 'error';

export interface WebcamState {
  stream: MediaStream | null;
  status: WebcamStatus;
  error: string | null;
}

export interface ScreenshotOptions {
  filename?: string;
  mimeType?: 'image/png' | 'image/jpeg';
  quality?: number;
}
