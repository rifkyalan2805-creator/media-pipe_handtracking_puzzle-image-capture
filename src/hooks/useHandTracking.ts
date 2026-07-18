import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { HandTrackingConfig } from '@types';
import { HandTrackingService } from '@services';
import { useHandStore } from '@state';

export interface UseHandTrackingOptions {
  config: HandTrackingConfig;
  /** Cap inference rate; lower on mobile to save battery/CPU. Default 60. */
  targetFps?: number;
  /** Set false to pause the pipeline without unmounting. Default true. */
  enabled?: boolean;
}

/** HAVE_CURRENT_DATA — enough data for the current playback position. */
const HAVE_CURRENT_DATA = 2;

/**
 * Initializes MediaPipe HandLandmarker and runs per-frame detection inside a
 * `requestAnimationFrame` loop, pushing results into the hand store. Any
 * component can then read landmarks via `useHandStore` selectors — this is the
 * reusable foundation for the gesture engine (Session 4).
 */
export function useHandTracking(
  videoRef: RefObject<HTMLVideoElement | null>,
  options: UseHandTrackingOptions,
): void {
  const { config, targetFps = 60, enabled = true } = options;

  const setHands = useHandStore((s) => s.setHands);
  const setStatus = useHandStore((s) => s.setStatus);

  // Latest values held in refs so the rAF closure never goes stale and the
  // effect doesn't re-run (and re-load the model) when they change.
  const configRef = useRef(config);
  configRef.current = config;
  const fpsRef = useRef(targetFps);
  fpsRef.current = targetFps;

  useEffect(() => {
    if (!enabled) return;

    const service = new HandTrackingService();
    let rafId = 0;
    let disposed = false;
    let running = false;
    let lastFrameAt = 0;

    function loop(now: number): void {
      rafId = requestAnimationFrame(loop);

      const video = videoRef.current;
      if (!video || video.readyState < HAVE_CURRENT_DATA) return;

      // Throttle inference to the target FPS (key mobile optimization).
      const minInterval = 1000 / Math.max(1, fpsRef.current);
      if (now - lastFrameAt < minInterval) return;
      lastFrameAt = now;

      try {
        const result = service.detect(video, now);
        setHands(result.hands, result.timestamp);
        if (!running) {
          running = true;
          setStatus('running');
        }
      } catch {
        // Ignore transient per-frame errors; keep the loop alive.
      }
    }

    setStatus('loading');
    service
      .init(configRef.current)
      .then(() => {
        if (disposed) {
          service.dispose();
          return;
        }
        setStatus('ready');
        rafId = requestAnimationFrame(loop);
      })
      .catch((err: unknown) => {
        if (disposed) return;
        setStatus('error', err instanceof Error ? err.message : String(err));
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      service.dispose();
      setStatus('idle');
    };
  }, [enabled, videoRef, setHands, setStatus]);
}
