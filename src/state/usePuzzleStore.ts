import { create } from 'zustand';
import type { GridSlot, Piece, Vec2 } from '@types';

const SLOT_COUNT = 9;

interface PuzzleStoreState {
  pieces: Piece[];
  gridSlots: GridSlot[];
  /** Piece currently being dragged, or null. */
  draggedPieceId: number | null;
  /** Slot the dragged piece came from (to revert on a failed snap). */
  draggedFromSlot: number | null;
  /** Live position of the dragged piece (viewport pixels). */
  dragPosition: Vec2 | null;
  /** Number of correctly placed pieces (0..9). */
  progress: number;
  isComplete: boolean;
}

interface PuzzleStoreActions {
  initPieces: (pieces: Piece[]) => void;
  dragPiece: (pieceId: number, position: Vec2) => void;
  releasePiece: (pieceId: number) => void;
  snapPiece: (pieceId: number, slotIndex: number) => void;
  resetPuzzle: () => void;
}

export type PuzzleStore = PuzzleStoreState & PuzzleStoreActions;

const EMPTY: PuzzleStoreState = {
  pieces: [],
  gridSlots: [],
  draggedPieceId: null,
  draggedFromSlot: null,
  dragPosition: null,
  progress: 0,
  isComplete: false,
};

/** Puzzle gameplay state. Geometry/snap rules live in `PuzzleEngine`. */
export const usePuzzleStore = create<PuzzleStore>((set) => ({
  ...EMPTY,

  initPieces: (pieces) =>
    set({
      ...EMPTY,
      pieces,
      gridSlots: buildSlots(pieces),
      ...derive(pieces),
    }),

  dragPiece: (pieceId, position) =>
    set((state) => {
      let pieces = state.pieces;
      let draggedFromSlot = state.draggedFromSlot;

      // First move of a new drag: lift the piece out of its slot.
      if (state.draggedPieceId !== pieceId) {
        const piece = pieces.find((p) => p.id === pieceId);
        if (!piece) return {};
        draggedFromSlot = piece.currentSlot;
        pieces = pieces.map((p) =>
          p.id === pieceId ? { ...p, currentSlot: -1, isPlaced: false } : p,
        );
      }

      return {
        pieces,
        draggedPieceId: pieceId,
        draggedFromSlot,
        dragPosition: position,
        gridSlots: buildSlots(pieces),
        ...derive(pieces),
      };
    }),

  releasePiece: (pieceId) =>
    set((state) => {
      const fromSlot = state.draggedFromSlot ?? 0;
      const pieces = state.pieces.map((p) =>
        p.id === pieceId
          ? { ...p, currentSlot: fromSlot, isPlaced: fromSlot === p.id }
          : p,
      );
      return {
        pieces,
        gridSlots: buildSlots(pieces),
        draggedPieceId: null,
        draggedFromSlot: null,
        dragPosition: null,
        ...derive(pieces),
      };
    }),

  snapPiece: (pieceId, slotIndex) =>
    set((state) => {
      const fromSlot = state.draggedFromSlot ?? slotIndex;
      const pieces = state.pieces.map((p) => ({ ...p }));
      const piece = pieces.find((p) => p.id === pieceId);
      if (!piece) return {};

      // Swap with whatever piece already sits in the target slot.
      const occupant = pieces.find(
        (p) => p.currentSlot === slotIndex && p.id !== pieceId,
      );
      if (occupant) {
        occupant.currentSlot = fromSlot;
        occupant.isPlaced = occupant.currentSlot === occupant.id;
      }
      piece.currentSlot = slotIndex;
      piece.isPlaced = slotIndex === piece.id;

      return {
        pieces,
        gridSlots: buildSlots(pieces),
        draggedPieceId: null,
        draggedFromSlot: null,
        dragPosition: null,
        ...derive(pieces),
      };
    }),

  resetPuzzle: () => set({ ...EMPTY }),
}));

/* --- Pure helpers --------------------------------------------------------- */

function buildSlots(pieces: Piece[]): GridSlot[] {
  const slots: GridSlot[] = [];
  for (let i = 0; i < SLOT_COUNT; i++) {
    const piece = pieces.find((p) => p.currentSlot === i);
    slots.push({
      index: i,
      occupied: piece !== undefined,
      pieceId: piece ? piece.id : null,
      correctIndex: i,
    });
  }
  return slots;
}

function derive(pieces: Piece[]): { progress: number; isComplete: boolean } {
  const progress = pieces.filter((p) => p.isPlaced).length;
  return { progress, isComplete: pieces.length > 0 && progress === pieces.length };
}

/* --- Selectors ------------------------------------------------------------ */
export const selectPieces = (s: PuzzleStore): Piece[] => s.pieces;
export const selectGridSlots = (s: PuzzleStore): GridSlot[] => s.gridSlots;
export const selectDraggedPieceId = (s: PuzzleStore): number | null => s.draggedPieceId;
export const selectDragPosition = (s: PuzzleStore): Vec2 | null => s.dragPosition;
export const selectProgress = (s: PuzzleStore): number => s.progress;
export const selectIsComplete = (s: PuzzleStore): boolean => s.isComplete;
