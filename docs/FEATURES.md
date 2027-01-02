# Feature inventory

2.0.0 candidate · [Unified GPU drawing, layer caches and strict text](HANDOFF-gpu.md), [sample-accurate music, transport and offline mixing](HANDOFF-audio-life.md), [illustration, stereo and constrained movement](HANDOFF-200.md). See [qualification](engineering/tasks/MAV-166.md) for measured limits and pending reviews.

1.3.0 baseline · [Controller navigation](GAME-DISPLAY.md#player-menu-navigation) and [editable input profiles](LOCAL-INPUT.md#player-menu-bindings) are opt-in. Physical controller shortcuts require device verification.

[Offline WebGL2 export](HANDOFF-130.md#repeating-an-export-frame) · Use `createOfflineCapture3D` from `@morvillestudios/maverick/cinematic` when a repeatable beauty frame justifies four spatial draws and CPU readback. Use the ordinary bank for gameplay, live previews and data passes.

[1.3.0 runtime guide](HANDOFF-130.md) · Depth-aware fog and smoke, illuminated screens, simultaneous camera feeds, frame diagnostics, moving hair filters, local and overhead shadows, rig-defined joint limits and surface clearance queries.

[Upgrading from 1.2.1](HANDOFF-130.md#migrating-from-121) · Use resolved clip bindings to protect baked channels, transmission counters to inspect camera transitions, Room checkpoints to resume terrain and traffic, and revision-aware menus for saves shared across tabs.

[Character pass preparation](HANDOFF-120.md#preparing-character-scenes) · Optional WebGL2 character shader state reuse and camera look hints in 1.2.0. The default path stays unchanged.

[Managed VR sessions](XR-SESSION.md) · [Signal Run](tutorial/signal-run/index.html) and Town Square use the XR entry for startup, stereo frame checks and desktop recovery. Signal Run retains keyboard and controller cues and a shared checkpoint. [Game logic](../examples/spatial/signal-run/relay.mjs)

[1.2.0 development guide](HANDOFF-120.md) · Consult the [verification ledger](engineering/tasks/MAV-159.md) before relying on candidate results.

[Close-up rendering and recovery](benchmarks/avatarium11.md) · Focus sunlight on a small receiver and keep clip diagnostics after a graphics switch.

[Device Score](DEVICE-SCORE.md) · Optional Graphics menu benchmark and game requirements for PC and immersive VR.

[Character rendering](CHARACTER-RENDERING.md) · [Graphics budgets](CHARACTER-QUALITY.md) · [Shader preparation](CHARACTER-PREPARATION.md) · [Portrait verification](benchmarks/portrait11.md)

[Animated contact, video and camera banks](CINEMO-11.md) · [1.1.0 game guide](HANDOFF-110.md) · [Browser delivery and repair](BROWSER-ASSET-DELIVERY.md) · [Save policies and menus](SAVES-AND-MENUS.md) · [Static model worker](STATIC-DETAIL.md)

[Choose a feature by gameplay goal](AI-GUIDE.md#choose-a-feature-for-your-game) · [Practice with guided lessons](TRAINING.md)

Import hexagonal and staggered Tiled maps with timed tile animations. Compose nested masks and in-game video on the existing canvas. Bake static lighting and skip occluded objects using visibility cells or WebGL2 depth queries. See [usage and limits](COMPETITOR-REVIEW-019.md).

[Permanent comparison checklist](ENGINE-PARITY.md) · [0.18.0 acceptance tests](SPEC-018.md) · [Measured results and limits](engineering/tasks/MAV-150.md)

## 1.0.0 browser candidate

[Typed examples](MAVERICK-019.md) cover backend selection, compute, scene streaming, animated contacts, pose diagnostics, camera queries, lighting, audio output, stacked navigation levels, per-eye render dimensions and mesh triangle counts. [Evidence](benchmarks/evidence-019.md) separates local results, pending work and physical tests.

## 0.18.0 browser candidate

The [gameplay controls](MAVERICK-018.md#gameplay-and-camera-controls) cover 2D sweeps, game speed, [local controller assignment and layered controls](LOCAL-INPUT.md), screen markers and picking rays. See the [competitor review](COMPETITOR-REVIEW-018.md) for scope and test cases.

See the [runtime guide](MAVERICK-018.md) for physics, gameplay queries, camera playback, animation, rendering, transport, input, audio, content loading, UI and diagnostics. Check [individual acceptance results](ENGINE-PARITY.md) separately before choosing performance settings.

## 0.17.0 runtime

See the [expanded verification record](engineering/EXPANDED-017.md) for coverage and device limits. Use [multiplayer](REPLICATION-017.md), [virtual geometry and connected cells](WORLD-017.md), [rotating and high-speed contacts](benchmarks/continuous-017.md), [shader graphs and indirect light](benchmarks/light-graph-017.md), [GPU playback and tracing](GPU-017.md) and [game delivery](MAVERICK-017.md#delivery).

The [runtime guide](MAVERICK-017.md) links working interfaces and limitations. Use /runtime-physics for world bodies, hinges, springs, ropes and swept queries. Use /production for gameplay cameras, mesh navigation, terrain, NPC behavior, world streaming, weather, surface marks, loaded motion layers, material programs, KTX2 and meshopt. Use /render3d and /cinematic for probe contributors and preparation timing. The root includes input profiles, spatial audio, game accessibility settings, replay, components and diagnostics. See [verification status](engineering/RUNTIME-017.md).

## 0.16.0 engine and IDE separation

Use [the project workflow](MAVERICK-016.md) to create, validate, test and build games without a visual editor. The runtime still exposes 14 public imports, including the standalone particle inspector for hosts. [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) owns the Studios, editor service, visual wizard and human-facing debug panels. Historical editor results below refer to the versions that were tested.

## 0.15.0 runtime

See the [migration guide](MAVERICK-015.md) for screen-only rendering, physics workers, supported rest, collider picking, pose blending, part inspection, local reflections, synchronized camera preparation, clip order, material and particle corrections, scheduling, residency and preview quality. See [MAV-147](engineering/tasks/MAV-147.md) for verification status.

## 0.14.0

[Ownership and compatibility](adr/0054-garment-ownership.md) covers the existing garment calls. Use Maverick for rendering fitted assets and playing supplied clips. Avatarium owns cloth behavior, garment correction, fitting and baking.

The [migration guide](MAVERICK-014.md) covers pose-only imports, self-contact with [optional local fold relaxation](GARMENT-SHAPE-014.md#local-fold-relaxation), repeated impacts, inherited joint transforms, screen delivery, per-actor skin sharing, [opt-in actor material sharing](MAVERICK-014.md#crowds-with-repeated-glbs), [camera bank preparation](CINEMO-PREVIEW-014.md), [first-frame preparation for a regular viewport](MAVERICK-014.md#preparing-the-first-visible-3d-frame), stacked room traffic, throwable spheres and in-session XR controls. See [MAV-146](engineering/tasks/MAV-146.md) for test status and outstanding checks.

## 0.13.0 runtime additions

- [Character playback](../packages/render3d/INTERCHANGE.md) covers verified GLB structure, shared assets, fitted bindings, independent poses and buffers for recording joint and geometry samples.
- [Physics](MAV-145-PHYSICS.md) covers selected and off-centre impacts, articulated contacts, guided fabric, wind, attachments and posed collision surfaces. [Profile and contact handling](../packages/physics-contract/README.md) covers fallback and fixed-tick event delivery.
- [Camera playback](CAMERA-PLAYBACK.md) covers shot keys, blocking, focus, material overrides, continuous particles, external clocks, video frames and sharp graphics after exposure.
- [Focused imports](LEAN-IMPORTS.md) provide tween, color, cast and crowd tools without loading Three.js. Existing imports remain available.
- See [MAV-145](engineering/tasks/MAV-145.md) for evidence, limits and outstanding checks.

[AI project instructions](AI-GUIDE.md) ship with the npm package. Both project generators include a root `AGENTS.md` and references for Claude, Gemini and Copilot. The instructions require checking installed capabilities before implementing features.

The public `isVisualPhysicsConfig(value)` checks 2D visual scene kinematic settings. The offline project checker compiles the same rule. Use `validatePhysics` from `@morvillestudios/maverick/physics` for exported asset descriptors.

Game examples use the same public helpers as installed games. Use `BoxCollider2D` and `BoxCollider2D.walls` for invisible solid geometry, `boundsOverlap2D` and `withinRadius2D` for contact tests in logical pixels. Touching counts unless the last argument is `'strict'`. Read connected controllers from `game.Input.Gamepads` after polling. In 3D, `NavigationGrid3D.isWalkable(point)` checks character clearance against the grid and its static obstacles.

[Sky Runner](../examples/controller/) uses Maverick KinematicBody gravity, solid walls and one-way platforms. [Controller playground](tutorial/controller/index.html) — Xbox and PlayStation labels, live input, holds, releases and downloadable results. The root package exports `GamepadCheck` and `gamepadStick`. Circus and Kung Fu support gamepad play. Office scales movement from walking to running with stick travel.

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

The [0.12.0 guide](MAVERICK-012.md) covers stacked rooms, editor breakpoints, keyboard navigation, character streaming and tracks, physics replay, asset packing, profiling and fractional-rate capture. [External testing](EXTERNAL-TESTING.md) is recorded separately.

The 0.11.0 consolidation brings game, rendering, camera, XR and physics APIs into @morvillestudios/maverick. The default Game and synchronous viewports require WebGL2. Eligible scenes can use Auto or explicit WebGPU through createGraphicsSession3D. XR and camera banks use WebGL2. Earlier versions below indicate when features first appeared. Use the [migration checklist](USAGE.md#migration) for current imports.

[Lantern Lake](../examples/basic/index.html) demonstrates mixed rendering on a single game canvas. A directional light shades the 3D moon behind 2D particle bursts. The Moonlight slider changes the light direction. See [drawing order](USAGE.md#mixed-scene).

[World effects](WORLD-EFFECTS.md), [terrain and room editing](ROOM-STUDIO.md), [wearables](CHARACTER-EFFECTS.md) and [cinematic rendering](CINEMATIC-SEQUENCES.md) are 0.10.0 features. The renderer exports roomDisplay through /production for room shading and particles. See [MAV-132](engineering/tasks/MAV-132.md) for the final package and demo checks.

[Game display and anime shading](GAME-DISPLAY.md) covers bordered and fullscreen play, audio and resolution controls, painted camera looks and Cinemo controls in 0.10.0. [MAV-128](engineering/tasks/MAV-128.md) and [MAV-129](engineering/tasks/MAV-129.md) cover the shared controls across demos and live Realistic, Cel and Anime switching in Office.

[0.10.0](engineering/tasks/MAV-119.md) adds [Room Studio](ROOM-STUDIO.md) in generated projects, 2D sprite contact sampling, nested keyboard focus, hosted Play diagnostics and a connected management pilot. The renderer adds optional cast loading, morph and joint tracks, room simulation, physics, pose retargeting, navigation and crowd tools in /production. The previous [release](engineering/tasks/MAV-118.md) shipped loading, cinematic cameras and XR with 0.9.0 and 0.1.0-alpha.9.

**Game and scene loading.** [MAV-117](engineering/tasks/MAV-117.md) adds managed launch and transitions, progress, retry, cancellation, project branding, asset bundles and optional GLB preparation. [Tutorial 19](tutorial/19-loading.html) uses the local SDK. Existing npm versions retain their original startup behavior.

Town Hall uses the [game shell](GAME-DISPLAY.md) method `cycleShading()` to keep the in-world style button, desktop Graphics menu and headset view in sync.

[Spatial examples and tools](../examples/spatial/README.md) include a desktop and WebXR Town Square, a synchronized camera fixture, an optional graphics dialog, a game export audit and Windows packaging. These run outside the published SDK. [Local results and limits](engineering/tasks/MAV-113.md) include pending headset checks.

[Cinemo integration](../examples/spatial/cinemo/README.md) builds a separate working editor with shared frame sampling, independent camera looks and editable lights, focus and color. The [camera study](tutorial/cinema/index.html) demonstrates matched views. [MAV-115](engineering/tasks/MAV-115.md) records the initial scope. [MAV-116](engineering/tasks/MAV-116.md) adds tracking, close-up shading, lighting, LUTs, lens effects and seven capture passes.

**Unified renderer in 0.11.0.** [@morvillestudios/maverick/render3d](../packages/render3d/README.md) has a WebGL2 canvas, box and sphere hierarchies, orthographic and perspective cameras, PBR surface settings, directional shadows, explicit frame sampling and context recovery. [MAV-103](engineering/tasks/MAV-103.md) records the verification. The ESM entry shares the game renderer and also supports a standalone viewport. [3D-2](engineering/tasks/MAV-104.md) adds embedded skinned GLBs, independent actors, named joint inspection, a skeleton overlay and explicit walk/run blending. [3D-3](engineering/tasks/MAV-105.md) accepts live mesh buffers and skin matrices from Avatarium. [3D-3B](engineering/tasks/MAV-106.md) shares studio lighting and skin, eye, hair and fabric shading between live and exported characters.

[MAV-109](engineering/tasks/MAV-109.md) adds an engine-owned mount, live actor palettes and transforms, separate wardrobe groups, cel and clay styles and grayscale. The earlier standalone release passed local browser and consumer checks. Avatarium host parity remains open.

The [physics contract v1](../packages/physics-contract/README.md) ships through `@morvillestudios/maverick/physics` in 0.10.0 and validates optional sprite and rig descriptors, channel ownership, masks and named profiles without starting a simulation. P2 and P3 cover the runtime adapters. [MAV-133](engineering/tasks/MAV-133.md) also covers loading screen controls, elevated map helpers, GLB errors and headset input.

[MAV-111](engineering/tasks/MAV-111.md) adds opt-in SceneManager layers, per-scene timers and tweens, nested suspension, ordered input dispatch and capture filtering. [Office](../examples/office3d/README.md) uses one external WebGL2 surface for its world, interactive monitor and menu layers. Face a nearby coworker with a clear line of sight to talk. Characters turn toward their conversation partners, including when two coworkers stop to chat. Celia Leung under the gold ! offers the monitor game. The [v21 demo guide](MAVERICK-018.md#try-a-detailed-animated-model) covers Town Square, Camera Study and Dawn Relay as well. See [character sight and facing](../packages/render3d/README.md#character-sight-and-facing). The renderer accepts ordered logical-pixel quads, atlas crops, clips and text via `render2D` and `Frame3D.overlays`. The wizard and CLI use [native Three.js batches and effects](../packages/render3d/README.md#native-2d) by default. Submit a 3D world using game.Viewport.draw3D(frame) and access the mounted shared view through game.Viewport.Three. Use game.Viewport.Draw for GPU commands after the world pass. [Measurements and limits](benchmarks/mav111/README.md) apply to the tested workloads.

The /render3d entry also provides an upright swept-box `CharacterController3D` with gravity, ground contact, jumping and wall sliding, and `CharacterAnimator3D` with interruptible weighted idle/walk/run/jump transitions. Maverick Office uses both against room, furniture and character boxes. This controller does not provide slopes, step climbing, initial-overlap recovery, pushing, rotating colliders or general rigid-body simulation; its obstacles are supplied by the host each update. For slopes, steps and turning platforms use [GroundController3D](NAVIGATION-017.md) from /production.

`NavigationGrid3D` and `NavigationAgent3D` provide clearance-aware flat-ground grid paths and fixed-step goal following with temporary-obstacle replanning. The office colleagues use them to navigate around furnishings, the player and each other. This is not a navmesh, slope or moving-platform solution.

The core APIs are reexported by src/index.ts. The [package guide](engineering/npm-release.md) lists each public entry for the 1.0.0 candidate. Earlier task records describe the versions originally tested.

| Area | Status | Current behavior and limits |
| --- | --- | --- |
| Game lifecycle | Working with limits | `Game` defines `onReady`, `onDisengaged`, `onUpdate`, `onDraw`, `mount`, `unmount`, `start`, `pause`, and `terminate`. One scheduler generation owns each run, including the `setTimeout` fallback. Failed mounted startup rolls back listeners, viewport attachment, and an engine-owned canvas. `terminate` stops reentrant scheduling, clears run-scoped timers/tweens and visibility listeners, and a later `start` begins fresh. Set `autoResumeOnFocus` to opt into automatic resume after visibility pause. |
| Timing | Working with limits | `requestAnimationFrame` loop (with `setTimeout` fallback in non-DOM environments) and a fixed-step accumulator (`1 / fps`, default **60**, bounded catch-up up to `0.25s` / 5 substeps). Pause, termination, or restart during a fixed-step callback prevents later stages, substeps, and drawing for the interrupted frame. `Game.step(deltaSeconds)` supports deterministic headless stepping. `SystemPerformance` reports measured `fps`. |
| Elements | Working with limits | `GameElementManager` provides `add`, `has`, `get`, `remove`, `clear`, `All`, `getWorldPosition` (with cycle detection), `update`, `redraw`, and `redrawSorted` (`zIndex` then `pos.y`), throwing on duplicate names or missing lookups. `GameElementConfig` supports `rotation`, `flipX`, `flipY`, `alpha`, and `parent`; `GameElement` provides `flash(color, duration)` and `updateFlash(dt)`. |
| Three.js viewport | Unified in 0.11.0 | `GameViewport` manages `HTMLCanvasElement` with DPR scaling, WebGL2 rendering by default, typed GPU commands on `Draw`, `beginCamera`/`endCamera` (`Camera2D`), `ParallaxLayer` multi-depth scrolling, transform-aware `drawElement`, `drawRect`/`drawCircle`/`drawLine`/`setBlendMode`, `Lighting2D` ambient darkness + point lights, `clientToLogical`, and `worldToIso`/`isoToWorld`. |
| Camera, animation, tilemaps | Working | `Camera2D` supports pan, zoom, rotation, bounds clamping, target follow, screen shake, and rotation/shake-aware `isVisible` culling. `AnimationPlayer` advances default and named directional frame clips, reports active event windows and fires start-frame cues across loops/restarts; `AnimationTimeline` interpolates multi-property keyframes and timed cues. `TileMap` supports orthogonal/isometric grids, `fromTiled()`, `fromLDtk()`, `isWalkable()`, chunked caching, and camera culling. |
| Images and sprites | Working | `SpriteManager.addSource` loads native `HTMLImageElement` instances with `'idle' \| 'loading' \| 'ready' \| 'error'` state, `preload(id?)`, and `unload()`/`unloadAll()`. `addSprite`/`hasSprite`/`getSprite` store crop, offset, and scale metadata used by `GameViewport.drawElement`. |
| Fonts and text | Working | `GameFontManager` supplies named configs with `has`/`remove` for managed reconciliation; `drawText`, `measureText`, and `drawTextBlock` support `style`, `variant`, `weight`, `size`, `family`, `color`, word wrapping, `\n` breaks, `align`/`valign`, and optional stroke. |
| Canvas UI | Managed Tab navigation previously verified in [MAV-138](engineering/tasks/MAV-138.md). Plain canvas traversal covered in Node | `UIManager` (`game.UI`) provides `UIPanel`, `UILabel`, `UIButton`, `UIProgressBar`, `UIStack`, `UISlider`, `UICheckbox`, `UITextInput` (visible caret when focused), `UIScrollView`, `UIDialogBox` + `DialogRunner` (typewriter, per-choice hover/hit-testing, `ArrowUp`/`ArrowDown` selection), `drawNineSlice`, and `ariaLabel` accessibility metadata. `has(id)` checks root ownership; removal and clear release focus state. Tab/Shift+Tab cycle visible enabled keyboard widgets, including stack children. Optional `focusOrder` puts numbered widgets first in ascending order, then unnumbered widgets in registration order (Node verified). `mountManagedUI` creates/disposes a validated layout with explicit command handlers. |
| Modal UI | Implemented with earlier [managed browser checks](engineering/tasks/MAV-138.md) | A managed layout can set `modal: true`, including through the optional IDE. Nested modal scopes confine UI focus and pointer handling and suppress gameplay input until held controls are released. Node tests cover scope restoration and keyboard, mouse, touch and gamepad button actions; the complete modal accessibility matrix has not been repeated on this archive. |
| Localization | Working | `LocalizationManager` provides JSON locale dictionaries, nested key lookup, `{variable}` interpolation, and fallback locales. |
| Gameplay primitives | Working | `StateMachine<TState, TContext>`, `ObjectPool<T>`, and `Blackboard` provide genre-agnostic finite state machines, zero-GC object pooling, and serializable key-value state with `watch(key)` signals. |
| Visual behavior runtime and managed scenes | Verified gameplay and creator journey locally; CI rerun pending | `VisualBehaviorRunner` validates data-only typed rules and declared TypeScript extensions, queues signals inside fixed simulation ticks, bounds work, and snapshots declared save variables. Opt-in v6 indexes behavior JSON and scene or object-instance behavior IDs. Input events react to held and edge actions, and runner-owned fixed-step timers support one-shot cooldowns and repeating pulses; managed frame-region contacts emit enter/stay/exit on the next fixed tick after sampling. Scene exit rules run once before cleanup, may save declared state, and cannot start another scene transition. Built-in actions move a named object in logical pixels per second or by mapped grid cells, interact with adjacent managed footprints, change a sprite frame, play a checked clip, set 2D kinematic velocity, jump after floor contact, start/stop declared timers, switch scenes, play a managed sound, and save/load declared variables through `createVisualSceneHost`. Optional named object timelines animate local x/y, opacity, rotation and scale at fixed steps, queue signal cues for the next step, and stop on scene exit; rules start or stop them. Instance rules resolve `self` to their owner and isolate state, contact edges and save slots. A v6 `visualFactory` object uses `ManagedVisualElement` without an authored object script; its managed clip advances frames and body regions in the scene update; optional visual 2D physics uses the existing KinematicBody against authored body regions. A data-only scene with `metadata.visualUiLayoutId` uses `ManagedVisualScene` to mount/draw/dispose its indexed UI, queue widget commands as behavior signals, and refresh a label bound to `behavior.variable`. |
| Managed project generator | Headless CLI | [create-maverick](../packages/create-maverick/README.md) scaffolds Vite and TypeScript games. Standard starters use schema v4. Opt-in v5 adds raised maps and footprints. The visual-game starter uses v6 with scene behavior resources. Existing v1–v5 projects remain accepted. |
| Audio | Working | `SoundMixer` supports Web Audio API buses (`master`, `sfx`, `music`), `AudioBuffer` preloading (`preload`), `playMusic`/`stopMusic`/`crossfadeMusic`, `playSpatial` (stereo pan + distance attenuation), `setBusMuted`/`setBusVolume`, `unlock()`, `unload()`/`unloadAll()`, `dispose()`, and fallback pooled `SoundChannel`s. `getSourceRegistration(id)` exposes stable registration identity for managed resource reconciliation. `Game.unmount()` now closes its audio context; a later `start()` reopens it with bus settings and source registrations intact. Non-DOM environments are guarded. |
| Collisions & kinematics | Working | `CollisionBox` + `CollisionSets` (`layer`/`mask` bitmasks) + `CollisionSystem` (`SpatialHash` broad-phase, `onCollisionEnter`/`Stay`/`Exit`, `queryPoint`, `queryRect`, `raycast`, and `moveAndSlide` with right-triangle slopes and `oneWay` ledges). `KinematicBody` adds velocity, gravity, friction, bounce, `stepTopDown()` wall sliding, and `applyImpulse()` knockback damping. |
| Input | Working | `Game.mount` maps CSS pointer and touch coordinates to logical pixels and draws a default focus indicator (`showFocusIndicator`); `InputManager` (`game.Input`) tracks named action bindings across keyboard, mouse, gamepad (`{ gamepadButton }` + `getGamepadAxis`), and touch (`{ touchRect }` + `getVirtualStick`). `getActionStates()` exposes a read-only per-step snapshot for diagnostics. |
| Timers, tweens, signals | Working | `TimerManager` (`game.Timers`), `TweenManager` (`game.Tweens` + `Easing`), and `Signal<T>` pause cleanly with `game.pause()`. Timers and tweens are cleared by `terminate()`, and cancellation or `clear()` takes effect for work not yet processed in the current manager update. |
| Pathfinding & particles | Working | `GridPathfinder.findPath` (A* on 4/8-way grids) and pooled `ParticleEmitter`. |
| Persistence, cache busting & updates | Working | `SaveManager` (versioned save slots with migrations and `localStorage`/memory adapter), `AssetManifestLoader` (`0..1` progress + `version` cache busting), `appendCacheBust`, `SpriteManager.setCacheBust()`, `SoundMixer.setCacheBust()`, and `VersionChecker` (`cache: 'no-store'` + `_t` deploy detection). |
| Debug displays | Working with limits | `showCollisions` draws active `CollisionBox` outlines in `GameViewport.drawElement`; `showPerfStats` renders an FPS/frame overlay in `Game.step`. |
| Scenes and prefabs | Working with limits | `Scene`, `SceneManager` (`game.Scenes`, including `fade`/`wipe`/`iris` transitions), `PrefabRegistry`, and `SceneSerializer` provide isolated scene element registries, `onEnter`/`onExit` scene switching, `depthSort` mode, `type`/`parent` metadata, and versioned JSON serialize/deserialize. SceneSerializer v2 accepts v1 data through migration and can place a managed object on an attached map through `gridPlacement`. |
| Local samples | Present | [Lantern Lake](tutorial/examples/basic/index.html) shows the engine’s particle emitters, reflected fireworks and reduced motion controls. [After School](tutorial/cinema/index.html) compares three camera looks on a rooftop. [Town Square](tutorial/town/index.html) adds animated fountain jets and ripples. See [MAV-130](engineering/tasks/MAV-130.md). `examples/circus/` is a five-stage arcade example migrated to the ADR-0009 `src/content/` layout. `examples/kungfu/` is a self-contained TypeScript managed game using engine scenes, elements, input, sprites, audio, UI, and saves. Its illustrated PNGs and existing WAV assets are included, so a fresh checkout can build and play it. |
| Managed maps | Structured project data | Schema v3 supports flat orthogonal and 2:1 isometric maps. Project v5 adds raised cells and explicit footprints. Use Scene.occupantsAt, isCellTraversable and pickMapSurface for interactions. |
| Managed sound cues | Structured project data | Schema v3 supports maverick-sound-v1 PCM WAV cues. Generated registration exposes typed metadata. Visual actions use Web Audio buses and spatial playback. |
| Managed fonts | Structured project data | Schema v3 supports maverick-font-v1 TrueType styles. Use getManagedFont and preloadManagedFonts before mounting the game. |
| Managed UI layouts | Structured project data | Schema v4 supports maverick-ui-v1 under src/content/ui. Use getManagedUILayout, mountManagedUI and its reflow and disposal methods. |
| Managed sprite frames | Structured project data | FrameAnimationController selects visual frames and body boxes on the same tick. Use frameRegionToWorldAt and frameRegionsOverlap for role-based masks and axis-aligned contacts. |
| Package and quality | Verified baseline | Rollup, declarations, `.` and `./dist` exports, `typecheck`, `npm test` (`node --test` unit suite), and local package checks pass. CI commands pass locally in isolated Node 20 and 22 Linux containers; a hosted GitHub Actions run for the submitted revision remains to be recorded. |

## Public API map

| Export | Principal members |
| --- | --- |
| `Game`, `GameConfig`, `MountOptions`, `SystemPerformance`, `GameMouseEvent`, `GameKeyEvent` | Lifecycle callbacks; `mount`/`unmount`; `step`; `Scenes`, `Elements`, `Viewport`, `Sprites`, `Fonts`, `Sounds`, `Logger`; mouse/key hooks |
| `Scene`, `SceneConfig`, `PrefabRegistry` | Per-scene `Elements`, `Map`/`setMap`, `depthSort`, `onEnter`/`onExit`/`onUpdate`/`onDraw`; prefab factory registration |
| `VisualBehaviorRunner`, `VisualBehaviorProgram`, `VisualExtension`, `validateVisualBehavior`, `createVisualSceneHost`, `ManagedVisualElement`, `ManagedVisualScene` | Typed data-only rules, fixed-step queued signals/input/frame contacts, scene and object-instance attachment, named save/load slots, built-in movement/grid step/grid interaction/sprite/scene/audio/timeline actions, scene-owned visual UI with variable-bound labels, and code extension handlers |
| `SceneManager` | `add`, `has`, `get`, `remove`, `switchTo`, `Current`, `LayerIds`, `HasModal`, `pushLayer`, `replaceLayer`, `popLayer`, `setLayer`, `dispatchInput`, `disposeLayers` |
| `SceneSerializer`, `SCENE_SCHEMA_VERSION` | `serialize`, `deserialize`, `migrate`, `populate` with versioned schema |
| `GameElement`, `GameElementManager` | Abstract element callbacks; name based registry and iteration |
| `Camera2D`, `Camera2DConfig`, `WorldRect` | Pan, zoom, rotation, bounds clamping, target follow, shake, `worldToScreen`/`screenToWorld`, `isVisible` |
| `AnimationPlayer`, `AnimationClip` | Frame-based sprite animation state machine (`addClip`, `play`, `stop`, `update`, `onComplete`) |
| `TileMap`, `TileMapConfig`, `TileLayer` | Orthogonal and isometric tile grids with chunked offscreen caching and camera culling |
| `ManagedTileMap`, `ManagedMapData` | Scene-owned map drawing, origin-aware projection/picking, layer data and explicit walkability query |
| `GameViewport`, `ViewPortConfig`, `TextBlockOptions` | Canvas attachment, `beginCamera`/`endCamera`, DPR scaling, `clientToLogical`, `worldToIso`/`isoToWorld`, `measureText`, `drawTextBlock`, drawing |
| `UIManager`, `UINode`, `UIPanel`, `UILabel`, `UIButton`, `UIProgressBar`, `UIStack` | Retained in-canvas UI widgets, z-ordered hit testing, keyboard focus, and pointer consumption |
| `SpriteManager`, `SpriteConfig`, `SpriteSource`, `SpriteLoadState` | Native image loading, `preload`, and sprite metadata registration |
| `FrameAnimationController`, `FrameSheet`, `SpriteFrame`, `FrameRegion`, `frameRegionToWorld`, `frameRegionsOverlap` | Opt-in managed frame playback, pivot/flip/scale region transforms, body box binding, and role-filtered contact queries |
| `CollisionBox`, `CollisionSets` | Axis aligned box data and manual overlap query |
| `SoundMixer`, `SoundChannel` | URL based audio, stable `getSourceRegistration(id)` identity, and pooled HTML audio elements |
| `GameFontManager`, `GameLog` | Named font configs with `add`, `get`, `has`, `remove`, and console logging |
| `ManagedUILayoutData`, `mountManagedUI`, `validateManagedUILayout` | Versioned widget data, typed command binding, atomic mount and disposal |

## Known correctness and design risks

1. [0.12.0 verification](RELEASE-012-QA.md) covers the editor, font rendering, keyboard navigation and physical device checks. The native folder dialog and unconfirmed hardware interactions remain open.
2. [IDE delivery](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/engineering/IDE-DELIVERY.md) includes the graphical editor journey and the Market pilot. See the verification record for coverage limits.
3. Historical local runs in Node 20 and 22 Linux containers apply to earlier revisions. See the [1.0.0 verification report](benchmarks/evidence-019.md) for the current environment. Hosted CI remains separate. Ekonomiya migration remains deferred.

## Source of truth and status discipline

The source files named in `docs/PROJECT.md` are evidence for this inventory. Change this file with any engine API or behavior change. Mark a capability "working" only after its intended behavior has a reproducible verification path; do not infer readiness from a config field or registry method.

The [live fit interface](../packages/render3d/README.md#live-authoring-input) accepts optional bind-space fields and ten weights for GPU shape changes and local support-plane projection. [MAV-108](engineering/tasks/MAV-108.md) records the browser checks. The host still supplies the reference pose.
