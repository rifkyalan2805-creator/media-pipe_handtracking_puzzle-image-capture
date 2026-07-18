import type { CameraConfig } from '@types';

/**
 * Wraps the `getUserMedia` lifecycle: request, hold and release the webcam
 * MediaStream. Framework-agnostic (no React, no <video> binding) so it can be
 * reused and unit-tested independently. Binding the stream to a video element
 * is the caller's responsibility (see `useWebcam`).
 */
export class CameraService {
  private stream: MediaStream | null = null;

  /** Request a webcam stream. Releases any previously held stream first. */
  async start(config: CameraConfig = {}): Promise<MediaStream> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        'Camera API (getUserMedia) is unavailable. Use HTTPS or localhost and a supported browser.',
      );
    }

    this.stop();

    const { width, height, facingMode = 'user' } = config;
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode,
        ...(width ? { width: { ideal: width } } : {}),
        ...(height ? { height: { ideal: height } } : {}),
      },
    });

    return this.stream;
  }

  /** Stop all tracks and release the stream. */
  stop(): void {
    if (!this.stream) return;
    for (const track of this.stream.getTracks()) track.stop();
    this.stream = null;
  }

  getStream(): MediaStream | null {
    return this.stream;
  }
}
