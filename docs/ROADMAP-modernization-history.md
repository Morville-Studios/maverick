> Historical planning record. This document is superseded by the [current product roadmap](ROADMAP.md) and is not a current work queue or feature status.

# Maverick Game Engine modernization roadmap

Status: **proposal**, prepared from the `0.3.12` source audit on 2026-11-27 and updated for `0.5.0` planning on 2026-11-28. This is an ordered backlog, not a claim that capabilities exist or a commitment to dates. Each milestone should finish with a playable browser sample and a package consumer check.

## 3D engine and authoring track

**Owner direction for the next implementation** — Extend the existing `SceneManager` for layered scenes. Use Three.js for 2D, isometric and 3D rendering on one visible canvas per game view. Follow [MAV-111](engineering/tasks/MAV-111.md) for baseline, migration and release gates.

The proposed [shared 2D and 3D contract](SPEC-PHYSICS-LAYERS.md) covers collision assets, physics profiles and layered UI. [MAV-111](engineering/tasks/MAV-111.md) tracks its dependencies on the production milestones.

**Next shared renderer handoff after current work** — [Avatarium, Cinemo and game production milestones](SPEC-3D-PRODUCTION.md) and [MAV-110](engineering/tasks/MAV-110.md). The proposed sequence separates editor cutover from later cinematic and simulation certification. Existing 3D-4 and 3D-5 acceptance tests remain in force.

3D is part of Maverick's product scope alongside 2D and isometric games. The optional private package provides an experimental renderer, character controller and flat-ground NPC navigation used by the office demo. Remaining work includes a managed 3D project and scene format, model import, scene hierarchy and transform gizmos, camera and lighting tools, collider and navigation authoring, animation state editing, visual and TypeScript behavior, integrated Play/debug and web export. Extend collision and navigation for slopes and multiple levels, broaden asset support, and measure crowd performance. Complete a fresh-project author-to-export 3D game with a controllable actor and navigating NPCs before marking the 3D creator workflow complete. Preserve existing 2D and isometric projects.

[3D-0](benchmarks/3d-0.md) and [3D-1](engineering/tasks/MAV-103.md) are verified locally. [ADR-0027](adr/0027-optional-render3d.md) selects Three.js for the [private renderer](../packages/render3d/README.md). [3D-2 animated GLBs](engineering/tasks/MAV-104.md) passed in the standalone preview and Game HUD. [3D-3](engineering/tasks/MAV-105.md) supports live Avatarium comparison. [3D-3B](engineering/tasks/MAV-106.md) measured studio material parity on two characters. Live editor performance and remaining preview modes need separate work before retiring the original. Cinemo timeline integration remains proposed.

The optional web 3D renderer complements the 2D and isometric roadmap. [SPEC-3D](SPEC-3D.md) defines the proposed boundaries, alternatives and acceptance tests. [MAV-101](engineering/tasks/MAV-101.md) tracks planning. No public release is assigned.

1. Baseline 2D, compare renderer candidates and record the approved architecture.
2. Prove a standalone viewport and game integration with the same animated Avatarium asset.
3. Validate Avatarium editing and Cinemo frame-accurate playback independently.
4. Measure shared dynamics, cinematic replay and crowd scaling before retiring any reference implementation.

## 0.5.0 Release Plan (Proposed)

Target: turn Maverick `0.4.0` from a solid core runtime into a complete 2D/2.5D web-game toolkit with physics movement, mobile touch, standard map imports, richer UI, lifecycle polish, and live browser E2E verification.

| Task ID | Work package | Scope & deliverables | Dependencies |
| --- | --- | --- | --- |
| [MAV-005](engineering/tasks/MAV-005.md) | 2D Kinematics & Collision Resolution | Velocity, gravity, friction, bounce, and `moveAndSlide` solid AABB wall-sliding on `CollisionSystem` / `GameElement` | `0.4.0` baseline |
| [MAV-006](engineering/tasks/MAV-006.md) | Touch & Multi-Touch Input | `touchstart`/`touchmove`/`touchend` mapped to logical canvas coordinates, virtual D-pad/joystick helper, and action bindings in `InputManager` | `0.4.0` baseline |
| [MAV-007](engineering/tasks/MAV-007.md) | Tiled (`.tmj`) & LDtk Importer | Parse Tiled JSON (`.tmj`) and LDtk levels into `TileMap` layers, tile palettes, and collision sets | `0.4.0` baseline |
| [MAV-008](engineering/tasks/MAV-008.md) | Expanded Canvas UI & Accessibility | Add `UISlider`, `UICheckbox`, `UITextInput`, `UIScrollView`, nine-slice skinning, and ARIA focus hints | `0.4.0` baseline |
| [MAV-009](engineering/tasks/MAV-009.md) | Asset Unloading, Auto-Resume & Timelines | `SpriteManager.unload()`, `SoundMixer.unload()`, configurable `visibilitychange` auto-resume, and multi-property `AnimationTimeline` | `0.4.0` baseline |
| [MAV-010](engineering/tasks/MAV-010.md) | Browser E2E & 0.5.0 Tutorial Demos | Playwright browser E2E tests in CI + beginner-friendly live `<canvas>` tutorials in `docs/tutorial/` for all 0.5.0 features | MAV-005..MAV-009 |

### Deferred to 0.6.0+ (Post-0.5.0)
- **Visual Scene & TileMap Editor (P2.3):** Browser-based level/scene inspector, tilemap painter, and live play mode (targeted for `0.7.0`).
- **Localization (i18n) & Multiplayer:** Multiplayer/networking is parked; singleplayer server-free browser games are the priority.

## 0.6.0 Release Plan (Proposed — [ADR-0007](adr/0007-webgl2-renderer-and-singleplayer-060.md))

Target: unlock high-throughput WebGL2 rendering, 2D lighting, RPG dialog/localization, instant project scaffolding, and automated browser E2E verification for singleplayer browser games.

| Task ID | Work package | Scope & deliverables | Dependencies |
| --- | --- | --- | --- |
| [MAV-011](engineering/tasks/MAV-011.md) | Opt-In WebGL2 Sprite Batching & Viewport Primitives | `ViewPortConfig.renderer: 'canvas2d' \| 'webgl2'`, batched WebGL2 quad renderer with Canvas 2D fallback, and `drawRect`/`drawCircle`/`drawLine`/`setBlendMode` primitives | `0.5.0` baseline, ADR-0007 |
| [MAV-012](engineering/tasks/MAV-012.md) | 2D Lighting & Blend Modes | `Lighting2D` ambient darkness + point/cone lights working across both Canvas 2D and WebGL2 | MAV-011 |
| [MAV-013](engineering/tasks/MAV-013.md) | Localization (i18n) & Typewriter Dialog | `LocalizationManager` (JSON locale tables + variable interpolation) and `UIDialogBox` / `DialogRunner` (typewriter + branching choices) | `0.5.0` baseline |
| [MAV-014](engineering/tasks/MAV-014.md) | `create-maverick` Starter + Playwright E2E CI | Zero-friction Vite + TS starter template and automated headless Chromium E2E checks in `.github/workflows/ci.yml` | MAV-011..MAV-013 |

## 0.7.0 Release Plan (Proposed — [ADR-0008](adr/0008-visual-editor-and-070-platform.md))

Target: deliver Maverick's standalone Visual Scene & TileMap Editor (`P2.3`), advanced platformer colliders, WebGL2 post-processing, and automated Playwright E2E CI.

| Task ID | Work package | Scope & deliverables | Dependencies |
| --- | --- | --- | --- |
| [MAV-015](engineering/tasks/MAV-015.md) | Visual Scene & TileMap Editor (`tools/editor/`) | Standalone browser-based hierarchy, element inspector, tilemap painter, live Play/Stop preview, undo/redo, and `SceneSerializer` JSON import/export | `0.6.0` baseline, ADR-0008 |
| [MAV-016](engineering/tasks/MAV-016.md) | One-Way Platforms, Slopes & Circle Colliders | Top-only `oneWay` platforms, slope/ramp separation in `KinematicBody` / `moveAndSlide`, and `CircleCollider` support | `0.6.0` baseline |
| [MAV-017](engineering/tasks/MAV-017.md) | WebGL2 Post-Processing Effects | Offscreen framebuffer pass on `WebGL2Renderer` supporting vignette, bloom/glow, and screen-space color tint | MAV-011 (`0.6.0`) |
| [MAV-018](engineering/tasks/MAV-018.md) | Playwright E2E CI & `0.7.0` Tutorial | Headless Chromium Playwright E2E suite in `.github/workflows/ci.yml` + `0.7.0` tutorial & editor documentation | MAV-015..MAV-017 |

## Product target

### Circus-driven workflow proposal

The first complete Circus example exposed project-organization, game-facing movement/animation, browser verification, and build-pipeline questions. [SPEC-CIRCUS-ENGINE-WORKFLOW](SPEC-CIRCUS-ENGINE-WORKFLOW.md) records current evidence and proposed acceptance criteria. [ADR-0009](adr/0009-managed-project-format.md) accepts the managed project layout and authoring contract; the folder checker and Circus distribution remain implementation work, and any new controller API remains a proposal pending the movement pilot.

Build a **browser engine for 2D, 2.5D and 3D games with first-class visual behavior and TypeScript authoring** that supports the complete path from a new project to a published web game: compose scenes, import assets, write behaviors, play and debug, test, and export. The owner confirmed on 2026-12-10 that developers with minimal coding knowledge and developers seeking detailed custom control must both be served in one Maverick project. The current SDK is a useful seed for that goal, but Unity and Godot also provide integrated world building, animation, physics, audio, tooling, profiling, and publishing workflows. The target should be measured against those 2D workflows rather than a raw count of APIs. References: [Godot 2D overview](https://docs.godotengine.org/en/stable/tutorials/2d/index.html), [Unity 2D workflow](https://docs.unity3d.com/6000.1/Documentation/Manual/2d-game-creation-wokflow.html).

## Prioritized work

| Order | Work package | Why it comes now | Acceptance gate |
| --- | --- | --- | --- |
| P0.1 | Establish reproducible baseline | Package, declaration, and Storybook behavior are unverified | Clean `npm ci`, typecheck, build, and packed package import in a small browser consumer; document supported browser and Node versions; CI runs the same checks |
| P0.2 | Add a focused test harness and local sample | Current test command always fails and the story relies on remote assets | Unit tests for loop math, element registry, collisions, asset states; browser smoke test for mount, input, drawing, audio failure; one local asset sample runs offline from remote hosts |
| P0.3 | Fix lifecycle and API correctness | Timer, listener, duplicate element, collision, audio, and React prop issues can corrupt larger games | Repeated mount/unmount and `start/terminate` leave no timers or listeners; replacement game prop works; duplicate names and missing assets have defined errors; overlap tests include edge crossing |
| P1.1 | Define engine core boundary | React currently owns image loading and canvas references | Document and implement a framework independent runtime and thin React adapter; decide compatibility and migration policy in an ADR |
| P1.2 | Deterministic scheduler and input | Variable timing and CSS coordinates make gameplay inconsistent; [MDN recommends animation frames for canvas updates](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) | `requestAnimationFrame` render loop, fixed simulation tick with bounded catch up, pause/resume policy, interpolation decision, clock injection for tests; unified pointer/keyboard/touch/gamepad actions mapped to logical canvas coordinates |
| P1.3 | Asset pipeline and 2D renderer | Sprite metadata is never drawn and loading is implicit | Explicit preload/ready/error/unload states; atlas crop and animation frames; layering, camera, transforms, DPR and resize policies; measured draw performance on representative scenes |
| P1.4 | Scene and behavior model | A flat name registry cannot support reusable levels | Scene serialization schema, entity identifiers, hierarchy or composition choice, lifecycle ordering, prefab reuse, scene switching, clear add/remove semantics, versioned migrations |
| P2.1 | Collision and movement | Current box query is incomplete and there is no physics | Correct AABB overlap, collision layers/masks and enter/stay/exit events, spatial indexing; choose a 2D physics integration only after scope and benchmarks are defined |
| P2.2 | Audio, UI, and platform services | Games need coherent browser policies | Sound/music buses, volume, mute, unlock and failure behavior; retained game UI or DOM overlay policy, save data, focus/visibility, accessibility and localization extension points |
| P2.3 | Authoring tools | Engine parity depends on workflow, not just runtime | Browser based scene editor with hierarchy, inspector, asset browser, tilemap painting, animation timeline, play mode, undo/redo, and versioned project format; round trip a sample project without hand editing scene JSON |
| P3 | Advanced 2D and ecosystem | Add after core workflows are reliable | Particles, lights, navigation, tilemap variants, profiler/debugger, plugin API, templates, documentation site, versioned releases and migration guides |

## Suggested delivery slices

1. **Reliability release:** P0.1 to P0.3. Publish an honest package and a stable minimal sample. Keep API changes small and document incompatibilities.
2. **Runtime foundation:** P1.1 to P1.4. Deliver a playable platformer or top down sample using scenes, local assets, animation, input, and a camera. This is the first engine foundation milestone.
3. **Game systems:** P2.1 and P2.2. Deliver a small complete game with collision, audio, menus, save state, and input accessibility.
4. **Authoring:** P2.3. Deliver editor round trip on the same sample. Do not claim editor parity until a creator can build and export without editing engine internals.
5. **Expansion:** P3 based on sample game needs and measured performance.

## Architecture decisions needed before P1 implementation

Record each accepted decision as an ADR in `docs/adr/`, then align the public API and tests:

- Runtime composition: **Settled by [ADR-0002](adr/0002-scene-and-entity-model.md)** — keep OOP `Game`/`GameElement` subclasses while adding `Scene`, `SceneManager`, `PrefabRegistry`, and versioned `SceneSerializer` JSON schema.
- React relationship: **Settled by [ADR-0001](adr/0001-remove-react-and-storybook.md)** — remove React and Storybook completely; replace `GameComponent` with a pure TypeScript + Canvas OOP mounting API (`game.mount(...)`).
- Rendering direction selected by owner — [Three.js unified viewport and 2D parity gates](SPEC-PHYSICS-LAYERS.md#layered-viewport-contract).
- Physics: simple collision and character motion in core, with a separate physics module, or full built in simulation?
- Authoring: code first CLI plus schema, browser editor, or both? Define the source of truth for scene files.
- Compatibility: preserve `game-reactor/dist` for a transition period, define root exports, semver, deprecations, and migration guide.

## Quality and parity gates

- **Correctness:** deterministic loop tests, lifecycle leak tests, collision cases, asset load failures, browser input scaling, and package import checks.
- **Developer experience:** typed public API, minimal starter, local assets, API docs generated from exports, migration notes, and errors that identify the failing resource.
- **Runtime performance:** benchmark at least one tilemap scene and one entity heavy scene on agreed desktop and mobile browser classes. Track frame time, memory, load time, and bundle size against explicit budgets established from those samples.
- **Creator workflow:** a person can create, play, debug, and export a small 2D game using documented steps. Measure time to first playable game and round trip editor success.
- **Release discipline:** CI green, changelog, package smoke test, sample game and docs updated, no "working" feature entry without evidence.

## Immediate next work item

Execute P0.1 first: install dependencies from the lockfile, run typecheck and build, pack the package, and import it into a tiny consumer. Record exact failures and fix the packaging contract before changing the engine architecture.
