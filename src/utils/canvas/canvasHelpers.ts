/**
 * Resize a canvas backing store to match its CSS size scaled by the device
 * pixel ratio. Returns true if the size actually changed.
 */
export function resizeCanvasToDisplay(canvas: HTMLCanvasElement): boolean {
  const dpr = window.devicePixelRatio || 1;
  const width = Math.floor(canvas.clientWidth * dpr);
  const height = Math.floor(canvas.clientHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    return true;
  }
  return false;
}

/** Clear the entire drawing surface of a 2D context. */
export function clearCanvas(ctx: CanvasRenderingContext2D): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

/** Create a detached canvas of the given pixel size. */
export function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Get a 2D context or throw (centralizes the null check). */
export function get2dContext(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2D canvas context');
  return ctx;
}

/** Render an ImageData onto a fresh canvas (handy for crop/resize via drawImage). */
export function imageDataToCanvas(imageData: ImageData): HTMLCanvasElement {
  const canvas = createCanvas(imageData.width, imageData.height);
  get2dContext(canvas).putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Size a canvas's backing store to its CSS display size (1:1 CSS pixels, no
 * devicePixelRatio scaling) so its pixel space matches `window.inner*`. Returns
 * the size. Cheap to call every frame.
 */
export function fitCanvasToClient(canvas: HTMLCanvasElement): {
  width: number;
  height: number;
} {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  return { width, height };
}
