# Hand Puzzle — MediaPipe Hands + Three.js

Interactive webcam puzzle controlled by hand gestures. Built with **React + Vite
+ TypeScript**, **Tailwind CSS v4** (+ `clsx` / `tailwind-merge`), **MediaPipe
Hands** (via `@mediapipe/tasks-vision`), **Three.js**, **Zustand**, and the
**Canvas API**.

> **Status:** Sessions 1–3 done (setup + webcam/hand tracking + gesture
> recognition). Remaining feature engines (image, puzzle, render, shatter,
> screenshot) are typed stubs.

## Getting started

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm run typecheck  # type-check the whole project
npm run build      # production build
npm run lint       # lint
```

## Architecture (clean / layered)

Dependencies point **downward** only: components → hooks → services/engines →
utils/types. Engines and services never import React.

```
src/
├── components/   # Presentational React (the "view" / layers). No domain logic.
│   ├── layout/      #   AppLayout — composes the fullscreen layer stack
│   ├── webcam/      #   WebcamView (background video)
│   ├── HandOverlay/ #   SkeletonHands + BoundingBox + GestureIndicator (canvas)
│   ├── Puzzle/      #   PuzzleGrid (grid + pieces canvas)
│   ├── PhotoBooth/  #   Countdown, PhotoStrip, PhotoStripModal, ActionButtons
│   ├── Effects/     #   ShatterEffect (Three.js) + CompletionFlash
│   └── ui/          #   ControlPanel, StatusBar (HUD)
│
├── hooks/        # Bridge layer: connect services/engines to React lifecycle.
│                 #   useWebcam, useHandTracking, useGestureRecognition,
│                 #   usePhotoCapture, useImageProcessing, useAnimationFrame
│
├── services/     # Wrap external/browser capabilities (framework-agnostic).
│   ├── camera/                  #   CameraService — getUserMedia lifecycle
│   ├── mediapipe/               #   HandTrackingService — MediaPipe HandLandmarker
│   ├── ScreenshotService.ts     #   capture / crop / grayscale / blob / dataURL
│   ├── ImageProcessingService.ts #  slice 3×3 / shuffle / assemble / resize
│   ├── StorageService.ts        #   photo strips → IndexedDB (+ localStorage)
│   └── DownloadService.ts       #   composite strip PNG + download
│
├── engines/      # Pure domain logic, no React/DOM coupling (unit-testable).
│   ├── GestureEngine.ts #  landmarks → gesture (pinch state machine, dual-hand)
│   ├── PuzzleEngine.ts  #  3×3 grid geometry, snap, progress, interaction model
│   ├── PhysicsEngine.ts #  shatter ballistics (velocity, spin, gravity, fade)
│   ├── GameFlowEngine.ts #  game phase machine (idle → … → done)
│   └── render/          #  ShatterScene — Three.js scene/camera/meshes
│
├── state/        # Zustand stores (global reactive state).
│   ├── stores/             #   useAppStore, useHandStore, useSettingsStore
│   ├── useGestureStore.ts  #   recognized gestures (per hand)
│   ├── usePuzzleStore.ts   #   pieces, grid slots, drag/snap, progress
│   ├── useEffectStore.ts   #   shatter orchestration
│   ├── usePhotoStore.ts    #   photo strip (current, saved, modal)
│   ├── useGameStore.ts     #   current game phase
│   └── useToastStore.ts    #   toast notifications
│
├── utils/        # Stateless helpers + constants.
│                 #   math, canvas, device, handMath, gestureMath, constants
├── types/        # Shared TypeScript types (single source of truth).
├── config/       # Central typed app configuration.
├── App.tsx       # Root component (renders AppLayout)
└── main.tsx      # React entry point
```

### Layer responsibilities at a glance

| Layer        | Knows about React? | Knows about DOM/WebGL? | Holds domain logic? |
| ------------ | :----------------: | :--------------------: | :-----------------: |
| components   |         yes        |        minimal         |         no          |
| hooks        |         yes        |     via refs only      |         no          |
| services     |         no         |          yes           |         no          |
| engines      |         no         |   yes (render only)    |        yes          |
| state        |         yes        |          no            |         no          |
| utils/types  |         no         |          no            |         no          |

## Path aliases

Configured in both `vite.config.ts` and `tsconfig.app.json`:

`@/* @components/* @hooks/* @services/* @engines/* @state/* @utils/* @types/* @config/*`

## Styling

Tailwind CSS v4 via the `@tailwindcss/vite` plugin — no `tailwind.config.js`
needed (CSS-first). It is enabled by a single `@import 'tailwindcss';` at the
top of [`src/index.css`](src/index.css). Components use utility classes; the few
genuinely custom rules (fullscreen layer stacking, gesture-indicator animation)
remain as plain CSS in the same file.

**Theme tokens** are defined with `@theme` in `index.css`:
`--color-tracking-yellow` (#ffd700) and `--color-complete-green` (#22c55e),
which generate utilities like `text-tracking-yellow` / `bg-complete-green` and
are mirrored as raw-hex constants in [`utils/constants.ts`](src/utils/constants.ts)
for canvas drawing (which can't use classes).

Class names are composed with `cn()` ([`utils/cn.ts`](src/utils/cn.ts)) =
`clsx` + `tailwind-merge`, for conditional classes with conflict resolution.

## Roadmap (per session)

1. ✅ Project setup & architecture (incl. Tailwind CSS v4)
2. ✅ Webcam + hand tracking (`CameraService`, `HandTrackingService`, `useWebcam`, `useHandTracking`)
3. ✅ Gesture recognition (`GestureEngine` + `useGestureRecognition` + `useGestureStore` + `GestureIndicator`) — see [docs/session-3-gesture-recognition.md](docs/session-3-gesture-recognition.md)
4. ✅ Screenshot & image processing (`ScreenshotService`, `ImageProcessingService`, `usePhotoCapture`, `useImageProcessing`, `Countdown`) — see [docs/session-4-screenshot-image-processing.md](docs/session-4-screenshot-image-processing.md)
5. ✅ Puzzle engine core (`PuzzleEngine`, `usePuzzleStore`, `usePuzzleInteraction`) — see [docs/session-5-puzzle-engine.md](docs/session-5-puzzle-engine.md)
6. ✅ Canvas rendering & hand overlay (`SkeletonHands`, `BoundingBox`, `PuzzleGrid`, `StatusBar`) — see [docs/session-6-canvas-rendering.md](docs/session-6-canvas-rendering.md)
7. ✅ Three.js 3D shatter effect (`PhysicsEngine`, `ShatterScene`, `useThreeShatter`, `ShatterEffect`) — see [docs/session-7-shatter-effect.md](docs/session-7-shatter-effect.md)
8. ✅ Photo strip & save (`StorageService`, `DownloadService`, `usePhotoSave`, `PhotoStrip`, `PhotoStripModal`) — see [docs/session-8-photo-strip-save.md](docs/session-8-photo-strip-save.md)
9. ✅ UI polish & game flow (`GameFlowEngine`, `LoadingScreen`, `Toast`, transitions, responsive, touch fallback) — see [docs/session-9-game-flow.md](docs/session-9-game-flow.md)
10. Performance & deployment
