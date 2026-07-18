import type { PhotoCapturePhase } from '@hooks';

interface CountdownProps {
  phase: PhotoCapturePhase;
  count: number;
}

/**
 * Fullscreen countdown overlay (3-2-1) shown while a photo capture is pending.
 * The big yellow number re-mounts each tick (`key={count}`) to replay the
 * fade/scale animation. Purely presentational — driven by `usePhotoCapture`.
 */
export function Countdown({ phase, count }: CountdownProps) {
  if (phase !== 'counting' || count <= 0) return null;

  return (
    <div className="fixed inset-0 z-[6] grid place-items-center bg-black/30 pointer-events-none">
      <span
        key={count}
        className="countdown-number font-extrabold text-yellow-400 select-none"
      >
        {count}
      </span>
    </div>
  );
}
