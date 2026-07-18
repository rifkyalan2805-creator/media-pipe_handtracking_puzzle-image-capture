import { useCallback, useRef } from 'react';
import type { Piece } from '@types';
import { ImageProcessingService, ScreenshotService } from '@services';

export interface ProcessForPuzzleOptions {
  /** Convert to grayscale before slicing (default true, per Session 4). */
  grayscale?: boolean;
  rows?: number;
  cols?: number;
}

export interface UseImageProcessingResult {
  processForPuzzle: (imageData: ImageData, options?: ProcessForPuzzleOptions) => Piece[];
}

/**
 * Bridges the image services into React. `processForPuzzle` takes a (square)
 * frame and returns the shuffled puzzle pieces ready for the store. Grayscale is
 * on by default but can be turned off for a color puzzle.
 */
export function useImageProcessing(): UseImageProcessingResult {
  const screenshotRef = useRef(new ScreenshotService());
  const imageRef = useRef(new ImageProcessingService());

  const processForPuzzle = useCallback(
    (imageData: ImageData, options: ProcessForPuzzleOptions = {}): Piece[] => {
      const { grayscale = true, rows = 3, cols = 3 } = options;
      const source = grayscale
        ? screenshotRef.current.toGrayscale(imageData)
        : imageData;
      const tiles = imageRef.current.sliceToGrid(source, rows, cols);
      const pieces: Piece[] = tiles.map((tile, i) => ({
        id: i,
        currentSlot: i,
        imageData: tile,
        isPlaced: true,
      }));
      return imageRef.current.shufflePieces(pieces);
    },
    [],
  );

  return { processForPuzzle };
}
