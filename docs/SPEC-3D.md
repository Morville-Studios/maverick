# SPEC-3D — Shared rendering for Maverick, Avatarium and Cinemo

**Owner direction for the next implementation** — Extend the existing `SceneManager` for layered scenes. Use Three.js for 2D, isometric and 3D rendering on one visible canvas per game view. The [unified rendering contract](SPEC-PHYSICS-LAYERS.md#layered-viewport-contract) replaces earlier separate HUD guidance for the target architecture. Preserve existing projects during migration.

**Product scope update:** Maverick supports 3D alongside 2D and isometric 2.5D. The optional renderer, animated actors, character controller and flat-ground navigation exist experimentally, including the office demo. The full 3D project, scene authoring, behavior, Play/debug and export workflow remains planned; see [IDE specification](SPEC-MAVERICK-IDE.md) and [roadmap](ROADMAP.md). The historical baseline and proposed stage descriptions below describe their original context.

**Status — [3D-3 verified locally](engineering/tasks/MAV-105.md).** [ADR-0027](adr/0027-optional-render3d.md) covers the [experimental viewport](../packages/render3d/README.md). Later stages remain proposals. See the [roadmap](ROADMAP.md) and [MAV-101](engineering/tasks/MAV-101.md).

## Problem and observable outcome

A character should walk in a Maverick game, appear in Avatarium's preview and perform in a Cinemo scene using one rendering implementation. An existing 2D developer should be able to upgrade without changing a line, downloading a 3D backend or migrating a project.

The first demonstration uses one redistributable, clothed Avatarium GLB, a lit floor and a camera. Run it in a standalone viewer with no Game instance, then drive the same scene from Maverick. Freeze the walk at the same time in both and compare. This deliberately precedes wardrobe packaging, physics, a 3D IDE and full cinematic production.

## Current behavior and constraints

Source baseline `426af36`, package 0.8.0. [Game.step](../src/Game.ts) owns fixed updates and drawing. [GameViewport](../src/GameViewport.ts) draws sprites using Canvas 2D or [WebGL2 quads](../src/WebGL2Renderer.ts). [Public exports](../src/index.ts) and [package configuration](../package.json) provide no shared 3D character renderer. Existing isometric projection remains a 2D feature.

Preserve [scene serialization](adr/0002-scene-and-entity-model.md), [2D renderer selection](adr/0007-webgl2-renderer-and-singleplayer-060.md) and [managed projects](adr/0009-managed-project-format.md). Keep the 2D roadmap active. Exclude native ports, proprietary game formats, engine parity promises and changes to existing save files from this proposal.

## Proposed boundaries

| Component | Owns | Must remain independent of |
| --- | --- | --- |
| Optional 3D core | Typed transforms, hierarchy, camera projection, pose sampling, scene snapshots and bounds | DOM, GPU objects, application UI and scheduling |
| Asset adapter | Validated glTF 2.0 GLB data, rig and clip mapping, immutable shared resources, per-instance state | Editor recipes, server paths and gameplay |
| Browser renderer | Dedicated surface, GPU resources, lights, PBR materials, shadows, debug passes and counters | Story, game rules, audio and authoring controls |
| Host adapters | Input, update clock, scene changes, resource ownership and output destination | Backend-specific scene objects in saved data |

Prefer an independently installed package under a proposed `packages/render3d/` directory. Keep the existing root dependency graph and declarations free of its imports. A thin optional game adapter consumes both packages. Avatarium and Cinemo consume the renderer directly. No application imports another application's source tree. Do not fork rendering or shader code per product.

### Lifecycle and time

Proposed operation names below are design vocabulary, not exported methods.

1. **Create** a renderer on a caller-provided, unused canvas. Report supported features and limits. An unavailable backend returns a structured capability error. Select the context before mounting. Draw the HUD and world through the same Three.js renderer. Preserve an already-bound Canvas 2D host in compatibility mode until it can migrate safely.
2. **Load** a local GLB asynchronously with cancellation. Validate sizes, dependencies, required extensions and joint indices before committing. Reject unsupported assets with asset ID, failing feature and reason. Cancellation or failure leaves the previous scene active. Release partial resources and ignore stale completions after scene changes.
3. **Instantiate** shared geometry, images and clips with independent transforms, skin palettes, material overrides and morph weights. Use right-handed metres, +Y up, character forward +Z, camera local forward −Z, seconds and quaternion rotations. Convert source conventions once at import. Reject cyclic parent links. Define perspective vertical field of view in radians and orthographic height in metres.
4. **Sample** animation at explicit clip time. Default to in-place locomotion. Extract root displacement only when the host requests it and apply it exactly once. A game uses fixed updates for simulation and one draw per presentation. A viewer supplies its own clock. No implicit animation loop, wall clock, input listeners or audio playback inside the core.
5. **Render** a snapshot with an explicit camera, target size in pixels and quality settings. Resize from CSS pixels and device pixel ratio once, suspend on zero area and resume without changing simulated time. Expose per-pass draws, triangles, resource counts and timing availability. Surface context loss, pause submissions, rebuild from retained sources or report recovery failure.
6. **Dispose** instances, then release shared resources after the last handle. Scene replacement cancels pending work. Repeated disposal is safe. Remove renderer-owned listeners and GPU objects. Leave host canvases and other renderer sessions intact.

### Asset interchange and ownership

Start with ordinary GLBs including skinning, PBR textures and named clips. Later consume the proposed Avatarium manifest with pinned schema, asset hashes, rig ID, stable joint and clip IDs, morph bindings, wardrobe compatibility, coverage masks and LOD variants. Keep an uncompressed reference. Fail explicitly on incompatible versions. Treat the cast package, Maverick game saves and Cinemo shot documents as separate data. A future 3D scene schema needs its own version and migration decision.

**Avatarium** owns body fitting, identity, wardrobe selection, rigging and export. Feed an evaluated asset into a renderer adapter. Compare identical pose, camera, light, exposure, color space and resolution against the existing viewer. Keep a selectable reference renderer during migration. For slider edits update changed buffers and bounds or atomically replace the instance on topology changes. Test facial morphs, transparency, outfit swaps and extreme proportions. Retire the reference path only after visual review, performance comparison and rollback testing. Keep engine-neutral GLB export.

**Maverick games** own gameplay, navigation, triggers, input, LOD policy and simulation budgets. Avatarium builds tiers. The game chooses them using screen coverage and hysteresis. Share mesh and texture data, retain individual poses, and benchmark batching before adding complexity. Live physics advances on fixed ticks outside drawing. Clothing, hair, ragdolls and collision require explicit solver decisions and test fixtures.

**Cinemo** owns scripts, casting, voices, shot timelines, camera moves, editing and encoding. Resolve pinned actor assets, then layer body action, gaze, expressions and timed speech shapes. Evaluate poses and camera at frame index × frame-rate denominator / numerator. Render to an explicit target and await frame completion before reuse. Preview can skip presentation frames. Offline delivery must produce each requested frame once in order. Seek by resampling tracks and restoring baked dynamics or replaying fixed steps from a checkpoint. A camera cut keeps actor time continuous. For game playback pass a versioned sequence to Maverick, which owns skip behavior, event handling and control restoration.

## Architecture alternatives and decision gate

See [3D-0 measurements and matched frames](benchmarks/3d-0.md). The owner selected Three.js for 3D-1.

Keeping separate viewers costs little initially but leaves compatibility untested. Extending GameViewport in place risks changing canvas ownership and shipping 3D code to 2D consumers. A separate package adds versioning and asset lifecycle work while isolating these risks.

Compare a small WebGL2 implementation with adapters over Three.js and Babylon.js on the same fixture. Evaluate WebGPU as an optional later backend. Record compressed download cost, startup, shader warmup, animation accuracy, PBR and alpha behavior, context recovery, browser coverage, licensing, disposal and maintenance. Prefer the simplest candidate meeting the measured needs. Avoid leaking backend types into host contracts. Before production implementation, obtain owner approval and record the chosen boundary, backend, dependency policy, supported browser matrix and migration in an accepted ADR.

## Implementation order and acceptance criteria

Each row is a proposed work item. IDs are local to this spec. Create ledger entries as stages are authorized. Each stage inherits the 2D checks below.

| ID and dependency | Owner and proposed paths | Exit test |
| --- | --- | --- |
| 3D-0 · first | QA and architect, fixtures and benchmarks | Capture 2D baselines, a licensed GLB, expected joints, clips and reference frames. Compare candidates and record a decision before adoption. |
| 3D-1 · 0 | Rendering, optional package core and browser adapter | Verify parent transforms, depth, perspective and orthographic projections, resize, light, shadow and recovery. Render standalone and alongside a functioning 2D HUD with one host clock. |
| 3D-2 · 1 | Assets and animation, optional package loaders and tests | Load the same textured actor in both hosts. Compare rest and mid-walk joint positions within 1 mm of fixture values and review matched frames. Two instances sample independent times. Missing textures, malformed skin data and cancelled loads leave the active actor intact. |
| 3D-3 · 2 | Avatarium adapter in its repository | Compare two bodies, a blink, speech, walk and strike. Swap tops mid-walk, restore covered skin and repeat edits without resource growth. Reimport the exported GLB in a clean consumer. |
| [3D-3B](engineering/tasks/MAV-106.md) | Shared studio profile | Compare portrait and body color on two clothed identities, verify animated exports and measure live and standalone costs. |
| 3D-4 · 2 | Cinemo adapter and sequence fixtures | Stage a two-person exchange with a moving camera and mid-line cut. At 24 fps export 240 frames for ten seconds. Compare frame 120 after a seek and sequential playback. Verify mouth cues within one frame and pinned cast continuity. |
| 3D-5 · 3 and 4 | Simulation and profiling, optional modules and benchmark hosts | Compare baked and live motion, test clothing under strikes and falls, switch LOD without changing clip phase and replay a cutscene in game. Publish crowd measurements and limitations. |

Stages 3 and 4 can proceed independently on the frozen stage 2 contract. Serialize changes to shared contracts. A minimal Cinemo test host can exercise offline sampling before the production application exists.

## Verification and rollback

- Run `npm run typecheck`, `npm test`, `npm run build` and `npm run check:circus-bundle`. Preserve Circus and Kung Fu play, lifecycle, input, camera transforms, isometric picking and draw order, collision, audio, managed projects and IDE preview. Open a prior project without conversion. Check custom Canvas 2D drawing, real WebGL2 sprite rendering, UI overlays and forced fallback in browsers. The [fallback test](../test/webgl2-and-viewport.test.ts) alone cannot establish GPU behavior.
- Inspect `npm pack --dry-run`. Install local tarballs in clean consumers. Exercise ESM, CommonJS and declarations for both existing imports, `@morvillestudios/maverick` and `@morvillestudios/maverick/dist`, without the optional package. Compare dependency graphs and delivered bytes against baseline. Verify the standalone renderer works without Game or IDE imports.
- Run 50 mount, load, cancel, swap and dispose cycles. Confirm stable resource counters after warmup, no orphan listeners or duplicate updates, and no exceptions after disposal. Simulate context loss during loading. Test an unavailable 3D backend with 2D still playable.
- Run Avatarium and game benchmarks with identical scene, GPU, browser, viewport, DPR and quality settings. Measure walking and paired fighting at 1, 12, 50, 100 and 200 actors, repeated and mixed identities, with solver settings labeled. Warm up 10 seconds, sample 30 seconds and report p50/p95 frame time, CPU animation, GPU time where available, draws, triangles and memory estimates. A 60 FPS target allows about 16.7 ms per frame. Report the largest sustainable count per device.
- On regression, disable the optional integration, retain existing 2D entry points and restore the previous viewer. Keep source assets unchanged. Update feature inventory, public tutorials and migration guidance only as verified functionality ships.
