import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { CameraConfig, WebcamState } from '@types';
import { CameraService } from '@services';

const INITIAL: WebcamState = { stream: null, status: 'idle', error: null };

/**
 * Acquires a webcam stream (via CameraService) and binds it to the given
 * <video> element, exposing the connection status. Cleans up on unmount.
 *
 * `config` is read by primitive fields so passing a new object literal each
 * render does not restart the camera.
 */
export function useWebcam(
  videoRef: RefObject<HTMLVideoElement | null>,
  config: CameraConfig = {},
): WebcamState {
  const [state, setState] = useState<WebcamState>(INITIAL);

  const { width, height, facingMode } = config;

  useEffect(() => {
    const video = videoRef.current;
    const service = new CameraService();
    let cancelled = false;

    async function start(): Promise<void> {
      if (!video) return;
      setState({ stream: null, status: 'requesting', error: null });
      try {
        const stream = await service.start({ width, height, facingMode });
        if (cancelled) {
          service.stop();
          return;
        }
        video.srcObject = stream;
        // muted + playsInline (set on the element) allow autoplay on iOS.
        await video.play().catch(() => undefined);
        if (cancelled) {
          service.stop();
          return;
        }
        setState({ stream, status: 'active', error: null });
      } catch (err) {
        if (cancelled) return;
        setState({
          stream: null,
          status: 'error',
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    void start();

    return () => {
      cancelled = true;
      service.stop();
      if (video) video.srcObject = null;
    };
  }, [videoRef, width, height, facingMode]);

  return state;
}
