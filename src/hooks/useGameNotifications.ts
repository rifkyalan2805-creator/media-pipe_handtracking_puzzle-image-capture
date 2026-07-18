import { useEffect } from 'react';
import {
  useGameStore,
  usePhotoStore,
  usePuzzleStore,
  useToastStore,
} from '@state';

/**
 * Fires toast notifications on key game events (phase changes, piece placement,
 * strip saves). Uses transient store subscriptions — no re-renders.
 */
export function useGameNotifications(): void {
  useEffect(() => {
    const { addToast } = useToastStore.getState();

    let prevPhase = useGameStore.getState().phase;
    let prevPieceCount = usePuzzleStore.getState().pieces.length;
    let prevProgress = usePuzzleStore.getState().progress;
    let prevPhotoCount = usePhotoStore.getState().currentPhotos.length;

    const unsubGame = useGameStore.subscribe((s) => {
      if (s.phase === prevPhase) return;
      if (s.phase === 'complete') addToast('Puzzle Complete! Make a fist to save');
      if (s.phase === 'strip_full') addToast('All done! Download your photo strip');
      prevPhase = s.phase;
    });

    const unsubPuzzle = usePuzzleStore.subscribe((s) => {
      const count = s.pieces.length;
      if (prevPieceCount === 0 && count > 0) addToast('Photo captured!');
      if (count > 0 && !s.isComplete && s.progress > prevProgress) {
        addToast('Puzzle piece placed!');
      }
      prevPieceCount = count;
      prevProgress = s.progress;
    });

    const unsubPhoto = usePhotoStore.subscribe((s) => {
      if (s.currentPhotos.length > prevPhotoCount) addToast('Saved to strip!');
      prevPhotoCount = s.currentPhotos.length;
    });

    return () => {
      unsubGame();
      unsubPuzzle();
      unsubPhoto();
    };
  }, []);
}
