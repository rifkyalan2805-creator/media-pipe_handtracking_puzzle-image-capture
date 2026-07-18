import { useEffect, useRef } from 'react';
import { AUTO_START_DELAY_MS, GameFlowEngine } from '@engines';
import type { GamePhase } from '@engines';
import {
  useEffectStore,
  useGameStore,
  useHandStore,
  usePhotoStore,
  usePuzzleStore,
  selectHandCount,
  selectIsComplete,
  selectIsShattering,
} from '@state';

type CapturePhase = 'idle' | 'counting' | 'capturing' | 'done';

/**
 * Derives the game phase from the feature stores and writes it to
 * `useGameStore`. Also owns the idle auto-start: once a hand has been visible
 * for `AUTO_START_DELAY_MS`, it fires `onAutoStart` (which begins the capture
 * countdown) — replacing the manual capture button.
 */
export function useGameFlow(
  capturePhase: CapturePhase,
  onAutoStart: () => void,
): GamePhase {
  const engineRef = useRef<GameFlowEngine | null>(null);
  if (engineRef.current === null) engineRef.current = new GameFlowEngine();

  const handCount = useHandStore(selectHandCount);
  const pieceCount = usePuzzleStore((s) => s.pieces.length);
  const isComplete = usePuzzleStore(selectIsComplete);
  const isShattering = useEffectStore(selectIsShattering);
  const modalOpen = usePhotoStore((s) => s.modalPhotos !== null);
  const setPhase = useGameStore((s) => s.setPhase);

  const phase = engineRef.current.resolve({
    handCount,
    capturePhase,
    pieceCount,
    isComplete,
    isShattering,
    modalOpen,
  });

  useEffect(() => {
    setPhase(phase);
  }, [phase, setPhase]);

  const hasHand = handCount > 0;
  const onAutoStartRef = useRef(onAutoStart);
  onAutoStartRef.current = onAutoStart;

  useEffect(() => {
    if (phase !== 'idle' || !hasHand) return;
    const timer = window.setTimeout(() => onAutoStartRef.current(), AUTO_START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [phase, hasHand]);

  return phase;
}
