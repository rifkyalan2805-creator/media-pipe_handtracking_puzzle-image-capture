import type { GridSlot, Piece, Vec2 } from '@types';
import { distance } from '@utils';

/** Viewport size in CSS pixels. */
export interface Viewport {
  width: number;
  height: number;
}

/**
 * Geometry + rules for the 3×3 puzzle. Pure and stateless (config only). Works
 * in **viewport pixel space** so the grid is square regardless of aspect ratio,
 * and the pinch cursor, hand skeleton and pieces all share one coordinate space.
 * Callers pass the current `Viewport`.
 */
export interface PuzzleEngineConfig {
  rows: number;
  cols: number;
  /** Grid square side as a fraction of min(viewport width, height). */
  gridSizeRatio: number;
  /** Grid center as a fraction of the viewport. */
  center: Vec2;
  /** Snap distance as a fraction of one cell's size. */
  snapRatio: number;
  /** Pickup distance as a fraction of one cell's size. */
  pickupRatio: number;
}

export const DEFAULT_PUZZLE_CONFIG: PuzzleEngineConfig = {
  rows: 3,
  cols: 3,
  gridSizeRatio: 0.6,
  center: { x: 0.5, y: 0.5 },
  snapRatio: 0.5,
  pickupRatio: 0.9,
};

export class PuzzleEngine {
  private readonly config: PuzzleEngineConfig;

  constructor(config: Partial<PuzzleEngineConfig> = {}) {
    this.config = { ...DEFAULT_PUZZLE_CONFIG, ...config };
  }

  get slotCount(): number {
    return this.config.rows * this.config.cols;
  }

  /** Grid square side length in px. */
  gridSide(vp: Viewport): number {
    return this.config.gridSizeRatio * Math.min(vp.width, vp.height);
  }

  /** One cell's side length in px. */
  cellSize(vp: Viewport): number {
    return this.gridSide(vp) / this.config.cols;
  }

  /** Center of slot `index` in viewport pixels. */
  slotCenter(index: number, vp: Viewport): Vec2 {
    const side = this.gridSide(vp);
    const cell = side / this.config.cols;
    const originX = this.config.center.x * vp.width - side / 2;
    const originY = this.config.center.y * vp.height - side / 2;
    const row = Math.floor(index / this.config.cols);
    const col = index % this.config.cols;
    return { x: originX + (col + 0.5) * cell, y: originY + (row + 0.5) * cell };
  }

  /** Build the grid slots (occupancy) from the current pieces. */
  getSlots(pieces: Piece[]): GridSlot[] {
    const slots: GridSlot[] = [];
    for (let i = 0; i < this.slotCount; i++) {
      const piece = pieces.find((p) => p.currentSlot === i) ?? null;
      slots.push({
        index: i,
        occupied: piece !== null,
        pieceId: piece ? piece.id : null,
        correctIndex: i,
      });
    }
    return slots;
  }

  /** Nearest piece (by slot center) within pickup radius of `position` (px). */
  findNearestPiece(pieces: Piece[], position: Vec2, vp: Viewport): number | null {
    let nearestId: number | null = null;
    let nearestDist = this.cellSize(vp) * this.config.pickupRatio;
    for (const piece of pieces) {
      if (piece.currentSlot < 0) continue; // already being dragged
      const d = distance(position, this.slotCenter(piece.currentSlot, vp));
      if (d <= nearestDist) {
        nearestDist = d;
        nearestId = piece.id;
      }
    }
    return nearestId;
  }

  /** Slot whose center is within the snap radius of `dropPosition` (px), else null. */
  checkSnap(dropPosition: Vec2, vp: Viewport): number | null {
    const snapRadius = this.cellSize(vp) * this.config.snapRatio;
    let nearest: number | null = null;
    let nearestDist = snapRadius;
    for (let i = 0; i < this.slotCount; i++) {
      const d = distance(dropPosition, this.slotCenter(i, vp));
      if (d <= nearestDist) {
        nearestDist = d;
        nearest = i;
      }
    }
    return nearest;
  }

  isCorrectSlot(pieceId: number, slotIndex: number): boolean {
    return pieceId === slotIndex;
  }

  /** Number of correctly placed pieces (0..slotCount). */
  getProgress(pieces: Piece[]): number {
    return pieces.filter((p) => p.isPlaced).length;
  }

  isComplete(pieces: Piece[]): boolean {
    return pieces.length > 0 && pieces.every((p) => p.isPlaced);
  }

  // --- Interaction model (pure: returns intentions, mutates nothing) --------

  /** Pick up the nearest piece; returns its id + grab offset (px), or null. */
  onPinchStart(
    pieces: Piece[],
    pinchPosition: Vec2,
    vp: Viewport,
  ): { pieceId: number; offset: Vec2 } | null {
    const pieceId = this.findNearestPiece(pieces, pinchPosition, vp);
    if (pieceId === null) return null;
    const piece = pieces.find((p) => p.id === pieceId);
    if (!piece) return null;
    const center = this.slotCenter(piece.currentSlot, vp);
    return {
      pieceId,
      offset: { x: pinchPosition.x - center.x, y: pinchPosition.y - center.y },
    };
  }

  /** New piece position while dragging (offset keeps it from jumping). */
  onPinchMove(pinchPosition: Vec2, offset: Vec2): Vec2 {
    return { x: pinchPosition.x - offset.x, y: pinchPosition.y - offset.y };
  }

  /** On release, the slot to snap to (or null to revert). */
  onPinchRelease(dropPosition: Vec2, vp: Viewport): number | null {
    return this.checkSnap(dropPosition, vp);
  }
}
