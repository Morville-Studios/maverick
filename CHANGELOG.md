# Changelog

## 2.0.0 · breaking candidate

- One engine-owned GPU viewport for gameplay, overlays and effects. See [the migration guide](docs/HANDOFF-200.md) for command, sizing, texture and lifecycle changes.
- Removed independent game presentation and old backend switches. Existing releases remain available for pinned projects.

## 1.3.0 (in development)

- [Camera, atmosphere, character and contact updates](docs/HANDOFF-130.md).
- [Managed VR entry and recovery](docs/XR-SESSION.md) for WebGL2 games.

## 1.2.0 (published as 1.2.1)

- [Optional WebGL2 character preparation](docs/HANDOFF-120.md#preparing-character-scenes) with separate transmission material state and upcoming camera look hints.

- [Developer handoff](docs/HANDOFF-120.md) for fixed replay, Room checkpoints, independent facial channels, upfront graphics preferences and game analysis.
- Add opt-in concurrent save sessions and recoverable startup file revisions. Existing synchronous saves remain available.

## 1.1.0

- Add optional [character materials](docs/CHARACTER-RENDERING.md), skin and hair lighting, eye refraction, expression and cosmetic layers, character scheduling and first-frame shader preparation.

- Extend animated contact, joint-local props, grip and body constraints, independent video frames and WebGL2 camera bank recovery. Add opt-in shadow batching and indirect light filtering. [Cinemo migration guide](docs/CINEMO-11.md).
- Load authored character levels within transfer and memory limits. Town Square demonstrates Celia Leung v21 and retains an original-model comparison.
- Group static scenery, share shadows across XR eyes and reuse distant poses. Keep native XR scale independent of character detail.
- Add game-scoped content checks, repair, save policies, optional menus and worker reduction for simple static geometry.
- [Guide and compatibility](docs/HANDOFF-110.md) · [Verification](docs/engineering/tasks/MAV-152.md).

## 1.0.0 (first stable release candidate)

The work tracked as SPEC-019 ships as 1.0.0. Upgrade directly from 0.18.1. Existing imports remain supported.

- Import hexagonal and staggered Tiled maps with timed tile animations. Compose nested masks and in-game video on the existing canvas. Bake static lighting and skip occluded objects using visibility cells or WebGL2 depth queries.

- Add opt-in WebGPU graphics and compute, WebGL2 compatibility, separate quality and resolution controls and native-resolution Town XR Auto.
- Extend rigid body contacts, animation sampling, lighting, camera inspection, stereo routing, component updates and scene streaming.
- See the [migration guide](docs/MAVERICK-019.md) and [measured limits](docs/benchmarks/evidence-019.md).

## 0.18.0

- Add opt-in skinned batches, crowd pose interpolation, material deformation, lighting, particle and streaming controls.
- Extend fixed-step physics, navigation, animation playback, input, UI, sound and browser multiplayer.
- Add frame inspection, resource attribution, content checks and incremental builds.
- See the [public examples](docs/MAVERICK-018.md) and [measured limits](docs/engineering/tasks/MAV-150.md).

## 0.17.0

- Add server-authoritative multiplayer, streaming mesh clusters, linked world cells, rotating sweeps and multi-impact physics.
- Add optional indirect light, shader graphs, shared GPU animation rows, deterministic GPU particle previews and frame traces.
- Ship the maverick-deliver command for Windows, Linux and mobile web builds. Steam preparation is optional.

- Add [gameplay physics, cameras, navigation, character playback, material controls and asset decoding](docs/MAVERICK-017.md).
- Extend reusable input, accessibility, audio, replay, diagnostics, world effects and streamed terrain.
- Add optional actor reflections and camera preparation timings. Preserve defaults and existing imports.

## 0.16.0

- Generate, validate, test and build managed games without a visual editor. Existing engine imports and project data stay compatible.
- Use the independent [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) to open an existing game, edit it visually, debug and export it. The [migration guide](docs/MAVERICK-016.md) covers changed launch instructions and old projects.

## 0.15.0

- Opt into supported rig rest, query live colliders and inspect individual mesh parts. Use the lightweight physics worker entry, blend local poses and schedule independent audio buffers.
- Prepare camera views asynchronously, set clip registration order and seek overlapping translucent effects. Correct shared material order and AMD optics warnings. Scene reflections are optional.
- Select detail by display coverage, budget residency, cull trusted animated bounds and adapt preview quality independently of capture. Use the screen entry for small 2D and isometric builds.
- Read the [migration guide](docs/MAVERICK-015.md) and [measurements](docs/benchmarks/production-015.md). Material sharing stays optional. The measured desktop controls missed the 60 fps target.

## 0.14.0

- Studio skin respects packed roughness in live and imported models. Painted skin keeps its previous fallback.
- Import bindPose3D through the lightweight pose entry. Apply successive impulses to simulated rigs and opt into full-resolution garment self-contact.
- Enable moving actor collisions on stacked terrain. Use throwable spheres for held contact, throws, bounce and settling.
- Pick visible surfaces and use separate XR grip and select actions. Change style, eye resolution and effects from Town Hall. Full and Sharp now use FXAA.
- Follow multiple named attachments and reuse captured screen content. See the [migration guide](docs/MAVERICK-014.md) and [open checks](docs/engineering/tasks/MAV-146.md).

## 0.13.0

- Added fitted character playback, garment contact and cinematic controls. See the [comparison results](docs/MAV-145-RESULTS.md).

## 0.12.0

- Author and navigate stacked surfaces in Room Studio. Inspect saved statements in local Play.
- Navigate Market by keyboard and announce changing HUD labels.
- Stream compatible character variations, play facial and contact tracks, and seek physics from cached simulation points.
- Compare GLB variants, pack texture tiles, measure frame costs and inspect crowd detail.
- Record camera passes at rational frame rates with aligned audio and motion references across cuts.

See [usage and migration](docs/MAVERICK-012.md) and [external testing](docs/EXTERNAL-TESTING.md).

## 0.11.0

- Unified 2D, isometric and 3D drawing through Three.js. Browser games require WebGL2. Legacy drawing options use adapters.
- Consolidated rendering, cinematic cameras, production tools and XR into @morvillestudios/maverick. Follow the [migration checklist](docs/USAGE.md#migration).
- Updated game starters, editor wizards, demos and [AI guidance](docs/AI-GUIDE.md).

## 0.8.0 (2026-11-28)

### Added
- **Genre-Agnostic Gameplay Primitives (`src/GameplayPrimitives.ts`)**: `StateMachine<TState, TContext>`, `ObjectPool<T>`, and serializable `Blackboard` with `watch(key)` signals.
- **CDN Cache Busting & Live Update Detection (`src/CacheBust.ts`, `src/PersistenceAndAssets.ts`)**: `appendCacheBust()`, `AssetManifest.version`, `SpriteManager.setCacheBust()`, `SoundMixer.setCacheBust()`, and `VersionChecker` (`cache: 'no-store'` + `_t` deploy detection + `reloadApp()`).
- **Scene Transitions & Visual Polish**: `SceneManager.switchTo(id, game, { type: 'fade' | 'wipe' | 'iris', duration, color })`, `ParallaxLayer` multi-depth scrolling, and `GameElement.flash()` hit-flash helper.
- **Spatial & Adaptive Web Audio (`src/SoundMixer.ts`)**: `crossfadeMusic()` and `playSpatial()` (`StereoPannerNode` + distance attenuation).
- **Top-Down Movement & Knockback (`src/CollisionSystem.ts`)**: `KinematicBody.stepTopDown()` wall-sliding and `applyImpulse()` / `decayImpulse()`.
- **Play-in-Editor Pause & Step (`tools/editor/`)**: Added **⏸ Pause** and **⏭ Step** (`16.67ms`) to Play-in-Editor preview, plus hosted copy at `docs/tutorial/editor/`.
- **17 Single-Topic Interactive Tutorials (`docs/tutorial/`)**: Un-compacted all multi-topic guides into 17 focused chapters with per-feature live PoCs (including interactive Gamepad calibration and embedded Visual Scene Editor).

### Fixed
- **Right-Triangle Slopes (`src/CollisionSystem.ts`)**: Fixed slope colliders so actors glide along the diagonal hypotenuse and snap downhill instead of resting on the top AABB edge.
- **RPG Dialog Choice Hit-Testing & Hover (`src/UI.ts`)**: Added per-choice hover highlight pills, `ArrowUp`/`ArrowDown` keyboard selection, and strict click hit-testing in `UIDialogBox`.
- **Audio Bus Mute (`src/SoundMixer.ts`)**: `SoundMixer.play()` now suppresses playback immediately when `master` or target bus is muted.
