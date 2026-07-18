import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { BoundingBox } from '@types';
import { ScreenshotService } from '@services';

export type PhotoCapturePhase = 'idle' | 'counting' | 'capturing' | 'done';

export interface UsePhotoCaptureOptions {
  /** Countdown start value (default 3). */
  countdownFrom?: number;
  /** Called once with the cropped square frame when capture finishes. */
  onComplete?: (frame: ImageData) => void;
  /** Play a short beep each countdown tick (default false). */
  beep?: boolean;
}

export interface UsePhotoCaptureResult {
  phase: PhotoCapturePhase;
  /** Current countdown number (3 → 1), or 0 outside counting. */
  count: number;
  capturedFrame: ImageData | null;
  startCapture: () => void;
  getCapturedFrame: () => ImageData | null;
  reset: () => void;
}

/** Full-frame box → cropToSquare yields the largest centered square (the scene). */
const CENTER_SQUARE_BBOX: BoundingBox = {
  minX: 0,
  minY: 0,
  maxX: 1,
  maxY: 1,
  width: 1,
  height: 1,
  centerX: 0.5,
  centerY: 0.5,
};

/**
 * Drives the photo-booth capture flow: `startCapture()` runs a 3-2-1 countdown,
 * then grabs the current frame and crops it to the centered square of the frame
 * (the scene). `onComplete` receives the square ImageData, ready for the puzzle.
 */
export function usePhotoCapture(
  videoRef: RefObject<HTMLVideoElement | null>,
  options: UsePhotoCaptureOptions = {},
): UsePhotoCaptureResult {
  const [phase, setPhase] = useState<PhotoCapturePhase>('idle');
  const [count, setCount] = useState(0);
  const [capturedFrame, setCapturedFrame] = useState<ImageData | null>(null);

  const serviceRef = useRef(new ScreenshotService());
  const capturedRef = useRef<ImageData | null>(null);
  const timerRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const doCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      setPhase('idle');
      return;
    }
    setPhase('capturing');
    // Always crop the centered square of the full frame (the scene), regardless
    // of whether a hand is visible — the hand used to trigger the capture must
    // not become the puzzle subject.
    const bbox = CENTER_SQUARE_BBOX;
    const frame = serviceRef.current.capture(video);
    const square = serviceRef.current.cropToSquare(frame, bbox);
    capturedRef.current = square;
    setCapturedFrame(square);
    setPhase('done');
    optionsRef.current.onComplete?.(square);
  }, [videoRef]);

  const startCapture = useCallback(() => {
    if (phaseRef.current === 'counting' || phaseRef.current === 'capturing') return;
    const from = Math.max(1, optionsRef.current.countdownFrom ?? 3);
    clearTimer();
    setPhase('counting');
    setCount(from);
    if (optionsRef.current.beep) beep(880);

    let current = from;
    timerRef.current = window.setInterval(() => {
      current -= 1;
      if (current > 0) {
        setCount(current);
        if (optionsRef.current.beep) beep(880);
      } else {
        clearTimer();
        setCount(0);
        if (optionsRef.current.beep) beep(1320);
        doCapture();
      }
    }, 1000);
  }, [clearTimer, doCapture]);

  const reset = useCallback(() => {
    clearTimer();
    capturedRef.current = null;
    setCapturedFrame(null);
    setCount(0);
    setPhase('idle');
  }, [clearTimer]);

  const getCapturedFrame = useCallback(() => capturedRef.current, []);

  // Clear any pending timer on unmount.
  useEffect(() => clearTimer, [clearTimer]);

  return { phase, count, capturedFrame, startCapture, getCapturedFrame, reset };
}

/** Tiny WebAudio beep; failures (autoplay policy, no audio) are ignored. */
function beep(frequency: number): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
    osc.onended = () => void ctx.close();
  } catch {
    // ignore audio errors
  }
}
