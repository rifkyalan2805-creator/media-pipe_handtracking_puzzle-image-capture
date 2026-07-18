import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type {
  HandLandmarkerResult,
  NormalizedLandmark,
} from '@mediapipe/tasks-vision';
import type {
  Hand,
  HandLandmark,
  Handedness,
  HandTrackingConfig,
  HandTrackingResult,
} from '@types';
import { getBoundingBox } from '@utils';

const EMPTY_RESULT: HandTrackingResult = { hands: [], timestamp: 0 };

/**
 * Thin wrapper around MediaPipe Tasks Vision `HandLandmarker`.
 * Owns model init and per-frame inference; knows nothing about React, layout
 * or rendering. Returns our own `Hand[]` shape so downstream code never depends
 * on MediaPipe types directly.
 */
export class HandTrackingService {
  private landmarker: HandLandmarker | null = null;
  private lastVideoTime = -1;
  private lastResult: HandTrackingResult = EMPTY_RESULT;

  get isReady(): boolean {
    return this.landmarker !== null;
  }

  /** Load the wasm fileset + model. Falls back from GPU to CPU when needed. */
  async init(config: HandTrackingConfig): Promise<void> {
    const fileset = await FilesetResolver.forVisionTasks(config.wasmBasePath);
    try {
      this.landmarker = await this.createLandmarker(fileset, config, config.delegate);
    } catch (err) {
      if (config.delegate === 'GPU') {
        // GPU delegate can be unavailable (some mobile browsers / Safari).
        this.landmarker = await this.createLandmarker(fileset, config, 'CPU');
      } else {
        throw err;
      }
    }
  }

  private createLandmarker(
    fileset: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>,
    config: HandTrackingConfig,
    delegate: 'GPU' | 'CPU',
  ): Promise<HandLandmarker> {
    return HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: config.modelAssetPath, delegate },
      runningMode: 'VIDEO',
      numHands: config.maxHands,
      minHandDetectionConfidence: config.minHandDetectionConfidence,
      minHandPresenceConfidence: config.minHandPresenceConfidence,
      minTrackingConfidence: config.minTrackingConfidence,
    });
  }

  /**
   * Run detection on the current video frame. Returns the previous result
   * unchanged when the frame hasn't advanced — this avoids redundant inference
   * and keeps timestamps monotonic, which MediaPipe's VIDEO mode requires.
   */
  detect(video: HTMLVideoElement, timestampMs: number): HandTrackingResult {
    if (!this.landmarker) {
      throw new Error('HandTrackingService not initialized — call init() first');
    }
    if (video.currentTime === this.lastVideoTime) {
      return this.lastResult;
    }
    this.lastVideoTime = video.currentTime;

    const raw = this.landmarker.detectForVideo(video, timestampMs);
    this.lastResult = { hands: mapHands(raw), timestamp: timestampMs };
    return this.lastResult;
  }

  dispose(): void {
    this.landmarker?.close();
    this.landmarker = null;
    this.lastVideoTime = -1;
    this.lastResult = EMPTY_RESULT;
  }
}

/** Convert MediaPipe's result into our framework-agnostic `Hand[]` shape. */
function mapHands(raw: HandLandmarkerResult): Hand[] {
  const hands: Hand[] = [];
  for (let i = 0; i < raw.landmarks.length; i++) {
    const category = raw.handedness[i]?.[0];
    const landmarks = raw.landmarks[i].map(toLandmark);
    hands.push({
      landmarks,
      worldLandmarks: raw.worldLandmarks[i]?.map(toLandmark),
      handedness: (category?.categoryName as Handedness) ?? 'Right',
      score: category?.score ?? 0,
      bbox: getBoundingBox(landmarks),
    });
  }
  return hands;
}

function toLandmark(p: NormalizedLandmark): HandLandmark {
  return { x: p.x, y: p.y, z: p.z };
}
