import { useEffect, useRef } from 'react';
import type { Vec2 } from '@types';
import { PuzzleEngine } from '@engines';
import { useGestureStore, usePuzzleStore } from '@state';

/**
 * Turns pinch gestures into puzzle drag-and-drop:
 *   pinch near a piece → pick up → follow the pinch → release → snap to slot.
 *
 * Works in viewport pixels: the raw (mirrored) pinch position is mapped to
 * screen px so the cursor lines up with the hand the user sees and with the
 * pieces. Listens transiently to `useGestureStore` (runs every frame, no
 * re-renders) and drives `usePuzzleStore` via the `PuzzleEngine` geometry.
 */
export function usePuzzleInteraction(): void {
  const engineRef = useRef<PuzzleEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = new PuzzleEngine();
  }

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    let activeHand: number | null = null;
    let grabOffset: Vec2 = { x: 0, y: 0 };

    const unsubscribe = useGestureStore.subscribe((state) => {
      const store = usePuzzleStore.getState();
      if (store.pieces.length === 0) return;

      const vp = { width: window.innerWidth, height: window.innerHeight };

      // Follow the same hand for the whole drag; otherwise pick any pinch.
      const pinch =
        activeHand !== null
          ? state.gestures.find(
              (g) => g.handIndex === activeHand && g.gesture === 'pinch' && g.pinchPosition,
            )
          : state.gestures.find((g) => g.gesture === 'pinch' && g.pinchPosition);

      if (pinch?.pinchPosition) {
        // Mirror x (CSS-mirrored webcam) and scale to viewport pixels.
        const cursor: Vec2 = {
          x: (1 - pinch.pinchPosition.x) * vp.width,
          y: pinch.pinchPosition.y * vp.height,
        };

        if (store.draggedPieceId === null) {
          const start = engine.onPinchStart(store.pieces, cursor, vp);
          if (start) {
            grabOffset = start.offset;
            activeHand = pinch.handIndex;
            store.dragPiece(start.pieceId, engine.onPinchMove(cursor, grabOffset));
          }
        } else {
          store.dragPiece(store.draggedPieceId, engine.onPinchMove(cursor, grabOffset));
        }
        return;
      }

      // No active pinch → release if we were dragging.
      if (store.draggedPieceId !== null) {
        const dropPosition = store.dragPosition ?? engine.slotCenter(0, vp);
        const slot = engine.onPinchRelease(dropPosition, vp);
        if (slot !== null) store.snapPiece(store.draggedPieceId, slot);
        else store.releasePiece(store.draggedPieceId);
        activeHand = null;
      }
    });

    return unsubscribe;
  }, []);
}
