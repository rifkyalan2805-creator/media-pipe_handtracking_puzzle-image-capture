import type { WebcamStatus } from '@types';
import { useHandStore, selectTrackingStatus } from '@state';

interface LoadingScreenProps {
  webcamStatus: WebcamStatus;
  webcamError: string | null;
}

/**
 * Full-screen boot overlay: camera-permission prompt, then the MediaPipe model
 * loading state. Disappears once hand tracking is actually running.
 */
export function LoadingScreen({ webcamStatus, webcamError }: LoadingScreenProps) {
  const trackingStatus = useHandStore(selectTrackingStatus);

  // Once frames are flowing through the model, we're ready — hide.
  if (trackingStatus === 'running') return null;

  const cameraDenied = webcamStatus === 'error';

  return (
    <div className="fixed inset-0 z-[9] grid place-items-center bg-black text-white loading-screen">
      <div className="flex max-w-sm flex-col items-center gap-5 px-6 text-center">
        {cameraDenied ? (
          <>
            <div className="text-4xl">📷</div>
            <h1 className="text-lg font-bold">Camera access needed</h1>
            <p className="text-sm text-white/70">
              {webcamError ?? 'Please allow camera access to play.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-yellow-400 px-5 py-2 text-sm font-bold text-black transition hover:bg-yellow-300"
            >
              Retry
            </button>
          </>
        ) : (
          <>
            <div className="loading-spinner" />
            <h1 className="text-lg font-bold">Hand Puzzle</h1>
            <p className="text-sm text-white/70">
              {trackingStatus === 'error'
                ? 'Failed to load the hand-tracking model.'
                : webcamStatus === 'requesting'
                  ? 'Starting camera…'
                  : 'Loading hand-tracking model…'}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
