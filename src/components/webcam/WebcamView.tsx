import type { Ref } from 'react';

interface WebcamViewProps {
  /** Forwarded to the underlying <video> so hooks can bind the stream. */
  ref?: Ref<HTMLVideoElement>;
}

/**
 * Fullscreen webcam video surface (background layer). Purely presentational:
 * the stream is attached by `useWebcam` via the forwarded ref.
 */
export function WebcamView({ ref }: WebcamViewProps) {
  return (
    <video
      ref={ref}
      className="layer layer--webcam"
      autoPlay
      playsInline
      muted
      aria-label="Webcam feed"
    />
  );
}
