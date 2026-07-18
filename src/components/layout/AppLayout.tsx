import { useRef } from 'react';
import { WebcamView } from '@components/webcam';
import { SkeletonHands, BoundingBox, GestureIndicator } from '@components/HandOverlay';
import { PuzzleGrid } from '@components/Puzzle';
import { Countdown, PhotoStrip, PhotoStripModal } from '@components/PhotoBooth';
import { ShatterEffect, CompletionFlash } from '@components/Effects';
import { ControlPanel, StatusBar, LoadingScreen, Toast } from '@components/ui';
import {
  useWebcam,
  useHandTracking,
  usePhotoCapture,
  useImageProcessing,
  usePuzzleInteraction,
  usePhotoSave,
  useGameFlow,
  useGameNotifications,
  useTouchFallback,
} from '@hooks';
import { usePuzzleStore, useSettingsStore } from '@state';
import { appConfig } from '@config';
import { isMobileDevice } from '@utils';

/**
 * Composition root for the fullscreen layer stack and the game pipeline.
 * Wiring only — camera, tracking, capture, gameplay and orchestration all live
 * in reusable hooks; each visual layer's behavior lives in its own component.
 */
export function AppLayout() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mobile = isMobileDevice();

  // Webcam: request a lower resolution on mobile for throughput.
  const webcam = useWebcam(videoRef, {
    width: mobile ? appConfig.camera.mobileWidth : appConfig.camera.width,
    height: mobile ? appConfig.camera.mobileHeight : appConfig.camera.height,
    facingMode: appConfig.camera.facingMode,
  });

  // Hand tracking: throttle inference FPS on mobile.
  useHandTracking(videoRef, {
    config: appConfig.handTracking,
    targetFps: mobile
      ? appConfig.performance.mobileTargetFps
      : appConfig.performance.desktopTargetFps,
  });

  // Photo capture → image processing → puzzle pieces.
  const { processForPuzzle } = useImageProcessing();
  const initPieces = usePuzzleStore((s) => s.initPieces);
  const { phase, count, startCapture } = usePhotoCapture(videoRef, {
    onComplete: (square) => {
      // Read the grayscale setting at capture time (not render time).
      const grayscale = useSettingsStore.getState().grayscale;
      initPieces(processForPuzzle(square, { grayscale }));
    },
  });

  // Gameplay + orchestration.
  usePuzzleInteraction(); // pinch drag/snap
  useTouchFallback(); // mouse/touch drag when no hand
  usePhotoSave(); // fist-hold → save + shatter
  useGameNotifications(); // toasts
  useGameFlow(phase, startCapture); // phase machine + idle auto-start

  return (
    <div className="app-stage">
      <WebcamView ref={videoRef} />
      <PuzzleGrid />
      <SkeletonHands />
      <BoundingBox />
      {/* Runs gesture recognition (via its hook) and shows the gesture icon. */}
      <GestureIndicator />
      <ShatterEffect />
      <ControlPanel />
      <StatusBar capturePhase={phase} captureCount={count} />
      <PhotoStrip />
      <CompletionFlash />
      <Countdown phase={phase} count={count} />
      <PhotoStripModal />
      <Toast />
      <LoadingScreen webcamStatus={webcam.status} webcamError={webcam.error} />
    </div>
  );
}
