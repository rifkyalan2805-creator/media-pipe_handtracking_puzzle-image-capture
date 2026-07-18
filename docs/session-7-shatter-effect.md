# Session 7 — Three.js 3D Shatter Effect

When the completed puzzle is "saved" (make a fist), the 9 pieces become 3D
planes and explode toward the camera, fading out to reveal the live video.

## Flow

```
puzzle complete ──► CompletionFlash (green, 300ms) + StatusBar "MAKE A FIST TO SAVE"
make a fist ──► useShatterTrigger → useEffectStore.startShatter()
                                          │
                 PuzzleGrid (2D) hides ◄──┤── ShatterEffect snapshots pieces
                                          ▼
            ShatterScene.start(pieces): plane mesh + CanvasTexture per piece
                                          │  PhysicsEngine.explode → random v/spin
                                          ▼   rAF: integrate + sync mesh + render (~2s)
            onComplete → finishShatter() + resetPuzzle()  ──► video revealed
```

## Files

| File | Role |
| --- | --- |
| `src/engines/PhysicsEngine.ts` | pure ballistics: `explode(positions)` → `ShardState[]`, `update(shards, dt)` |
| `src/engines/render/ShatterScene.ts` | Three.js scene/camera/lights, meshes, px→world, rAF render loop |
| `src/state/useEffectStore.ts` | `isShattering` + `startShatter`/`finishShatter` |
| `src/hooks/useThreeShatter.ts` | sets up/disposes `ShatterScene`; `triggerShatter(pieces)` |
| `src/hooks/useShatterTrigger.ts` | fist + complete → `startShatter()` |
| `src/components/Effects/ShatterEffect.tsx` | the `layer--scene` canvas; starts the shatter, resets on finish |
| `src/components/Effects/CompletionFlash.tsx` | green flash on completion |

**Removed:** the `SceneCanvas` placeholder and the `ThreeRenderEngine` /
`ShatterEngine` Session-1 stubs (superseded by `ShatterScene` + `PhysicsEngine`).

## Physics (defaults, tunable in `PhysicsEngine`)

| Quantity | Value |
| --- | --- |
| velocity x / y | random(-2, 2) |
| velocity z (toward camera) | random(3, 8) |
| angular velocity x / y | random(-5, 5) rad/s |
| angular velocity z | random(-3, 3) rad/s |
| gravity (ay) | -0.5 |
| fade start / duration | 0.5s / 2s |

## Three.js setup

- `WebGLRenderer({ alpha: true, antialias: true })` on the `layer--scene` canvas.
- `PerspectiveCamera(fov 50, z = 5)`, Ambient (0.9) + Directional (0.5) lights.
- Each piece → `PlaneGeometry` + `MeshStandardMaterial` (transparent, DoubleSide)
  with a `CanvasTexture` built from the piece's `ImageData`.
- **px → world:** the same viewport-pixel grid geometry as `PuzzleGrid`
  (`PuzzleEngine.slotCenter`) is converted to world units via the camera's
  visible extent, so the shards start exactly where the 2D pieces were.
- Disposal: geometries, materials and textures are disposed on finish/unmount.

## Decision: raw Three.js, not React Three Fiber

The spec mixed raw Three.js (A–D) with an R3F `<Canvas>` (E). This uses **raw
`three`** — the project already depends on `three` and follows an engine/hook
pattern, and `PhysicsEngine` + `useThreeShatter` are raw-Three-shaped. Adding
R3F (`@react-three/fiber`) would mean a second, parallel rendering stack.

## Notes

- Bundling `three` pushes the JS bundle to ~860 kB (238 kB gzip). Session 10
  can lazy-load the Effects module so Three.js is only fetched at the end.
- `SAVING...` shows in the StatusBar during the shatter; the actual save to
  storage / photo strip is Session 8.
