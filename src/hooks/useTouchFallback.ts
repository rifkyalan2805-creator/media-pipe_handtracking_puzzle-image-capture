import { useEffect, useRef } from 'react';
import type { Vec2 } from '@types';
import { PuzzleEngine } from '@engines';
import { useHandStore, usePuzzleStore, selectHandCount } from '@state';

/**
 * Mouse/touch fallback for puzzle drag-and-drop, active only when **no hand**
 * is being tracked. Uses pointer events over the whole viewport and drives the
 * same `usePuzzleStore` actions via the `PuzzleEngine` (in viewport pixels).
 */
export function useTouchFallback(): void {
  const engineRef = useRef<PuzzleEngine | null>(null);
  if (engineRef.current === null) engineRef.current = new PuzzleEngine();

  const handCount = useHandStore(selectHandCount);
  const enabled = handCount === 0;

  useEffect(() => {
    if (!enabled) return;
    const engine = engineRef.current;
    if (!engine) return;

    let offset: Vec2 = { x: 0, y: 0 };
    const viewport = () => ({ width: window.innerWidth, height: window.innerHeight });

    const onPointerDown = (e: PointerEvent) => {
      const store = usePuzzleStore.getState();
      if (store.pieces.length === 0) return;
      const pos: Vec2 = { x: e.clientX, y: e.clientY };
      const start = engine.onPinchStart(store.pieces, pos, viewport());
      if (!start) return;
      offset = start.offset;
      store.dragPiece(start.pieceId, engine.onPinchMove(pos, offset));
    };

    const onPointerMove = (e: PointerEvent) => {
      const store = usePuzzleStore.getState();
      if (store.draggedPieceId === null) return;
      const pos: Vec2 = { x: e.clientX, y: e.clientY };
      store.dragPiece(store.draggedPieceId, engine.onPinchMove(pos, offset));
    };

    const onPointerUp = () => {
      const store = usePuzzleStore.getState();
      if (store.draggedPieceId === null) return;
      const drop = store.dragPosition ?? engine.slotCenter(0, viewport());
      const slot = engine.onPinchRelease(drop, viewport());
      if (slot !== null) store.snapPiece(store.draggedPieceId, slot);
      else store.releasePiece(store.draggedPieceId);
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [enabled]);
}
