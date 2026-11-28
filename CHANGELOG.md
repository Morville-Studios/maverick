# Changelog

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
