import type { Piece } from '@types';
import { createCanvas, get2dContext, imageDataToCanvas } from '@utils';

/**
 * Turns a (square, grayscale) image into shuffled puzzle pieces, plus helpers
 * for placeholders and responsive resizing. Framework-agnostic.
 */
export class ImageProcessingService {
  /** Slice an image into `rows × cols` tiles, row-major (index 0..n-1). */
  sliceToGrid(imageData: ImageData, rows: number, cols: number): ImageData[] {
    const src = imageDataToCanvas(imageData);
    const tileW = Math.floor(imageData.width / cols);
    const tileH = Math.floor(imageData.height / rows);
    const tiles: ImageData[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dst = createCanvas(tileW, tileH);
        const ctx = get2dContext(dst);
        ctx.drawImage(src, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH);
        tiles.push(ctx.getImageData(0, 0, tileW, tileH));
      }
    }
    return tiles;
  }

  /**
   * Randomize each piece's `currentSlot` (Fisher–Yates). Guarantees the result
   * is not already solved (swaps two if the shuffle is the identity).
   */
  shufflePieces(pieces: Piece[]): Piece[] {
    const positions = pieces.map((_, i) => i);
    for (let i = positions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }
    const isSolved = pieces.every((p, i) => positions[i] === p.id);
    if (isSolved && positions.length > 1) {
      [positions[0], positions[1]] = [positions[1], positions[0]];
    }
    return pieces.map((piece, i) => ({
      ...piece,
      currentSlot: positions[i],
      isPlaced: positions[i] === piece.id,
    }));
  }

  /** Solid gray ImageData for an empty slot. */
  createPlaceholder(width: number, height: number, gray = 32): ImageData {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
      data[i + 3] = 255;
    }
    return new ImageData(data, width, height);
  }

  /**
   * Reassemble pieces into the full image, each placed at its correct slot
   * (`piece.id`). Used to snapshot the solved puzzle for the photo strip.
   */
  assemblePieces(pieces: Piece[], rows: number, cols: number): ImageData {
    const tileW = pieces[0]?.imageData.width ?? 1;
    const tileH = pieces[0]?.imageData.height ?? 1;
    const canvas = createCanvas(tileW * cols, tileH * rows);
    const ctx = get2dContext(canvas);
    for (const piece of pieces) {
      const row = Math.floor(piece.id / cols);
      const col = piece.id % cols;
      ctx.drawImage(imageDataToCanvas(piece.imageData), col * tileW, row * tileH);
    }
    return ctx.getImageData(0, 0, tileW * cols, tileH * rows);
  }

  /** Resize an image (responsive sizing) via canvas scaling. */
  resize(imageData: ImageData, targetWidth: number, targetHeight: number): ImageData {
    const src = imageDataToCanvas(imageData);
    const dst = createCanvas(targetWidth, targetHeight);
    const ctx = get2dContext(dst);
    ctx.drawImage(
      src,
      0,
      0,
      imageData.width,
      imageData.height,
      0,
      0,
      targetWidth,
      targetHeight,
    );
    return ctx.getImageData(0, 0, targetWidth, targetHeight);
  }
}
