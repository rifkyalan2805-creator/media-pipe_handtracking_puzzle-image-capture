import type { BoundingBox } from '@types';
import { clamp, createCanvas, get2dContext, imageDataToCanvas } from '@utils';

/** Extra margin around the hand bounding box when cropping the square. */
const SQUARE_PAD = 1.3;

/**
 * Captures and transforms webcam frames as `ImageData`. Framework-agnostic
 * (no React); works purely with canvas + ImageData so results are reusable for
 * the puzzle pieces and for download/preview.
 */
export class ScreenshotService {
  /** Grab the current video frame as ImageData (raw, unmirrored pixels). */
  capture(video: HTMLVideoElement): ImageData {
    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) {
      throw new Error('Video has no dimensions yet — is the stream playing?');
    }
    const canvas = createCanvas(width, height);
    const ctx = get2dContext(canvas);
    ctx.drawImage(video, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
  }

  /**
   * Crop a centered square around `bbox` (normalized coords). Used to extract
   * the hand region (the yellow tracking box) before slicing into the puzzle.
   */
  cropToSquare(imageData: ImageData, bbox: BoundingBox): ImageData {
    const W = imageData.width;
    const H = imageData.height;
    const side = Math.min(Math.max(bbox.width * W, bbox.height * H) * SQUARE_PAD, W, H);
    const s = Math.max(1, Math.round(side));
    const sx = Math.round(clamp(bbox.centerX * W - s / 2, 0, W - s));
    const sy = Math.round(clamp(bbox.centerY * H - s / 2, 0, H - s));

    const src = imageDataToCanvas(imageData);
    const dst = createCanvas(s, s);
    const ctx = get2dContext(dst);
    ctx.drawImage(src, sx, sy, s, s, 0, 0, s, s);
    return ctx.getImageData(0, 0, s, s);
  }

  /** Convert to grayscale (luminance) — the puzzle pieces are monochrome. */
  toGrayscale(imageData: ImageData): ImageData {
    const out = new Uint8ClampedArray(imageData.data);
    for (let i = 0; i < out.length; i += 4) {
      const lum = 0.299 * out[i] + 0.587 * out[i + 1] + 0.114 * out[i + 2];
      out[i] = lum;
      out[i + 1] = lum;
      out[i + 2] = lum;
    }
    return new ImageData(out, imageData.width, imageData.height);
  }

  /** Encode to a Blob for download. */
  toBlob(imageData: ImageData, format = 'image/png', quality?: number): Promise<Blob> {
    const canvas = imageDataToCanvas(imageData);
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob returned null'));
        },
        format,
        quality,
      );
    });
  }

  /** Encode to a data URL for preview (e.g. <img src>). */
  toDataURL(imageData: ImageData, format = 'image/png'): string {
    return imageDataToCanvas(imageData).toDataURL(format);
  }
}
