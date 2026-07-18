import type { HandTrackingConfig } from '@types';

/** Central, typed configuration object for the whole app. */
export interface AppConfig {
  handTracking: HandTrackingConfig;
  camera: {
    width: number;
    height: number;
    /** Lower resolution used on mobile for better throughput. */
    mobileWidth: number;
    mobileHeight: number;
    facingMode: 'user' | 'environment';
  };
  performance: {
    desktopTargetFps: number;
    mobileTargetFps: number;
  };
  screenshot: { mimeType: 'image/png'; filenamePrefix: string };
}

/**
 * Pinned to the installed @mediapipe/tasks-vision version so the runtime wasm
 * fileset always matches the JS bundle. Bump this together with the dependency.
 */
const MEDIAPIPE_VERSION = '0.10.35';

export const appConfig: AppConfig = {
  handTracking: {
    maxHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
    delegate: 'GPU',
    modelAssetPath:
      'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
    wasmBasePath: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`,
  },
  camera: {
    width: 1280,
    height: 720,
    mobileWidth: 640,
    mobileHeight: 480,
    facingMode: 'user',
  },
  performance: {
    desktopTargetFps: 60,
    mobileTargetFps: 30,
  },
  screenshot: { mimeType: 'image/png', filenamePrefix: 'hand-puzzle' },
};
