# Feature inventory: current `0.3.12` source

This is a code verified description of the repository at the November 2026 audit. "Working" means an implementation exists; it does not imply a passing test or polished browser behavior. The public surface is reexported by `src/index.ts`, while the published package's current export map only names `game-reactor/dist`.

| Area | Status | Current behavior and limits |
| --- | --- | --- |
| Game lifecycle | Working with limits | `Game` defines `onReady`, `onDisengaged`, `onUpdate`, `onDraw`, `mount`, `unmount`, `start`, `pause`, and `terminate`. `mount` attaches to a `<canvas>` or creates one inside a container and binds DOM listeners; `unmount` cleans up listeners and owned canvas. `terminate` clears timers and `visibilitychange` listeners. Visibility pause has no automatic resume yet. |
| Timing | Working with limits | `requestAnimationFrame` loop (with `setTimeout` fallback in non-DOM environments) and a fixed-step accumulator (`1 / fps`, default **60**, bounded catch-up up to `0.25s` / 5 substeps). `Game.step(deltaSeconds)` supports deterministic headless stepping. `SystemPerformance` reports measured `fps`. |
| Elements | Working with limits | `GameElementManager` provides `add`, `has`, `get`, `remove`, `clear`, `All`, `update`, `redraw`, and `redrawSorted` (`zIndex` then `pos.y` for 2.5D depth sorting), throwing on duplicate names or missing lookups. `generateConfig` deep-copies nested `pos` and `size`, and `GameElement` preserves passed `collisions`. |
| Canvas viewport | Working with limits | `GameViewport.attachCanvas`/`detachCanvas` manages `HTMLCanvasElement` with DPR backing store scaling and `setTransform`. `drawElement` supports `SpriteConfig` crop/offset/scale as well as raw source drawing; `clientToLogical` maps CSS coordinates to logical pixels; `worldToIso`/`isoToWorld` support isometric 2.5D grids. |
| Images and sprites | Working with limits | `SpriteManager.addSource` loads native `HTMLImageElement` instances with `'idle' \| 'loading' \| 'ready' \| 'error'` state and `preload(id?)`. `addSprite`/`hasSprite`/`getSprite` store crop, offset, and scale metadata used by `GameViewport.drawElement`. No animation timeline playback yet. |
| Fonts and text | Working | `GameFontManager` supplies a default font plus named configs; `drawText` applies `style`, `variant`, `weight`, `size`, `family`, `color`, `textBaseline = 'top'`, and optional stroke. |
| Audio | Working with limits | `SoundMixer` registers URLs and reserves 10 `HTMLAudioElement` channels by default. Failed playback resets channels to `'ready'` instead of leaking; `stopAll()` resets channels to `'ready'` and mutes them. Non-DOM environments are guarded. No buses, volume controls, or decoded Web Audio yet. |
| Collisions | Working with limits | `CollisionBox` computes world bounds from an element's position. `CollisionSets.collidesWithElement` checks active box pairs using AABB overlap (including edge-crossing). It is a manual query, not collision events or physics. |
| Input | Working with limits | `Game.mount` binds canvas mouse (`click`/`mousedown`/`mouseup`/`blur`) with CSS-to-logical coordinate scaling, plus keyboard (`keydown`/`keyup`, `isKeyDown(key)`). No touch, gamepad, or action mapping layer yet. |
| Debug displays | Working with limits | `showCollisions` draws active `CollisionBox` outlines in `GameViewport.drawElement`; `showPerfStats` renders an FPS/frame overlay in `Game.step`. |
| Scenes and prefabs | Working with limits | `Scene`, `SceneManager` (`game.Scenes`), `PrefabRegistry`, and `SceneSerializer` provide isolated scene element registries, `onEnter`/`onExit` scene switching, `depthSort` mode, `type`/`parent` metadata, and versioned JSON serialize/deserialize with `v0 -> v1` migration. |
| Local sample | Present | `examples/basic/index.html` runs offline using local `examples/basic/sprite.svg` and `dist/esm/index.js`. |
| Package and quality | Verified baseline | Rollup, declarations, `.` and `./dist` exports, `typecheck`, and `npm test` (`node --test` unit suite) pass. Live browser E2E automation and CI workflow are not yet added. |

## Public API map

| Export | Principal members |
| --- | --- |
| `Game`, `GameConfig`, `MountOptions`, `SystemPerformance`, `GameMouseEvent`, `GameKeyEvent` | Lifecycle callbacks; `mount`/`unmount`; `step`; `Scenes`, `Elements`, `Viewport`, `Sprites`, `Fonts`, `Sounds`, `Logger`; mouse/key hooks |
| `Scene`, `SceneConfig`, `PrefabRegistry` | Per-scene `Elements`, `depthSort`, `onEnter`/`onExit`/`onUpdate`/`onDraw`; prefab factory registration |
| `SceneManager` | `add`, `has`, `get`, `remove`, `switchTo`, `Current` |
| `SceneSerializer`, `SCENE_SCHEMA_VERSION` | `serialize`, `deserialize`, `migrate` with versioned schema |
| `GameElement`, `GameElementManager` | Abstract element callbacks; name based registry and iteration |
| `GameViewport`, `ViewPortConfig` | Canvas attachment (`attachCanvas`/`detachCanvas`), context, clear, image and text drawing |
| `SpriteManager`, `SpriteConfig`, `SpriteSource`, `SpriteLoadState` | Native image loading, `preload`, and sprite metadata registration |
| `CollisionBox`, `CollisionSets` | Axis aligned box data and manual overlap query |
| `SoundMixer`, `SoundChannel` | URL based audio and pooled HTML audio elements |
| `GameFontManager`, `GameLog` | Named font configs and console logging |

## Known correctness and design risks

1. Scene serialization schema, entity hierarchy, and prefabs are not yet implemented (tracked in P1.4).
2. Collision events (enter/stay/exit), collision layers/masks, and spatial indexing are not yet implemented (tracked in P2.1).
3. Audio buses, volume controls, and Web Audio decoding are not yet implemented (tracked in P2.2).
4. Live browser E2E automation and GitHub Actions CI workflow are not yet configured.

## Source of truth and status discipline

The source files named in `docs/PROJECT.md` are evidence for this inventory. Change this file with any engine API or behavior change. Mark a capability "working" only after its intended behavior has a reproducible verification path; do not infer readiness from a config field or registry method.
