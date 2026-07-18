# Session 4 — Screenshot & Image Processing

Captures a webcam frame, crops it to the hand's square region, converts to
grayscale, and slices it into 9 shuffled puzzle pieces. Includes a 3-2-1
photo-booth countdown.

## Pipeline

```
startCapture() ──► 3-2-1 countdown (1s/step) ──► capture frame (ImageData)
                                                      │  crop to square (hand bbox)
                                                      ▼
                                        onComplete(squareImageData)
                                                      │  processForPuzzle()
                                                      ▼
                            toGrayscale → sliceToGrid(3×3) → shufflePieces
                                                      │
                                          usePuzzleStore.setPieces(Piece[9])
```

## Files

| File | Role |
| --- | --- |
| `src/services/ScreenshotService.ts` | `capture`, `cropToSquare`, `toGrayscale`, `toBlob`, `toDataURL` |
| `src/services/ImageProcessingService.ts` | `sliceToGrid`, `shufflePieces` (Fisher–Yates), `createPlaceholder`, `resize` |
| `src/hooks/usePhotoCapture.ts` | countdown state machine + capture + crop; `{ phase, count, startCapture, getCapturedFrame, reset }` |
| `src/hooks/useImageProcessing.ts` | `processForPuzzle(imageData)` → `Piece[]` |
| `src/components/PhotoBooth/Countdown.tsx` | fullscreen yellow countdown overlay |
| `src/utils/canvas/canvasHelpers.ts` | + `createCanvas`, `get2dContext`, `imageDataToCanvas` |
| `src/types/puzzle.ts` | new `Piece { id, originalIndex, currentPosition, imageData }` |

**Moved / removed:** `ImageProcessingEngine` (was `engines/image/`) is now a
**service** (`services/ImageProcessingService.ts`); the old `ScreenshotService`
stub under `services/screenshot/` was replaced by `services/ScreenshotService.ts`.
The old grid-of-Vec2 `PuzzlePiece` type was replaced by the index-based `Piece`.

## `usePhotoCapture`

```ts
const { phase, count, startCapture } = usePhotoCapture(videoRef, {
  countdownFrom: 3,           // default
  onComplete: (square) => …,  // square ImageData, ready for the puzzle
  beep: false,                // optional WebAudio tick
});
```

- `phase`: `'idle' | 'counting' | 'capturing' | 'done'`.
- At countdown 0 it grabs the frame and crops a square around the **current hand
  bounding box** (`getBoundingBox(hands[0])`); falls back to a centered
  full-frame square when no hand is visible.

## `Piece`

```ts
interface Piece {
  id: number;              // stable id (== originalIndex)
  originalIndex: number;   // correct slot 0..8
  currentPosition: number; // current (shuffled) slot 0..8
  imageData: ImageData;    // grayscale tile
}
```

`shufflePieces` guarantees a non-solved start (swaps two if the shuffle is the
identity). Pieces land in `usePuzzleStore` (`setPieces`), ready for Session 5.

## Temporary wiring

`AppLayout` renders a temporary **📸 Capture** button to trigger `startCapture`.
This is a placeholder — Session 9's `GameFlowEngine` (or a gesture) will drive
the flow. The Countdown overlay and the capture→pieces pipeline are already live.

## Notes

- Capture uses raw (unmirrored) video pixels; cropping uses the raw landmark
  bbox, so they stay consistent. (Display mirroring is a CSS-only concern.)
- `getUserMedia` streams are same-origin, so `getImageData` is not tainted.
