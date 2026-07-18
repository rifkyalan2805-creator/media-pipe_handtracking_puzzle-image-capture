# Session 9 — UI Polish & Game Flow

A central game-phase machine, a boot/loading screen, toast notifications,
transitions, responsive layout, and a mouse/touch fallback.

## Files

| File | Role |
| --- | --- |
| `src/engines/GameFlowEngine.ts` | `GamePhase` + `resolve(context)` → phase; `AUTO_START_DELAY_MS` |
| `src/state/useGameStore.ts` | current `phase` |
| `src/state/useToastStore.ts` | toast queue |
| `src/hooks/useGameFlow.ts` | derives phase from stores + idle auto-start |
| `src/hooks/useGameNotifications.ts` | fires toasts on phase / progress / save events |
| `src/hooks/useTouchFallback.ts` | pointer drag when no hand is tracked |
| `src/components/ui/LoadingScreen.tsx` | camera-permission + model-loading overlay |
| `src/components/ui/Toast.tsx` | stacked, auto-dismissing toasts |

## Game phases

```
idle → (hand visible 5s) → countdown → capturing → processing → puzzle
puzzle → complete → shattering → (saving) → idle | strip_full → done
```

`GameFlowEngine.resolve` derives the phase from a snapshot of the feature stores
(hand / capture / puzzle / effect / photo) — the stores stay the source of
truth; the engine gives the UI one coherent phase. `useGameFlow` writes it to
`useGameStore` and, in `idle` with a hand visible for `AUTO_START_DELAY_MS`
(5s), calls `startCapture` — **this replaced the temporary Capture button**.

## Toasts

Fired by `useGameNotifications` (transient subscriptions, no re-renders):

| Event | Toast |
| --- | --- |
| pieces created (0 → 9) | `Photo captured!` |
| progress increases | `Puzzle piece placed!` |
| phase → complete | `Puzzle Complete! Make a fist to save` |
| photo added to strip | `Saved to strip!` |
| phase → strip_full | `All done! Download your photo strip` |

Auto-dismiss after 3s.

## Transitions

- LoadingScreen: `fade-in`; spinner.
- StatusBar text: `key={text}` replays a slide-up on each change.
- Puzzle pieces: **staggered entrance** (fade + scale) on a fresh puzzle
  (`ENTRANCE_MS` / `ENTRANCE_STAGGER_MS` in `PuzzleGrid`).
- CompletionFlash / Countdown / Toast: CSS keyframes.

## Responsive & fallback

- **PhotoStrip:** right sidebar on desktop (`md+`), bottom sheet with horizontal
  thumbnails on mobile.
- **Grid:** already sized to `min(vw, vh)` so it scales across desktop / tablet /
  mobile.
- **Touch fallback (`useTouchFallback`):** when `handCount === 0`, pointer
  (mouse/touch) events drive the same puzzle drag/snap via `PuzzleEngine`, so the
  puzzle is playable without a camera/hand.

## Notes

- Bundle still ~870 kB (three.js) — code-splitting is the Session 10 task.
