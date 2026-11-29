# Feature inventory: `0.8.0` source

This is a code verified description of the repository at `0.8.0`. "Working" means an implementation exists and has passing unit tests (`91` passing in `npm test`). The public surface is reexported by `src/index.ts`, while `package.json` exposes both `maverick` (`.`) and `maverick/dist`.

| Area | Status | Current behavior and limits |
| --- | --- | --- |
| Game lifecycle | Working with limits | `Game` defines `onReady`, `onDisengaged`, `onUpdate`, `onDraw`, `mount`, `unmount`, `start`, `pause`, and `terminate`. One scheduler generation owns each run, including the `setTimeout` fallback. Failed mounted startup rolls back listeners, viewport attachment, and an engine-owned canvas. `terminate` stops reentrant scheduling, clears run-scoped timers/tweens and visibility listeners, and a later `start` begins fresh. Visibility pause has no automatic resume yet. |
| Timing | Working with limits | `requestAnimationFrame` loop (with `setTimeout` fallback in non-DOM environments) and a fixed-step accumulator (`1 / fps`, default **60**, bounded catch-up up to `0.25s` / 5 substeps). Pause, termination, or restart during a fixed-step callback prevents later stages, substeps, and drawing for the interrupted frame. `Game.step(deltaSeconds)` supports deterministic headless stepping. `SystemPerformance` reports measured `fps`. |
| Elements | Working with limits | `GameElementManager` provides `add`, `has`, `get`, `remove`, `clear`, `All`, `getWorldPosition` (with cycle detection), `update`, `redraw`, and `redrawSorted` (`zIndex` then `pos.y`), throwing on duplicate names or missing lookups. `GameElementConfig` supports `rotation`, `flipX`, `flipY`, `alpha`, and `parent`; `GameElement` provides `flash(color, duration)` and `updateFlash(dt)`. |
| Canvas viewport | Working | `GameViewport` manages `HTMLCanvasElement` with DPR scaling, `renderer: 'canvas2d' \| 'webgl2'` (`WebGL2Renderer` sprite batching with automatic Canvas 2D fallback + 2D overlay), `beginCamera`/`endCamera` (`Camera2D`), `ParallaxLayer` multi-depth scrolling, transform-aware `drawElement`, `drawRect`/`drawCircle`/`drawLine`/`setBlendMode`, `Lighting2D` ambient darkness + point lights, `clientToLogical`, and `worldToIso`/`isoToWorld`. |
| Camera, animation, tilemaps | Working | `Camera2D` supports pan, zoom, rotation, bounds clamping, target follow, screen shake, and rotation/shake-aware `isVisible` culling. `AnimationPlayer` advances frame clips; `AnimationTimeline` interpolates multi-property keyframes and timed cues. `TileMap` supports orthogonal/isometric grids, `fromTiled()`, `fromLDtk()`, `isWalkable()`, chunked caching, and camera culling. |
| Images and sprites | Working | `SpriteManager.addSource` loads native `HTMLImageElement` instances with `'idle' \| 'loading' \| 'ready' \| 'error'` state, `preload(id?)`, and `unload()`/`unloadAll()`. `addSprite`/`hasSprite`/`getSprite` store crop, offset, and scale metadata used by `GameViewport.drawElement`. |
| Fonts and text | Working | `GameFontManager` supplies named configs; `drawText`, `measureText`, and `drawTextBlock` support `style`, `variant`, `weight`, `size`, `family`, `color`, word wrapping, `\n` breaks, `align`/`valign`, and optional stroke. |
| Canvas UI | Working | `UIManager` (`game.UI`) provides `UIPanel`, `UILabel`, `UIButton`, `UIProgressBar`, `UIStack`, `UISlider`, `UICheckbox`, `UITextInput` (visible caret when focused), `UIScrollView`, `UIDialogBox` + `DialogRunner` (typewriter, per-choice hover/hit-testing, `ArrowUp`/`ArrowDown` selection), `drawNineSlice`, and `ariaLabel` accessibility metadata. |
| Localization | Working | `LocalizationManager` provides JSON locale dictionaries, nested key lookup, `{variable}` interpolation, and fallback locales. |
| Gameplay primitives | Working | `StateMachine<TState, TContext>`, `ObjectPool<T>`, and `Blackboard` provide genre-agnostic finite state machines, zero-GC object pooling, and serializable key-value state with `watch(key)` signals. |
| Starter CLI | Working | `packages/create-maverick/` scaffolds a Vite + TypeScript Maverick `0.8.0` managed project (`maverick.project.json`, `src/content/<type>/`, `src/generated/registerProject.ts`, `check:project`, `generate:project`, journaled `apply:project`/`recover:project`, and `migrate:project`). Verified with 10 CLI tests, local packed-engine Vite build, and browser smoke check of the built `dist/index.html`. |
| Audio | Working | `SoundMixer` supports Web Audio API buses (`master`, `sfx`, `music`), `AudioBuffer` preloading (`preload`), `playMusic`/`stopMusic`/`crossfadeMusic`, `playSpatial` (stereo pan + distance attenuation), `setBusMuted`/`setBusVolume`, `unlock()`, `unload()`/`unloadAll()`, `dispose()`, and fallback pooled `SoundChannel`s. Non-DOM environments are guarded. |
| Collisions & kinematics | Working | `CollisionBox` + `CollisionSets` (`layer`/`mask` bitmasks) + `CollisionSystem` (`SpatialHash` broad-phase, `onCollisionEnter`/`Stay`/`Exit`, `queryPoint`, `queryRect`, `raycast`, and `moveAndSlide` with right-triangle slopes and `oneWay` ledges). `KinematicBody` adds velocity, gravity, friction, bounce, `stepTopDown()` wall sliding, and `applyImpulse()` knockback damping. |
| Input | Working | `Game.mount` maps CSS pointer and touch coordinates to logical pixels and draws a default focus indicator (`showFocusIndicator`); `InputManager` (`game.Input`) tracks named action bindings across keyboard, mouse, gamepad (`{ gamepadButton }` + `getGamepadAxis`), and touch (`{ touchRect }` + `getVirtualStick`). |
| Timers, tweens, signals | Working | `TimerManager` (`game.Timers`), `TweenManager` (`game.Tweens` + `Easing`), and `Signal<T>` pause cleanly with `game.pause()`. Timers and tweens are cleared by `terminate()`, and cancellation or `clear()` takes effect for work not yet processed in the current manager update. |
| Pathfinding & particles | Working | `GridPathfinder.findPath` (A* on 4/8-way grids) and pooled `ParticleEmitter`. |
| Persistence, cache busting & updates | Working | `SaveManager` (versioned save slots with migrations and `localStorage`/memory adapter), `AssetManifestLoader` (`0..1` progress + `version` cache busting), `appendCacheBust`, `SpriteManager.setCacheBust()`, `SoundMixer.setCacheBust()`, and `VersionChecker` (`cache: 'no-store'` + `_t` deploy detection). |
| Debug displays | Working with limits | `showCollisions` draws active `CollisionBox` outlines in `GameViewport.drawElement`; `showPerfStats` renders an FPS/frame overlay in `Game.step`. |
| Scenes and prefabs | Working with limits | `Scene`, `SceneManager` (`game.Scenes`, including `fade`/`wipe`/`iris` transitions), `PrefabRegistry`, and `SceneSerializer` provide isolated scene element registries, `onEnter`/`onExit` scene switching, `depthSort` mode, `type`/`parent` metadata, and versioned JSON serialize/deserialize with `v0 -> v1` migration. |
| Local samples | Present | `examples/basic/index.html` runs offline using local `examples/basic/sprite.svg` and `dist/esm/index.js`. `examples/circus/` is a five-stage arcade example migrated to the ADR-0009 `src/content/` layout. `examples/kungfu/` is a TypeScript managed-project prototype using engine scenes, elements, input, sprites, audio, UI, and saves. Its original 4× modern illustrated PNG sheets are present in the working tree; ROM-derived WAV audio remains local and ignored, so a fresh checkout needs separate audio extraction before build or play. |
| Visual Scene Editor | Present | `tools/editor/index.html` (also hosted at `docs/tutorial/editor/index.html`) provides a standalone zero-dependency Scene & TileMap Editor with hierarchy, inspector, tile brush painting, undo/redo, live Play/Pause/Step preview, and `SceneSerializer` JSON import/export. |
| Package and quality | Verified baseline | Rollup, declarations, `.` and `./dist` exports, `typecheck`, `npm test` (`node --test` unit suite), and GitHub Actions CI (`.github/workflows/ci.yml`, including packed consumer check and Playwright browser E2E smoke) pass. |

## Public API map

| Export | Principal members |
| --- | --- |
| `Game`, `GameConfig`, `MountOptions`, `SystemPerformance`, `GameMouseEvent`, `GameKeyEvent` | Lifecycle callbacks; `mount`/`unmount`; `step`; `Scenes`, `Elements`, `Viewport`, `Sprites`, `Fonts`, `Sounds`, `Logger`; mouse/key hooks |
| `Scene`, `SceneConfig`, `PrefabRegistry` | Per-scene `Elements`, `depthSort`, `onEnter`/`onExit`/`onUpdate`/`onDraw`; prefab factory registration |
| `SceneManager` | `add`, `has`, `get`, `remove`, `switchTo`, `Current` |
| `SceneSerializer`, `SCENE_SCHEMA_VERSION` | `serialize`, `deserialize`, `migrate` with versioned schema |
| `GameElement`, `GameElementManager` | Abstract element callbacks; name based registry and iteration |
| `Camera2D`, `Camera2DConfig`, `WorldRect` | Pan, zoom, rotation, bounds clamping, target follow, shake, `worldToScreen`/`screenToWorld`, `isVisible` |
| `AnimationPlayer`, `AnimationClip` | Frame-based sprite animation state machine (`addClip`, `play`, `stop`, `update`, `onComplete`) |
| `TileMap`, `TileMapConfig`, `TileLayer` | Orthogonal and isometric tile grids with chunked offscreen caching and camera culling |
| `GameViewport`, `ViewPortConfig`, `TextBlockOptions` | Canvas attachment, `beginCamera`/`endCamera`, DPR scaling, `clientToLogical`, `worldToIso`/`isoToWorld`, `measureText`, `drawTextBlock`, drawing |
| `UIManager`, `UINode`, `UIPanel`, `UILabel`, `UIButton`, `UIProgressBar`, `UIStack` | Retained in-canvas UI widgets, z-ordered hit testing, keyboard focus, and pointer consumption |
| `SpriteManager`, `SpriteConfig`, `SpriteSource`, `SpriteLoadState` | Native image loading, `preload`, and sprite metadata registration |
| `CollisionBox`, `CollisionSets` | Axis aligned box data and manual overlap query |
| `SoundMixer`, `SoundChannel` | URL based audio and pooled HTML audio elements |
| `GameFontManager`, `GameLog` | Named font configs and console logging |

## Known correctness and design risks

1. Live browser E2E automation (e.g. Playwright) is not yet configured; current tests run in Node with mocked DOM/Canvas/Audio globals.
2. `package-lock.json` must be refreshed with `npm install` in an online environment before running `npm ci`.
3. Visual scene/tilemap editor tooling (P2.3) is not yet implemented.

## Source of truth and status discipline

The source files named in `docs/PROJECT.md` are evidence for this inventory. Change this file with any engine API or behavior change. Mark a capability "working" only after its intended behavior has a reproducible verification path; do not infer readiness from a config field or registry method.
