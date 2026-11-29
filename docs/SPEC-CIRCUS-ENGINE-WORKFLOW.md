# SPEC-CIRCUS-ENGINE-WORKFLOW: Lessons from the Circus game

Status: Proposed implementation plan; this document records the owner's requested direction, not shipped APIs.
Owner / approval reference: Owner request on 2026-11-29 to document Circus lessons and establish an OOP project structure for larger games.
Related roadmap / ADR / issue: [Roadmap](ROADMAP.md), [ADR-0002](adr/0002-scene-and-entity-model.md), [ADR-0008](adr/0008-visual-editor-and-070-platform.md), [MAV-025](engineering/tasks/MAV-025.md).

## Problem and observable outcome

Circus demonstrates a playable five-stage game, but the source shows where engine facilities exist without an easy game-facing workflow, where the sample writes its own reusable mechanics, and where it correctly owns game-specific rules. The one-file `create-maverick` starter gives larger games no maintainable OOP layout. AI developers need a stable directory and ownership contract, plus evidence-based criteria for deciding whether to add an engine API.

The outcome is an official project template and project check for organized games, a smaller and better-tested Circus example, and narrowly scoped runtime improvements only where a second game or a focused Circus conversion proves the need. No performance claim follows from Circus until measured.

## Current behavior and evidence

| Need | Engine today | Circus today | Assessment / owner |
| --- | --- | --- | --- |
| Scenes and reusable objects | `Scene`, `SceneManager`, `GameElement`, `PrefabRegistry`, and `SceneSerializer` exist under the accepted OOP model in ADR-0002. | Five `Stage*Scene` subclasses share `BaseStageScene`; `CircusPlayer` is a `GameElement`. The base scene also owns stage rendering, movement, obstacles, transitions, and scoring. | Scene ownership works. Move reusable behaviors and presentation out of the growing base class as the game grows. This is primarily example architecture and scaffolding work. |
| Horizontal velocity and gravity | `KinematicBody` supplies velocity, gravity, friction, speed limits, impulses and collision resolution through `CollisionSystem.moveAndSlide` (`src/CollisionSystem.ts`). | `BaseStageScene.handleRunUpdate` and `handleJumpUpdate` calculate `vx`, `vy`, `x`, `y`, and floor contact; Stages 2–5 repeat or specialize these equations. | Generic integration and contact handling already exist in the engine but are not used by Circus. First prove an adapter/controller with one stage; keep stage tuning in the game. |
| Jumping and bounce | `KinematicBody` has velocity and floor results, but no named platform-character jump controller. | The stages set negative `vy` directly; Stage 4 applies a trampoline bounce, Stage 3 lands on moving balls, and Stage 5 transfers trapeze motion. | A reusable jump request/floor-contact helper is a candidate. Jump strength, ball riding, trampoline scoring, and trapeze transfer are Circus rules. Do not bake these into generic physics. |
| Ragdoll | No joint/constraint ragdoll system is verified in `src/` or used by Circus. | Hurt uses a sprite/state/timer and respawn; there is no articulated body simulation. | Ragdoll is **not** a Circus gap. Treat it as a separate proposed 2D feature only after a game requires jointed bodies and supplies acceptance cases. A hurt animation is not ragdoll physics. |
| Collision and triggers | `CollisionSystem` supports AABB queries, layers, events, one-way and slope handling; `KinematicBody` can resolve solids. | Pots, monkeys, balls, springs, hoops, and goal checks use manual rectangles and state checks on pooled plain objects. | Trial-convert ordinary contact and floor checks. Keep hoop opening/scoring, landing permissions, and chained bounce scores as game rules. Do not replace the full game with engine colliders before testing the conversion cost. |
| Sprite animation | `SpriteManager` registers frame rectangles and `AnimationPlayer` advances clips in seconds. | Performer and crowd use registered frames/`AnimationPlayer`; several obstacles select frames with `Math.floor(flameClock * fps) % count`, and `drawFrame` repeats source-scale math. | Use registered clips for the remaining animations. If pooled non-`GameElement` objects still require repeated crop math, evaluate a small sprite-by-ID draw API with measured call-site reduction. |
| Timers and lifecycle | `TimerManager`/`TweenManager` exist and pause with the game. | The scene keeps `spawnTimer`, `flameClock`, and clear/hurt counters. | Numeric counters are valid deterministic game state. Use engine timers for independent scheduled events where they simplify cancellation; do not migrate every counter. |
| UI, sound, save, and loading | `UIManager`, sound buses/spatial playback, `SaveManager`, and `AssetManifestLoader` with progress callback exist. | Circus uses UI widgets, HUD drawing, sound, save, and a manifest; it preloads roughly 5.1 MB of 26 local assets before mount and displays only a static loading message. | Custom HUD appearance belongs in Circus. Use the existing progress callback and measure startup before adding scene-specific loading APIs. |
| Build and browser proof | `npm run build` creates `dist/esm/index.js`; CI runs unit/package checks and opens tutorial pages in a browser. | Circus checks in `maverick.esm.js` as a copied runtime; seven Circus tests cover selected behaviors, while CI does not play Circus. | Automate bundle generation/parity and add a browser gameplay flow. Passing unit tests proves behavior under mocks, not a full playthrough or frame-time efficiency. |

Source anchors: `examples/circus/src/scene/BaseStageScene.js`, `Stage3BallScene.js`, `Stage4HorseScene.js`, `Stage5TrapezeScene.js`, `examples/circus/src/main.js`, `examples/circus/test/circus.test.mjs`, `packages/create-maverick/bin/create-maverick.js`, `src/CollisionSystem.ts`, `src/SpriteAnimation.ts`, `src/PersistenceAndAssets.ts`, and `.github/workflows/ci.yml`.

## Proposed project structure and ownership contract

The runtime loads modules and URLs; it cannot inspect a consumer's source folders in the browser. Enforce the official convention in **project tooling**: `create-maverick` generates it, the editor writes through it, a project checker validates it, and first-party games run the check in CI. Managed projects have one visible, type-first `src/content/` tree: code, authored data, and binary media for a resource type live together. The editor shows actual source paths without translating between separate roots. The `maverick` runtime package remains usable by existing projects with other layouts; using the official editor requires the managed project format.

```text
my-game/
  maverick.project.json  # proposed project index: version, resource IDs and canonical paths
  index.html             # development entry; build emits dist/index.html
  src/
    main.ts            # mount/bootstrap only
    game/
      MyGame.ts         # engine composition and global services; consumes generated registrations
      config.ts         # logical viewport and game constants
    content/
      scenes/            # scene classes and scene/level JSON
      objects/           # GameElement classes and prefab data
      systems/           # shared rules (ScoreService, SpawnSystem)
      spritesheets/      # PNG sheets/atlases beside frame metadata
      animations/       # clips beside custom controllers
      audio/            # music/effects beside cue data and custom behavior
      fonts/            # font files and optional metadata
      ui/               # HUD/menu classes and authored layouts
    generated/          # tool-maintained runtime registrations from the project index
  tests/
    unit/
    browser/
  dist/                  # generated web distribution: HTML, JS, CSS, and media
```

**No scene-local `objects/`, `animations/`, `audio/`, `ui/`, or asset folders.** A resource used by only one scene still belongs under its canonical type root; namespaced subfolders such as `src/content/objects/stage-one/` are allowed. A sheet image and its frame metadata both live under `src/content/spritesheets/`; a sound file and its cue data both live under `src/content/audio/`. Scene classes own composition and lifecycle. Object classes own their state and behavior. Systems own shared rules. UI classes own presentation and input widgets. `main.ts` only creates and mounts the game.

The accepted [ADR-0009](adr/0009-managed-project-format.md) defines `maverick.project.json` as the single index of stable scene, object, sprite-sheet, animation, sound, font, and UI IDs and their exact source paths under `src/content/`. Resource files hold their detailed data; the index points to them without hiding a code/data/binary mapping. Existing `SceneSerializer` v1 scene JSON and TileMap JSON should remain importable; the index is a discovery layer, not a second scene format. The project CLI and future editor/media/AI tools must create/update resources through the same project service, update the index and generated runtime registrations, and report duplicate IDs or broken references. A developer should eventually create a scene or object in a visual tool without opening `MyGame.ts` to add imports or searching the repository for a registration site. Editor implementation is deferred, but the project service and formats must support that workflow.

The official starter should generate working examples in each relevant folder, a README explaining ownership and naming, a `check:project` script, and a web build that emits `dist/index.html` with bundled JavaScript and processed media. **First-party games and the generated starter must run that check in CI.** The checker must reject misplaced managed resources, duplicate IDs, missing indexed files, invalid cross-references, and stale generated registrations with actionable diagnostics. It may allow optional categories to be empty and namespaced folders inside their canonical type root. A separate, previewable migration command handles Circus's current `src/main.js` and `assets/` locations; the final checker has no migration exception. Circus migration ends with all authored resources under `src/content/` and a strict check. Third-party projects that only import the runtime are not subject to the checker. No runtime filesystem checks or new runtime dependency are proposed.

AI developer review rules complement the structural check: keep `main.ts` free of gameplay logic; keep scenes responsible for composition and lifecycle; put movement, scoring, spawning, and presentation in named objects/systems/UI classes; use the project index and resource files for asset IDs and frame geometry; give each class one reason to change. Structural validation can prove paths and references exist, while code review and tests must check these responsibilities.

## Proposed engine and example contracts

1. **Movement pilot:** Convert one ordinary Circus movement/contact path to `KinematicBody` + `CollisionSystem` while preserving current jump arc, floor behavior, scoring, and fixed-step results. Record code size, new adapters, and failure cases. If the conversion is simpler and reusable, specify a small OOP `CharacterController2D`-style helper with explicit units (logical px, seconds, px/s, px/s²), floor state, jump impulse, collision mask, and reset/respawn behavior. Do not imply such an API already exists.
2. **Animation pilot:** Register the remaining obstacle frames and drive them with `AnimationPlayer`, including pause and large-`dt` behavior. Keep per-object phase where needed. Propose sprite-by-ID drawing only if at least two real callers still repeat source rectangle and scale math after this conversion.
3. **Circus organization:** Refactor without changing the game rules: bootstrap, game services, scenes, objects, systems, animation definitions, UI, audio and sprite resources, and tests follow their canonical roots. Scene-specific behavior may use namespaced files under the relevant root. Existing saves, input actions, stage flow, asset loading, and visual output must continue to work.
4. **Showcase improvements:** Use manifest progress during startup; add a small, game-appropriate engine particle effect or camera shake as a separate demonstrable feature. Keep unrelated tilemap, isometric, WebGL2, and ragdoll demonstrations in their own examples.
5. **Build and quality:** Produce the Circus browser bundle from the same engine build automatically and check byte/hash parity. Add browser tests for title, all five stage entry/transition paths, movement/jump, score, focus/name entry, restart, and asset failures. Record screenshots or video only when the browser run actually succeeds.
6. **Performance:** Establish a reproducible Stage 4/5 workload and warm-up in agreed desktop and mobile browsers. Measure p50/p95 frame time, update versus draw time, memory, startup/load time, and backing-store size for DPR 4 versus 2 before changing renderer or loading policy. Use `SystemPerformance` where useful; avoid an “efficient” label without measurements.

## Acceptance criteria for implementation work

- [ ] AC-1: A freshly generated OOP project places each resource type's code, data, and binary files together under `src/content/<type>/`, with no `public/assets/` or separate `content/` authoring root; its build emits a runnable `dist/index.html` with bundled JavaScript and working media URLs (verification: generated-project install/typecheck/build/browser smoke from `dist/`, including a relative base path).
- [ ] AC-2: The first project CLI creates/updates indexed resources and generated registrations through one validated operation path; each resource is discoverable by ID and type without searching arbitrary directories. Future editor tools must reuse the same operation contract (verification now: CLI round-trip fixtures; editor round-trip is deferred to MAV-029/035).
- [ ] AC-3: The project checker rejects misplaced resources, duplicate IDs, missing indexed files, broken references, and stale registrations; it accepts optional empty categories and namespaced folders only under the correct type root (verification: CLI fixture tests).
- [ ] AC-4: Existing consumers with custom layouts continue to import `maverick`, and existing `SceneSerializer` v1/TileMap JSON remains importable without a new runtime restriction (verification: packed consumer, editor round-trip, and compatibility tests).
- [ ] AC-5: Circus is reorganized under `src/content/` without changing its five-stage play, saved scores, controls, audio behavior, asset availability, or frame output; `examples/circus/package.json` provides local `dev`, `build`, and `preview` commands, and `npm run build` from that directory emits a self-contained `dist/index.html` and game canvas that run independently of source paths (verification: tests plus complete browser playthrough and visual comparison from the built output).
- [ ] AC-6: A movement pilot compares existing manual integration with engine kinematics using the same deterministic input and collision cases; no new controller API is declared working until that evidence is reviewed.
- [ ] AC-7: An animation pilot removes duplicate obstacle frame clocks where `AnimationPlayer` fits, with frame/loop/pause tests.
- [ ] AC-8: Circus's checked-in browser bundle is generated or checked automatically from the current engine build (verification: deliberate stale-bundle failure in CI).
- [ ] AC-9: Loading progress is visible and correct for success/failure; performance results report environment and frame-time distributions, not an unsupported FPS claim.

## Architecture choices and compatibility

- **Recommended:** Template, indexed project service, authoring tools, and required project checker enforce canonical type roots for managed games. This fits ADR-0002's OOP API and keeps runtime-only consumers compatible.
- **Alternative, docs only:** Lower maintenance, but cannot stop large AI-generated projects from collapsing into one scene file.
- **Alternative, runtime folder enforcement:** Not meaningful in a browser module runtime and would couple game execution to authoring layout. Reject for this proposal.
- **Settled for managed projects:** ADR-0009 fixes the v1 index shape and IDs, shared operation/recovery contract, strict checker, opt-in migration, and build output. The checker CLI package location is an implementation choice for MAV-028. Whether a controller helper belongs in core or an optional module remains open until the movement pilot. Mandating the layout for runtime-only third-party consumers would change compatibility and needs separate approval.

## Work order for AI developers

1. Finish [MAV-026](engineering/tasks/MAV-026.md) browser/bundle baseline and continue [MAV-034](engineering/tasks/MAV-034.md) performance baseline when a browser runner is available. [MAV-027](engineering/tasks/MAV-027.md) and ADR-0009 have owner decisions.
2. Implement [MAV-028](engineering/tasks/MAV-028.md): project service, index, starter, checker, migration command, and web build. The generated starter must build and run from `dist/` without editor tooling.
3. Migrate Circus under [MAV-030](engineering/tasks/MAV-030.md) after the behavior baseline and MAV-028. Running the documented build from the Circus directory must produce a playable browser distribution. Performance measurement is independent of this structural migration.
4. Run [MAV-031](engineering/tasks/MAV-031.md) movement and [MAV-032](engineering/tasks/MAV-032.md) animation pilots, then [MAV-033](engineering/tasks/MAV-033.md) loading/showcase work. Add only APIs justified by evidence, and update `docs/FEATURES.md` only for verified delivered behavior.
5. Defer [MAV-029](engineering/tasks/MAV-029.md) scene/object editor integration and [MAV-035](engineering/tasks/MAV-035.md) media authoring. Their later editors must use the same project paths and operations; Circus does not wait for them.

## Verification plan and risks

Documentation review: compare every “exists” claim with source/exports and every “Circus uses” claim with the example; validate relative links and the folder tree. No runtime code changes are made by this specification. Future implementation requires `npm run typecheck`, `npm test`, `npm run build`, generated-project checks, a packed consumer, and browser gameplay smoke. Risks are overfitting core APIs to one arcade game, imposing a layout on unrelated consumers, and mistaking game-specific rules for missing physics. Preserve the owner's existing uncommitted work throughout.
