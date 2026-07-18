# Session 5 — Puzzle Engine Core

3×3 puzzle: pick up a piece with a pinch, drag it with your hand, release to snap
it into a slot. Tracks progress and completion.

## Flow

```
capture → processForPuzzle → Piece[9] ──► usePuzzleStore.initPieces

useGestureStore.gestures (pinch) ──► usePuzzleInteraction
                                          │  PuzzleEngine geometry
                                          ▼
   onPinchStart → pickup nearest piece (≤ pickupRadius)
   onPinchMove  → store.dragPiece(id, pos)        (piece follows cursor)
   onPinchRelease → checkSnap → store.snapPiece(id, slot)  (swap) or releasePiece (revert)
                                          │
                              usePuzzleStore.progress / isComplete ──► <ProgressTracker/>
```

## Files

| File | Role |
| --- | --- |
| `src/engines/PuzzleEngine.ts` | grid geometry, `findNearestPiece`, `checkSnap`, `isCorrectSlot`, `getProgress`, `isComplete`, `onPinch*` |
| `src/state/usePuzzleStore.ts` | `pieces`, `gridSlots`, `draggedPieceId`, `dragPosition`, `progress`, `isComplete` + `initPieces`/`dragPiece`/`releasePiece`/`snapPiece`/`resetPuzzle` |
| `src/hooks/usePuzzleInteraction.ts` | pinch → pickup → drag → snap (drives the store via the engine) |
| `src/components/ui/ProgressTracker.tsx` | "X/9 PIECES PLACED" banner, green on complete |

**Moved:** `PuzzleEngine` `engines/puzzle/` → `engines/PuzzleEngine.ts`;
`usePuzzleStore` `state/stores/` → `state/usePuzzleStore.ts`.

## `Piece` (updated)

```ts
interface Piece {
  id: number;           // 0-8, the correct slot
  currentSlot: number;  // 0-8 current, or -1 while dragging
  imageData: ImageData;
  isPlaced: boolean;    // currentSlot === id
}
```

`ImageProcessingService.shufflePieces` / `useImageProcessing` were updated to
produce this shape.

## Model & coordinates

- **Swap puzzle:** all 9 slots are always filled; dropping a piece on an occupied
  slot **swaps** the two pieces. Solve by getting every `currentSlot === id`.
- **Coordinate space:** normalized screen coords `[0,1]`, **mirrored** (`1 - x`)
  so the pinch cursor lines up with the hand the user sees. The grid is a
  centered square (`PuzzleEngineConfig.gridCenter` / `gridSize`).
- **Pickup radius** `0.12` (≈100px). **Snap radius** = `cellSize × snapRatio`
  (0.5). All tunable via `PuzzleEngineConfig`.
- The dragged piece (`currentSlot = -1`) is positioned at `dragPosition`; a grab
  **offset** keeps it from jumping to the cursor center on pickup.

## Separation of concerns

- `PuzzleEngine` is **pure geometry/rules** — no state, fully testable.
- `usePuzzleStore` is the **authoritative state** (no geometry).
- `usePuzzleInteraction` is the **bridge**: reads pinch from `useGestureStore`,
  asks the engine where/what, mutates the store.

## Not yet (Session 6)

Pieces and the grid are **not drawn** yet — only `ProgressTracker` is visible.
Session 6 renders the 21-landmark overlay, the bounding box, and the puzzle grid
(pieces, empty slots, drag feedback), at which point the drag-and-drop is fully
visible.
