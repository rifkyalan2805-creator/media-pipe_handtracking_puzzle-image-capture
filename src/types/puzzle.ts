import type { Vec2 } from './common';

/**
 * One puzzle piece. `id` is its correct slot (0..8). `currentSlot` is the slot
 * it currently occupies (0..8), or -1 while it is being dragged.
 */
export interface Piece {
  id: number;
  currentSlot: number;
  imageData: ImageData;
  isPlaced: boolean;
}

/** One slot in the 3×3 grid. */
export interface GridSlot {
  index: number;
  occupied: boolean;
  pieceId: number | null;
  /** Which piece id belongs here when solved (== index). */
  correctIndex: number;
}

/** Result of pre-processing a source image into a usable bitmap. */
export interface ProcessedImage {
  width: number;
  height: number;
  bitmap: ImageBitmap | null;
}

export interface ShatterConfig {
  pieceId: number;
  shardCount: number;
  origin: Vec2;
}
