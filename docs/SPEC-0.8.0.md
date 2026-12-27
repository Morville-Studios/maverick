# Maverick `0.8.0` Specification — Genre-Agnostic Gameplay, Transitions, Spatial Audio & Play-in-Editor

- **Target Semver:** `0.8.0` (minor additive release over `0.7.0`, zero breaking API changes)
- **Product Boundary:** Singleplayer 2D & 2.5D browser canvas games (platformers, shooters, fighting games, sports, action, puzzle, simulations, and RPGs), zero external runtime dependencies.

---

## 1. Genre-Agnostic Gameplay Primitives (`src/GameplayPrimitives.ts`)
1. **`StateMachine<TState extends string, TContext = unknown>`**
   - Generic finite state machine with `onEnter`, `onUpdate(dt, ctx)`, and `onExit` hooks, transition guards (`canEnter`), elapsed time in current state (`StateElapsed`), and `onTransition: Signal<{ from: TState | null; to: TState }>`.
   - Use cases: fighter stances (`idle` / `jab` / `block` / `hitstun`), sports AI (`dribble` / `pass` / `shoot`), shooter enemies (`patrol` / `aim` / `reload`), platformer movement (`grounded` / `airborne` / `dash`).
2. **`ObjectPool<T>`**
   - Generic pre-warmable object pool (`acquire()`, `release(item)`, `releaseAll()`, `activeCount`, `availableCount`, `maxSize`).
   - Use cases: bullets, hitboxes, floating damage/score numbers, coins, soccer balls, debris.
3. **`Blackboard`** (generic state store, **not** RPG-specific)
   - Typed, `SaveManager`-serializable key-value store (`get`, `set`, `increment`, `has`, `delete`, `watch(key, cb)`, `toJSON()`, `fromJSON()`).
   - Use cases: match score, round timer, ammo/stamina, combo counter, unlocked levels, or story flags.

## 2. Visual Polish & `SceneManager` Transitions
1. **Built-in `SceneManager` Transitions**:
   - Optional transition config on `switchTo(id, game, { type: 'fade' | 'wipe' | 'iris', duration: 0.35, color: '#000000' })` with smooth out-then-in overlay rendering and input/update guard options.
2. **`ParallaxLayer`**:
   - Camera-driven multi-depth background layer (`scrollFactorX`, `scrollFactorY`, `repeatX`, `repeatY`, `autoScrollX/Y`) for skies, stadiums, arenas, and scrolling shooters.
3. **Hit-Flash & Post-Process Hooks**:
   - Per-element `tintFlash` / `flashColor` helper (ideal for fighting/shooter/platformer hit feedback) and `GameViewport` filter presets (pixelate / chromatic / bloom-glow).

## 3. Spatial & Adaptive Web Audio (`SoundMixer`)
1. **`crossfadeMusic(id, durationSeconds, options?)`**: Smooth `GainNode` volume ramp between active music tracks.
2. **`playSpatial(id, sourcePos, listenerPos, options?)`**: Stereo panning (`StereoPannerNode`) + distance attenuation for off-screen shots, footsteps, or ball impacts.

## 4. Top-Down / Action Movement (`KinematicBody`)
1. **`moveAndSlideTopDown(vel, dt, colliders)`**: Smooth wall-sliding along AABB/circle obstacles without gravity (for shooters, sports, and top-down action).
2. **`applyImpulse(vx, vy)` / `knockback` damping**: Crisp hit-stun and recoil physics for fighters and shooters.

## 5. Play-in-Editor (`tools/editor/`)
1. **Live Play / Pause / Step Preview**: Run the authored scene directly inside `tools/editor/index.html` using `maverick.esm.js` without leaving the editor, plus reset back to edit mode.
2. **TileMap Brush Painting**: Paint tile IDs directly onto the grid in the editor and export to JSON.

---

## Acceptance Criteria
1. All new APIs are strictly typed, exported from `src/index.ts`, and documented with TSDoc.
2. Unit tests cover `StateMachine`, `ObjectPool`, `Blackboard`, `SceneManager` transitions, `ParallaxLayer`, `SoundMixer` spatial/crossfade, and top-down `moveAndSlideTopDown`.
3. `npm run typecheck`, `npm test`, and `npm run build` pass with `0` errors.
4. Focused single-topic chapters in `docs/tutorial/` (with dedicated live PoCs) and `docs/FEATURES.md` are updated and verified in a live browser.
