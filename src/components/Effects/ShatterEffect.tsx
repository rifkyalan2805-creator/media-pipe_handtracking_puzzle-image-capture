import { useEffect, useRef } from 'react';
import { useThreeShatter } from '@hooks';
import { useEffectStore, usePuzzleStore } from '@state';

/**
 * Three.js overlay (raw `three`, not R3F) that renders the shatter animation.
 * When `useEffectStore.isShattering` turns on, it snapshots the current puzzle
 * pieces and explodes them; when the animation ends it clears the shatter flag
 * and resets the puzzle (revealing the live video underneath).
 */
export function ShatterEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { triggerShatter } = useThreeShatter(canvasRef, {
    onComplete: () => {
      useEffectStore.getState().finishShatter();
      usePuzzleStore.getState().resetPuzzle();
    },
  });

  const isShattering = useEffectStore((s) => s.isShattering);
  const wasShattering = useRef(false);

  useEffect(() => {
    if (isShattering && !wasShattering.current) {
      triggerShatter(usePuzzleStore.getState().pieces);
    }
    wasShattering.current = isShattering;
  }, [isShattering, triggerShatter]);

  return <canvas ref={canvasRef} className="layer layer--scene" aria-hidden="true" />;
}
