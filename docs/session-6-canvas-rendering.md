# Session 6 — Canvas Rendering & Hand Overlay

Everything is now visible: the 21-landmark hand skeleton, a bounding box, the
3×3 puzzle grid + pieces, and a state-aware status bar.

## Layer stack (bottom → top, by z-index)

| z | Layer | Element |
| - | --- | --- |
| 0 | webcam | `<video>` (object-fit cover, mirrored) |
| 1 | `layer--puzzle` | `PuzzleGrid` canvas |
| 2 | `layer--overlay` | `SkeletonHands` + `BoundingBox` canvases |
| 3 | `layer--scene` | `SceneCanvas` (Three.js, Session 7) |
| 4 | `layer--ui` | `ControlPanel`, `StatusBar` |
| 5 | `layer--gesture` | `GestureIndicator` |
| 6 | — | `Countdown` |

Each canvas component owns its own `<canvas>` and a `useAnimationFrame` loop that
reads the relevant store via `getState()` and redraws — **no React re-renders**
from per-frame data.

## Files

| File | Role |
| --- | --- |
| `src/hooks/useAnimationFrame.ts` | implemented (was a stub) — drives every renderer |
| `src/components/HandOverlay/SkeletonHands.tsx` | 21 dots (white, glow) + connections; fingertips yellow/larger |
| `src/components/HandOverlay/BoundingBox.tsx` | corner brackets; yellow tracking → green complete |
| `src/components/Puzzle/PuzzleGrid.tsx` | cell borders, empty slots, pieces, dragged (scale 1.1 + shadow), placed (green border) |
| `src/components/ui/StatusBar.tsx` | top-center, state-aware message |
| `src/utils/canvas/canvasHelpers.ts` | + `fitCanvasToClient` |
| `src/utils/constants.ts` | + `FINGER_TIP_INDICES` |

**Removed:** the empty `HandOverlay.tsx` canvas and `ProgressTracker.tsx`
(superseded by `StatusBar`, which includes "X/9 PIECES PLACED").

## Coordinate system (important)

Session 5 used normalized coords; rendering revealed two problems (aspect-ratio
stretch + cursor/skeleton misalignment). Session 6 switches the puzzle to
**viewport pixel space**:

- `PuzzleEngine` now takes a `Viewport` and returns slot centers in px; the grid
  is a square of side `gridSizeRatio × min(vw, vh)`, so it is square on any
  aspect ratio.
- `usePuzzleInteraction` maps the (mirrored) pinch to px:
  `x = (1 - pinch.x) × vw`, `y = pinch.y × vh`.
- Skeleton/bbox draw landmarks the same way (`(1 - x) × W`, `y × H`).

Result: skeleton, pinch cursor, and pieces share one space and line up.

> Known limitation: the `<video>` uses `object-fit: cover` while overlays fill
> the viewport. On webcams whose aspect ratio differs from the viewport (e.g.
> 4:3 on a widescreen), the skeleton can sit slightly off the video hand. The
> skeleton still matches the cursor and pieces (what matters for interaction).
> A future pass can switch to a cover-aware mapping.

## StatusBar states

| Condition | Text | Tone |
| --- | --- | --- |
| countdown | `CAPTURING IN X...` | yellow |
| no pieces | `HANDS TRACKING` | yellow |
| complete | `PUZZLE COMPLETE! MAKE A FIST TO SAVE` | green |
| progress 0 | `ARRANGE THE PUZZLE WITH PINCH` | cyan |
| playing | `X/9 PIECES PLACED` | white |

`SAVING...` is added with the shatter flow (Session 7/8).
