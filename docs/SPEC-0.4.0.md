# Maverick Game Engine v0.4.0 Architecture & Feature SPEC

- **Status:** Implemented (pending `package-lock.json` sync & live browser E2E)
- **Date:** 2026-11-28
- **Target Semver:** `0.4.0` (breaking from `0.3.12` per [ADR-0001](adr/0001-remove-react-and-storybook.md))
- **Product Target:** Framework-agnostic, strongly-typed TypeScript **2D / isometric 2.5D browser canvas engine** designed for both human developers and AI-assisted game production.

> [!IMPORTANT]
> Capabilities listed in this SPEC as **Planned (`0.4.0`)** are **proposed targets**, not implemented APIs. See [FEATURES.md](FEATURES.md) for verified current behavior. Cross-cutting public API additions require an accepted ADR in `docs/adr/` before implementation.

---

## 1. Benchmark & Honest Gap Analysis (vs. Godot 2D, Unity 2D, XNA/MonoGame)

Maverick's current baseline (post ADR-0001 and ADR-0002) is comparable to an **early XNA/MonoGame core loop**: it has a fixed-step `rAF` loop, `Game`/`GameElement` OOP lifecycle, `SceneManager`, `PrefabRegistry`, versioned `SceneSerializer`, DPR-aware Canvas 2D rendering, and basic AABB overlap queries.

It is **not yet competitive** with Godot 2D, Unity 2D, or a mature XNA/MonoGame stack in the following areas:

| Area | Current State (Verified) | Honest Critique & Bottleneck |
| --- | --- | --- |
| **Camera & World Space** | No `Camera2D`; all drawing uses raw canvas coordinates | Cannot pan, zoom, follow a player, shake on hit, or cull offscreen entities. |
| **Transforms & Hierarchy** | `pos`, `zIndex`, and `parent?: string` exist in config, but `pos` is always world-space | No `rotation`, `flipX`/`flipY`, `alpha`, or parent-to-child transform propagation (e.g., attached weapons, shadows, floating HUD bars). |
| **Sprite Animation & Tilemaps** | `SpriteConfig` crops static sub-rectangles; no animation or tilemap | No frame sequences, playback states, or chunk-cached tilemaps; drawing large RPG/isometric maps element-by-element will bottleneck CPU. |
| **Text & Canvas UI** | Single-line `fillText` with `GameFontConfig`; **zero UI widgets** | No word wrapping, alignment, `measureText`, buttons, panels, lists, or focus navigation. UI-heavy sim/storefront games cannot use the canvas cleanly. |
| **Audio** | `SoundMixer` pools `HTMLAudioElement`s | High startup latency, unreliable rapid-fire SFX overlap, no volume/pan/looping, and no `master`/`sfx`/`music` buses. |
| **Collision & Physics** | Manual O(N²) `collidesWithElement` boolean check | No collision layers/masks, no `enter`/`stay`/`exit` events, no spatial hash, and no raycast/point queries. |
| **Input** | Raw mouse events + `isKeyDown(key)` | No named action mapping (`"confirm"`, `"attack"`), no `justPressed`/`justReleased` per-tick edge detection, and no touch/gamepad support. |
| **Time-bound Gameplay Helpers** | Only raw `timeDelta` in `onUpdate` | No pause-aware `Timer`, `Tween` easing, or typed `Signal`/`EventBus` for decoupled gameplay/UI events. |
| **Persistence & Asset Loading** | Per-image `SpriteManager.preload()`; no save system | No unified `AssetManifest` with `0..1` progress for loading screens, and no versioned browser save-slot API. |

---

## 2. Release `0.4.0` Workstreams & Testable Contracts

### Workstream A: Camera2D, Transforms, Animation & Tilemaps (Completes P1.3)
*Required ADR before implementation: `0003-camera-transforms-and-tilemap.md`*

1. **`Camera2D`**:
   - Properties: `x`, `y`, `zoom` (default `1`), `rotation` (default `0`), `bounds?: Rect`, `followTarget?: GameElement`, `followLerp` (`0..1`).
   - Methods: `worldToScreen(pos)`, `screenToWorld(pos)`, `isVisible(bounds)` (frustum culling), `shake(intensity, durationSeconds)`.
   - Viewport integration: `GameViewport.beginCamera(camera)` / `endCamera()` applies camera transform cleanly on top of DPR transform.
2. **Element Transforms & Parent Hierarchy**:
   - Add `rotation?: number` (radians), `flipX?: boolean`, `flipY?: boolean`, `alpha?: number` (`0..1`) to `GameElementConfig`.
   - Resolve `getWorldPosition(element)` by walking `parent` links (with cycle detection throwing a clear error).
3. **`SpriteAnimation` / `AnimatedSprite`**:
   - `AnimationClip`: `{ id, frames: string[], fps: number, loop: boolean }`.
   - `AnimationPlayer`: `play(id, restart?)`, `stop()`, `update(timeDelta)`, `CurrentFrame`, `onComplete?: (clipId) => void`.
4. **`TileMap` & Isometric Layer**:
   - `TileMap`: grid dimensions, `tileWidth`/`tileHeight`, `orientation: 'orthogonal' | 'isometric'`, multi-layer tile IDs, and offscreen `<canvas>` chunk caching so static layers blit in 1 `drawImage` per visible chunk.

### Workstream B: Text Layout & Retained Canvas UI Toolkit (P2.2a)
*Required ADR before implementation: `0004-canvas-ui-and-text-layout.md`*

1. **Multi-line Text & Measurement**:
   - `GameViewport.measureText(text, font, maxWidth?)` returning `{ width, height, lines }`.
   - `GameViewport.drawTextBlock(text, rect, font, options: { align?: 'left' | 'center' | 'right', valign?: 'top' | 'middle' | 'bottom', lineHeight?: number, wrap?: boolean })`.
2. **Retained Canvas UI Nodes**:
   - Base `UINode` (`bounds`, `visible`, `enabled`, `zIndex`, `onPointerEnter`/`Leave`/`Down`/`Up`/`Click`, `consumePointer: boolean`).
   - Core widgets:
     - `UIPanel` (background fill, border, optional padding)
     - `UILabel` (wrapped/aligned text)
     - `UIButton` (`normal` / `hover` / `pressed` / `disabled` visual states, `onClick` callback, keyboard `Enter`/`Space` activation)
     - `UIProgressBar` (value `0..1`, fill/track colors)
     - `UIContainer` / `UIStack` (vertical/horizontal spacing & alignment)
   - **Input priority rule**: `UIManager` processes pointer events **before** gameplay `onMouseDown`/`onMouseClick`; if a visible `UINode` handles the event (`consumePointer: true`), gameplay input is suppressed for that event.

### Workstream C: Web Audio Engine & Buses (P2.2b)
*Required ADR before implementation: `0005-web-audio-buses.md`*

1. **Web Audio Backend (`AudioContext` + `GainNode`)**:
   - Buses: `'master'`, `'sfx'`, `'music'` (plus custom buses), each with `volume` (`0..1`) and `muted` state.
   - Preload and cache decoded `AudioBuffer`s (`Sounds.preload(id?)`) with explicit `'idle' | 'loading' | 'ready' | 'error'` state.
   - Support overlapping one-shot SFX (`play(id, { bus: 'sfx', volume, rate })`), looping music (`playMusic(id, { fadeSeconds })`), and automatic `AudioContext.resume()` on first user pointer/key gesture.
   - Graceful fallback / no-op in non-DOM headless tests.

### Workstream D: Collision Layers, Events & Spatial Index (P2.1)
*Required ADR before implementation: `0006-collision-layers-and-events.md`*

1. **Layers & Masks**:
   - Add `layer: number` (bitmask, default `1`) and `mask: number` (bitmask, default `0xFFFFFFFF`) to `CollisionSets`.
2. **Collision Lifecycle Events**:
   - `CollisionSystem.step(elements)` tracks active pairs across fixed ticks and dispatches `onCollisionEnter(other)`, `onCollisionStay(other)`, and `onCollisionExit(other)`.
3. **Spatial Hash & Queries**:
   - Uniform-grid `SpatialHash` to avoid O(N²) checks on large maps.
   - Point query (`queryPoint(x, y, mask)`), AABB query (`queryRect(rect, mask)`), and raycast (`raycast(origin, dir, maxDist, mask)`).

### Workstream E: Input Actions, Timers, Tweens, Signals & Save Data (Cross-cutting DX)
1. **Input Action Map (`InputManager`)**:
   - Bind named actions (`"move_up"`, `"confirm"`, `"pause"`) to keyboard keys, mouse buttons, or gamepad buttons.
   - Per-fixed-tick state: `isActionPressed(name)`, `isActionJustPressed(name)`, `isActionJustReleased(name)`.
2. **Pause-Aware `Timer` & `Tween`**:
   - `TimerManager.after(seconds, fn)` / `every(seconds, fn)` and `TweenManager.to(target, props, durationSeconds, easing)` stepped inside `Game.step()` so pausing the game pauses all timers and tweens automatically.
3. **Typed `Signal<T>`**:
   - Lightweight `connect(handler)` / `emit(payload)` / `disconnect(handler)` primitive for decoupling gameplay state from UI and audio.
4. **2.5D Pathfinding & Particle Polish**:
   - `GridPathfinder` (A* on 2D/isometric grids with diagonal/cost options).
   - `ParticleEmitter` (pooled 2D particles for hit sparks, dust, UI confetti).
5. **Unified `AssetManifest` & `SaveManager`**:
   - Single JSON manifest loader reporting `{ loaded, total, progress }` for loading screens.
   - Versioned `SaveManager` (`localStorage` adapter in browser, in-memory adapter in Node tests) with schema migration hooks.

### Workstream F: Quality, Browser E2E & Release Discipline (P0.1/P0.2 Completion)
1. Regenerate `package-lock.json` (`npm install`) so `npm ci` matches `package.json`.
2. Add headless browser E2E verification (e.g. Playwright) running [examples/basic/index.html](file:///d:/adoni/repos/game-reactor/examples/basic/index.html) and a new `examples/ui-and-iso/` showcase.
3. Add GitHub Actions CI running `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and packed consumer smoke check.
4. Bump `package.json` version to `0.4.0` with changelog and `0.3.x -> 0.4.0` migration guide.

---

## 3. Recommended Implementation Sequence

| Phase | Scope | Primary Benefit |
| --- | --- | --- |
| **0.4.0-alpha.1** | Workstream A (`Camera2D`, transforms, `SpriteAnimation`, `TileMap`) | Unlocks scrolling worlds, isometric maps, and animated characters. |
| **0.4.0-alpha.2** | Workstream B (Text wrapping + Canvas UI `Panel`/`Label`/`Button`/`List`) | Unlocks menus, HUDs, dialogue, and shop/economy screens. |
| **0.4.0-alpha.3** | Workstream C (Web Audio buses) + Workstream E (`InputManager`, `Timer`/`Tween`, `Signal`, `SaveManager`) | Unlocks responsive audio, rebindable controls, and save slots. |
| **0.4.0-alpha.4** | Workstream D (Collision layers/events/spatial hash) + `GridPathfinder` + `ParticleEmitter` | Unlocks combat, hitboxes, NPC pathing, and game feel. |
| **0.4.0** | Workstream F (Browser E2E, CI, `0.4.0` release prep & migration docs) | Production-ready `0.4.0` release. |

---

## 4. Compatibility & Migration Contract (`0.3.x` → `0.4.0`)

- **Breaking changes from `0.3.12`**:
  - `GameComponent` (React) and Storybook removed ([ADR-0001](adr/0001-remove-react-and-storybook.md)); migrate `<GameComponent game={g} />` to `g.mount(canvasOrElement)`.
  - `GameViewport.canvasRef` and `SpriteManager.render()` removed.
  - `GameElementManager.add` throws on duplicate names; `GameElement.Config.collisions` is preserved rather than overwritten.
- **Additive / non-breaking in `0.4.0` workstreams**:
  - `Game`, `GameElement`, `Scene`, `SceneManager`, `PrefabRegistry`, and `SceneSerializer` remain backward-compatible; new systems (`Camera2D`, `UIManager`, `InputManager`, `CollisionSystem`, `TimerManager`, `TweenManager`) attach cleanly without breaking existing `onUpdate`/`onDraw` code.
