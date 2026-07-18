import { useEffect, useRef } from 'react';
import type { Piece } from '@types';
import { ImageProcessingService, ScreenshotService, StorageService } from '@services';
import {
  useEffectStore,
  useGestureStore,
  usePhotoStore,
  usePuzzleStore,
  STRIP_CAPACITY,
} from '@state';

/** How long a fist must be held (while complete) before saving. */
const HOLD_MS = 1000;

interface SaveServices {
  image: ImageProcessingService;
  screenshot: ScreenshotService;
  storage: StorageService;
}

/**
 * Completion → save flow. When the puzzle is complete and a fist is **held for
 * ~1s**, the solved image is snapshotted, stored in the current strip, and the
 * shatter is triggered. When the strip reaches 3 photos it is persisted and the
 * PhotoStripModal opens.
 */
export function usePhotoSave(): void {
  const servicesRef = useRef<SaveServices | null>(null);
  if (servicesRef.current === null) {
    servicesRef.current = {
      image: new ImageProcessingService(),
      screenshot: new ScreenshotService(),
      storage: new StorageService(),
    };
  }

  // Load any previously saved strips (for filename numbering / persistence).
  useEffect(() => {
    servicesRef.current?.storage
      .getStrips()
      .then((strips) => usePhotoStore.getState().setSavedStrips(strips))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const services = servicesRef.current;
    if (!services) return;
    let fistStart: number | null = null;

    const unsubscribe = useGestureStore.subscribe((state) => {
      const puzzle = usePuzzleStore.getState();
      const effect = useEffectStore.getState();

      if (!puzzle.isComplete || effect.isShattering) {
        fistStart = null;
        return;
      }
      if (!state.gestures.some((g) => g.gesture === 'fist')) {
        fistStart = null;
        return;
      }

      const now = Date.now();
      if (fistStart === null) {
        fistStart = now;
        return;
      }
      if (now - fistStart < HOLD_MS) return;

      fistStart = null;
      void save(services, puzzle.pieces);
      effect.startShatter();
    });

    return unsubscribe;
  }, []);
}

async function save(services: SaveServices, pieces: Piece[]): Promise<void> {
  const solved = services.image.assemblePieces(pieces, 3, 3);
  const dataURL = services.screenshot.toDataURL(solved);

  const store = usePhotoStore.getState();
  store.addPhoto(dataURL);

  const photos = usePhotoStore.getState().currentPhotos;
  if (photos.length < STRIP_CAPACITY) return;

  const completed = [...photos];
  await services.storage.saveStrip(completed);
  const strips = await services.storage.getStrips();

  const after = usePhotoStore.getState();
  after.setSavedStrips(strips);
  after.startNewStrip();
  after.openModal(completed);
}
