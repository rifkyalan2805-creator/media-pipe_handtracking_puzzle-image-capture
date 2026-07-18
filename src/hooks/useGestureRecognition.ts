import { useEffect, useRef } from 'react';
import type { GestureData } from '@types';
import { GestureEngine } from '@engines';
import { useHandStore, useGestureStore } from '@state';

export interface GestureRecognitionResult {
  /** One gesture per active hand (excludes 'none'). */
  gestures: GestureData[];
}

/**
 * Runs the GestureEngine against live hand data and writes the per-hand results
 * into `useGestureStore`. Uses a transient hand-store subscription so the engine
 * runs every frame WITHOUT causing React re-renders; only the reactive read
 * returned here re-renders its consumer.
 */
export function useGestureRecognition(): GestureRecognitionResult {
  const engineRef = useRef<GestureEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = new GestureEngine();
  }

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.reset();

    const { setGestures, clearGestures } = useGestureStore.getState();

    const unsubscribe = useHandStore.subscribe((state, prev) => {
      if (state.hands === prev.hands) return; // only react to hand updates
      if (state.hands.length === 0) {
        clearGestures();
        return;
      }
      const active = engine.update(state.hands).filter((g) => g.gesture !== 'none');
      if (active.length === 0) clearGestures();
      else setGestures(active);
    });

    return unsubscribe;
  }, []);

  const gestures = useGestureStore((s) => s.gestures);
  return { gestures };
}
