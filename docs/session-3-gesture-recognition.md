# Session 3 — Gesture Recognition Engine

Recognizes hand gestures from MediaPipe landmarks and exposes a clean
`{ gesture, confidence, handIndex, pinchPosition, isHolding }` output, plus a
small on-screen indicator.

## Data flow

```
useHandStore.hands ──(transient subscribe)──► GestureEngine.update(hands)
                                                    │  per-hand pinch state machine
                                                    ▼
                                          GestureData { gesture, confidence,
                                                        handIndex, pinchPosition,
                                                        isHolding }
                                                    │
                                    useGestureStore.setGestures(perHand[])
                                                    │
                              selectGestures / selectPrimaryGesture ──► consumers
                                                    │
                                          <GestureIndicator/> (icon per hand)
```

`useGestureRecognition` runs the engine on every hand update **without causing
React re-renders** (transient store subscription); only the small reactive reads
it returns re-render their consumer (`GestureIndicator`).

## Files added / changed

| File | Role |
| --- | --- |
| `src/utils/constants.ts` | + gesture thresholds (see below) |
| `src/utils/handMath.ts` | `getLandmark`, `distance` (2D), `normalizePosition`, `getBoundingBox` |
| `src/utils/gestureMath.ts` | `detectPinch`, `detectFist`, `detectOpenHand`, `isFingerExtended` |
| `src/types/gesture.ts` | `GestureType`, `GestureData`, `PinchData`, `PinchPhase` |
| `src/types/common.ts` | + `BoundingBox` |
| `src/engines/GestureEngine.ts` | state machine, dual-hand, confidence |
| `src/state/useGestureStore.ts` | gesture store: `gestures[]` + `setGestures` / `clearGestures` + selectors |
| `src/hooks/useGestureRecognition.ts` | engine ↔ store bridge; returns `{ gestures }` (one per hand) |
| `src/components/HandOverlay/GestureIndicator.tsx` | floating gesture icon |
| `src/components/HandOverlay/HandOverlay.tsx` | moved from `components/overlay/` |

**Removed (superseded):** `src/engines/gesture/*`, `src/hooks/useGesture.ts`,
`src/components/overlay/*`, and the gesture fields previously on `useHandStore`.

## Constants (`src/utils/constants.ts`)

| Constant | Value | Meaning |
| --- | --- | --- |
| `PINCH_THRESHOLD` | `0.05` | normalized thumb↔index distance for a pinch |
| `FIST_MAX_DISTANCE` | `0.15` | max fingertip→wrist distance for a fist |
| `FINGER_EXTENSION_THRESHOLD` | `0.3` | tip-vs-pip margin for "extended" |
| `GESTURE_HOLD_FRAMES` | `10` | frames a pinch must hold (~300ms @ 30fps) |

## Gestures

- **pinch** — thumb & index tips within `PINCH_THRESHOLD` **and the hand is not
  clenched** (`!detectFist`); anchor = tip midpoint. The fist guard is essential:
  a closed fist also brings thumb + index together, so without it a fist reads as
  a pinch.
- **fist** — all four fingers curled (`!isFingerExtended` for each). Scale-invariant
  (a fixed fingertip→wrist distance fails for hands close to the camera).
- **open** — all four fingers extended (`isFingerExtended`).
- **none** — nothing matched.

`confidence` is `0..1` per gesture; `handIndex` says which hand produced it.

## Pinch state machine (per hand)

```
NONE ──pinch──► PINCH_DETECTED ──hold 10 frames──► PINCH_HOLDING
  ▲                   │                                  │
  └──── release ◄──── PINCH_RELEASED ◄──── release ──────┘
```

`isHolding` is `true` only in `PINCH_HOLDING` — that's the confirmed,
anti-bounce signal downstream features (drag a puzzle piece) should act on.

## Dual-hand support

Each hand is evaluated independently with its own pinch state, so two hands can
gesture at once. `update(hands)` returns **one `GestureData` per hand** (in hand
order, each with its `handIndex`). `useGestureStore` holds the array
(`gestures`), and `GestureIndicator` renders one icon per hand.

> Earlier this returned only a single "primary" gesture, which made the icon
> flicker/jump between hands when both did the same gesture (the winner was a
> per-frame confidence tie-break). Per-hand output removes that entirely.

> Note: this supersedes the earlier dual_stretch / dual_pull_apart idea. The new
> spec models gestures per hand (pinch/fist/open) with a pinch state machine.

## Usage

```ts
import { useGestureStore, selectGestures } from '@state';

const gestures = useGestureStore(selectGestures); // GestureData[] (one per hand)
gestures.forEach((g) => g.gesture /* 'pinch' | 'fist' | 'open' */);

// or standalone (no store / no React):
import { GestureEngine } from '@engines';
const perHand = new GestureEngine().update(hands); // GestureData[]
```

## Notes / limitations

- Thresholds are fixed normalized distances, so they are slightly sensitive to
  how far the hand is from the camera. Tune in `constants.ts`.
- `GestureIndicator` flips x (`1 - x`) because the webcam layer is CSS-mirrored.
- Hand order from MediaPipe is mostly stable but not guaranteed; per-hand state
  is keyed by array index.
