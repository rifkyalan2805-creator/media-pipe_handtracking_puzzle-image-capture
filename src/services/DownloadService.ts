import { createCanvas, get2dContext } from '@utils';

const PHOTO_W = 360;
const PAD = 24;
const GAP = 18;
const LABEL_H = 30;
const BORDER = 3;

/**
 * Composites the photo strip into a single photo-booth-style PNG and triggers
 * a browser download.
 */
export class DownloadService {
  /** Stack the photos vertically with borders + labels → PNG blob. */
  async generateStripImage(photos: string[]): Promise<Blob> {
    const images = await Promise.all(photos.map(loadImage));
    const heights = images.map((img) => Math.round(PHOTO_W * (img.height / img.width)));

    const width = PAD * 2 + PHOTO_W;
    const height =
      PAD * 2 + heights.reduce((sum, h) => sum + h + LABEL_H + GAP, 0) - GAP;

    const canvas = createCanvas(width, height);
    const ctx = get2dContext(canvas);
    ctx.fillStyle = '#0f0f0f';
    ctx.fillRect(0, 0, width, height);

    const dateStr = formatLabelDate(new Date());
    let y = PAD;
    images.forEach((img, i) => {
      const h = heights[i];
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(PAD - BORDER, y - BORDER, PHOTO_W + BORDER * 2, h + BORDER * 2);
      ctx.drawImage(img, PAD, y, PHOTO_W, h);

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 14px system-ui, -apple-system, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${dateStr} — #${String(i + 1).padStart(2, '0')}`, PAD, y + h + LABEL_H / 2 + 3);
      y += h + LABEL_H + GAP;
    });

    return canvasToBlob(canvas);
  }

  /** Trigger a browser download of `blob` as `filename`. */
  download(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  /** Download a single photo straight from its data URL (no re-encoding). */
  downloadPhoto(dataURL: string, filename: string): void {
    const anchor = document.createElement('a');
    anchor.href = dataURL;
    anchor.download = filename;
    anchor.click();
  }
}

/** `photostrip_YYYYMMDD_NNN.png` */
export function stripFilename(index: number): string {
  return `photostrip_${dateStamp()}_${String(index).padStart(3, '0')}.png`;
}

/** `photo_YYYYMMDD_NN.png` (single photo). */
export function photoFilename(index: number): string {
  return `photo_${dateStamp()}_${String(index).padStart(2, '0')}.png`;
}

function dateStamp(): string {
  const now = new Date();
  return `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load strip image'));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Canvas toBlob returned null'));
    }, 'image/png');
  });
}

function formatLabelDate(date: Date): string {
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
