# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Hand-tracked interactive puzzle: webcam + MediaPipe Hands gesture recognition
drives a 3×3 sliding puzzle with a Three.js shatter effect and photo-strip
save/download. Stack: React 19 + Vite + TypeScript, Tailwind CSS v4, Zustand,
Three.js, `@mediapipe/tasks-vision`.

No test runner is configured in this repo (no `test` script, no test files).

## Commands

```bash
npm run dev        # dev server at http://localhost:5173
npm run typecheck  # tsc -b --noEmit, whole project
npm run build      # tsc -b && vite build
npm run preview    # preview production build
npm run lint       # eslint .
```

There is no single-test command — verify changes with `typecheck` + `lint` and
by exercising the feature in the browser (webcam/gesture behavior can't be
unit-tested meaningfully without hardware).

## Architecture

Strict layered/clean architecture — dependencies point **downward only**:
`components → hooks → services/engines → utils/types`. Engines and services
never import React. See [README.md](README.md) for the full directory tree;
the load-bearing rule is the layer table there (who may know about React /
DOM-WebGL / hold domain logic).

- **`engines/`** — pure domain logic, framework-agnostic, unit-testable in
  principle: `GestureEngine` (pinch state machine, dual-hand), `PuzzleEngine`
  (3×3 grid/snap/progress), `PhysicsEngine` (shatter ballistics),
  `GameFlowEngine` (phase machine — see below), `render/ShatterScene`
  (Three.js, the one engine allowed DOM/WebGL access).
- **`services/`** — wrap browser/external capabilities, no React:
  `CameraService`, `HandTrackingService` (MediaPipe), `ScreenshotService`,
  `ImageProcessingService`, `StorageService` (IndexedDB), `DownloadService`.
- **`hooks/`** — the only bridge between services/engines and React lifecycle.
- **`state/`** — Zustand stores are the source of truth for feature state
  (hand, gesture, puzzle, effect, photo, game, toast); engines like
  `GameFlowEngine` read a snapshot of these stores and derive a phase, they
  don't own state themselves.
- **`config/app.config.ts`** — single typed config object (camera resolution,
  MediaPipe thresholds/model paths, target FPS, screenshot options).

### Game flow

`GameFlowEngine.resolve(context)` derives one `GamePhase` from snapshots of
the feature stores: `idle → countdown → capturing → processing → puzzle →
complete → shattering → (saving) → idle | strip_full → done`. `useGameFlow`
writes the resolved phase to `useGameStore` and auto-starts capture from
`idle` after a hand has been visible for `AUTO_START_DELAY_MS` (5s) — there is
no manual "Capture" button anymore. `useGameNotifications` fires toasts off
phase/progress/save transitions via transient subscriptions (no re-renders).

`useTouchFallback` drives the same `PuzzleEngine` drag/snap via mouse/touch
pointer events whenever `handCount === 0`, so the puzzle stays playable
without a working camera.

### Path aliases

`@ @components @hooks @services @engines @state @utils @types @config` (each
with a `/*` wildcard form). Defined in **two places that must stay in sync**:
`vite.config.ts` (`resolve.alias`) and `tsconfig.app.json` (`compilerOptions.paths`).
Adding a new alias means editing both.

### MediaPipe model/wasm loading

`src/config/app.config.ts` pulls the hand-landmarker model and the WASM
fileset from external CDNs (`storage.googleapis.com`, `cdn.jsdelivr.net`) at a
version pinned in the `MEDIAPIPE_VERSION` constant. That constant must match
the installed `@mediapipe/tasks-vision` version in `package.json` — bump both
together, or the WASM fileset and JS bundle can drift out of sync.

### Styling

Tailwind CSS v4 via `@tailwindcss/vite` — no `tailwind.config.js`; enabled by
`@import 'tailwindcss';` at the top of `src/index.css`. Custom theme tokens
(`--color-tracking-yellow`, `--color-complete-green`) are declared with
`@theme` in that same file and mirrored as raw-hex constants in
`utils/constants.ts` for canvas drawing (canvas can't use CSS classes). Class
names are composed with `cn()` (`utils/cn.ts` = `clsx` + `tailwind-merge`).

## Docs

`docs/session-N-*.md` are dated design notes written session-by-session as
features were built (gesture recognition, screenshot/image processing, puzzle
engine, canvas rendering, shatter effect, photo strip, game flow). Check the
relevant one before making non-trivial changes to that subsystem — they
contain the "why" behind state machines and thresholds that isn't in code
comments.
