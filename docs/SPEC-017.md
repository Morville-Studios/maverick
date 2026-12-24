# SPEC-017 · Runtime completion, performance and reliability

**0.17.0 · Approved against [0.16.0](SPEC-016.md).** The owner reassigned the prior feature proposal here. [MAV-149](engineering/tasks/MAV-149.md) tracks planning and evidence. [Local verification](engineering/EXPANDED-017.md) passed AC1–AC19. [Physical device and operator checks](EXTERNAL-TESTING.md) are separate. [Original test evidence](engineering/RUNTIME-017.md#disposition) covers the earlier scope. [Roadmap](ROADMAP.md)

## Outcome

Every existing capability gets a repeatable check. Every known issue gets an owner, reproduction and disposition. An AI agent builds a substantial 3D browser game through documented public Maverick interfaces without IDE-only steps, engine source imports or parallel game-side versions of engine systems. Humans can review the game through its structured files and optional independent IDE. Keep game content and rules in the game.

## Starting point and priorities

Start with [existing features](FEATURES.md), [usage](USAGE.md), [0.15 APIs](MAVERICK-015.md), [ownership](adr/0043-product-ownership.md) and [measurements](benchmarks/production-015.md). They establish a baseline. Test the installed version before classifying any gap.

| Order | Work | Required evidence |
|---|---|---|
| 1 | General-purpose 3D physics and navigation | Exercise existing body, contact, character, terrain, navigation and room APIs. Reproduce gaps on engine fixtures. Evaluate Rapier, Jolt, Cannon-es and Recast Navigation for their applicable roles before writing new algorithms. |
| 2 | Reusable runtime and AI authoring APIs | Map scene and asset definitions, animation states, interactions and reusable behaviors to public imports. For each approved gap supply typed APIs, discoverable examples, validation diagnostics and automated tests. Keep a single owner for motion on each channel. |
| 3 | Production assets and materials | Evaluate compressed geometry, GPU textures, reusable material definitions, streaming, dependency resolution, cancellation, cache ownership and fallback. Compare established open-source solutions with existing loaders, residency tracking and variant selection. |
| 4 | Shader and material capabilities | Define programmable runtime material interfaces with documented inputs, typed parameters, resource lifetimes, validation, fallback and working examples. Defer visual node editing and human authoring expansion to the IDE roadmap. |
| 5 | Competitive feature inventory | Compare individually agreed functions against PlayCanvas, Babylon.js, Unity, Godot and Unreal. Cite relevant versions and primary references. Avoid blanket parity claims or expanding the milestone to every competitor feature. |

### Decision rules

- For physics use matched units, timestep, initial conditions and tolerances fixed before trials. Compare free fall, impulse response and bounce with analytical results where applicable and compare standard collisions, stacking, resting and constraints with a trusted independent solver. Record numerical error, repeatability and known limits. For navigation test reachable and unreachable routes, clearance, slopes, level changes and replanning with known valid paths.
- Compare licenses including bindings and transitive assets, maintenance, web and worker support, WASM delivery, package cost, determinism, interoperability and migration risk. Include keeping the current solution. A candidate library is an evaluation subject. Adoption, new dependencies and replacement of working code require demonstrated need and owner approval. Preserve public contracts.
- Use one feature row per agreed capability. Record scenario, owner, current public API, example, competitor evidence, status, gap, acceptance test and disposition. Status must be **implemented**, **partially implemented**, **missing** or **deferred**. Deferrals require an explicit reason and owner agreement. Track bugs, performance, hardware and adoption independently.

## Earlier proposal carried forward

All previous recommendations remain associated with 0.17.0. Their classification determines the evidence required. An investigation does not authorize a backend switch or a changed default.

| Track | Carryover and decision |
|---|---|
| Avatarium and Cinemo feedback | Both 0.15 reviews are incorporated below. Reconcile later reports before freezing scope. Map each to existing APIs, a reproduced runtime defect, a feature gap or host ownership. Use isolated fixtures. No adoption prerequisite. |
| Rendering performance and stability | Investigate missed 60 FPS targets, CPU/GPU costs and long frame intervals. Separate submission, driver waits and pacing. Compare matched workloads before enabling changes. |
| Crowds and shared materials | Measure draw calls, triangles, pose evaluations and upload bytes. Investigate inconsistent shared-material GPU cost and require frame parity before changing defaults. |
| Reflections | Evaluate actor-to-actor and animated object reflections against existing world probes. Check self-exclusion, refreshes, cuts and cost. |
| Compression | Include geometry and texture decoding in priority 3. Distinguish selecting a supplied variant from decoding its payload. |
| Adaptive quality | Investigate behavior when the minimum profile still misses budget. Preserve manual controls, gameplay and explicit final render settings. |
| WebGPU | Evaluate an optional path within the unified Three.js renderer. Preserve WebGL2 compatibility and require approval for any architecture change. |

Physical PICO 4, mobile and additional hardware, accessibility, cross-browser and operator checks, Steam and other platform verification stay in [external testing](EXTERNAL-TESTING.md). Avatarium owns asset production, garment behavior and baking. Cinemo owns direction, editing and film output. Each owns its adoption and product tests.

## Partner requests and measured problems

The following are accepted cases drawn from Avatarium’s docs/MAVERICK-REQUEST.md and Cinemo’s MAVERICK-NEXT-RELEASE.md for 0.15.0. Recheck against the 0.16.0 package using small engine-owned fixtures. Their measurements are leads, not Maverick test results. No partner checkout, asset production, film export or adoption is required.

| ID | Evidence and priority | Acceptance on the packed engine |
|---|---|---|
| A1 | Actor reflections. A moving guest changed zero eye pixels while the world card was visible in the reflection. | Extend Frame3D.reflectionProbe with opt-in contributors. Test off-camera live and loaded actors on both sides, moving poses, Cel and cutouts. Require visible change, reversal and removal, no self-capture or recursion, clean reload and disposal. Preserve world-only output by default. Measure one and ten receivers. |
| A2 | Investigate synthetic draw failures. The following Cel opacity sequence collapsed to one image after both opaque and inspection faults. | Inject one throwing draw and restore it. Compare the next solid frame and opacity 1, 0.25 and 0 with clean output. Prove recovery or document and test the required reset or remount. Keep cancellation, callback faults and real context loss distinct. |
| C1 | First complete camera image. Cinemo observed 5.71–6.58 seconds including host work and readback. | Time compilation, uploads, first presentation and readback separately. Mark unavailable data. Compare cold and warm 640 × 360 two-view scenes with skin, alpha, shadows and a hidden actor entering late. Preserve abort handling, completed panels and frame order. |
| C2 | Repeated skinned actors. Twelve actors measured 23.9 ms isolated and 27.4 ms shared including readback in one comparison. | Repeat 2 → 6 → 12 → 2 actors. Preserve transparency order, independent tints, overrides, attachments, IDs, seven passes, shutter and removal. Return to the original image. Measure without readback separately. Keep sharing opt-in. |
| C3 | Sampling two loaded GLB clips needs named joint masks beyond blending supplied pose data. | Use independent clocks for a base and upper-body accent. Compare forward, reverse and fractional seeks to a known sample. Preserve untouched joints, root, baked channels and attachments. Test missing joints and clip changes. Propose unchanged lower-body matrices and quaternion component error ≤ 1e-6 after sign alignment. |

Keep the successful 0.15 fixes covered, including reverse particles, deterministic pose order, warm camera preparation, material isolation and cancellation. No new garment logic or filmmaking tools.

## Coverage of earlier milestones

These checks protect working behavior and locate gaps. The [feature inventory](FEATURES.md), [historical workstreams](ROADMAP.md#supporting-workstreams) and prior specifications supply the individual rows. A row remains unverified until its test runs.

| Area | Minimum scenarios |
|---|---|
| Game loop, 2D and isometric | Fixed ticks, pause and restart, frame animation, collisions, projected movement and picking, pathfinding, camera, lighting, particles, tweens, audio pooling, fonts and localization. Replay Circus, Kung Fu, Controller Playground and Management. |
| UI, devices and saves | Mouse, keyboard, touch and gamepad binding, disconnect and reconnect, modal focus and accessible names, resizing, fullscreen and settings persistence. Travel across maps, check five save slots, damaged data and interrupted upgrades. |
| Shared rendering and XR | One Three.js WebGL2 surface, legacy drawing, overlapping layers, isolated input, context loss and disposal. Replay Office movement, camera, interaction and realistic/Cel/anime outlines at different sizes. Exercise five simulated XR presets, hand loss, controllers, hover, grab, teleport and exit. Record [physical results](EXTERNAL-TESTING.md) separately. |
| Actors and world | Valid and rejected model swaps, independent poses, bounds for props and shadows, terrain and multiple levels, fixed-step contact events, ragdoll handoff, baked playback and generic secondary motion. Check worker and main-thread agreement where supported. |
| Cinematic runtime | Render multiple cameras from one evaluation. Compare 240 frames with seek and restart at frame 120. Check light, focus, shadows, cuts, effects, reverse particles, dialogue skip restoring input once, alpha and pass output, slow capture consumers, cancellation and recovery. |
| Loading and resources | Slow, unavailable and malformed assets, progress, cancellation, retry, cache sharing, disposal, streaming, LOD and memory under repeated scene changes. Current [GLB validation](../packages/render3d/src/preflight.ts) restricts embedded images to PNG/JPEG. Exercise actual compressed payloads and fallbacks before claiming decoder support. |
| Distribution and maintainability | Audit all 14 baseline exports, validators, examples and generated games for repeated engine logic and dead paths. Keep optional modules out of unrelated bundles. Test CLI creation, diagnostics, save recovery, nested preview and independent export. Preserve legacy imports and assets. |

## Approved additions

The owner approved the following additions alongside AC1–AC9. Test the current public path first. Extend it where it falls short and keep working defaults.

| Pillar | Deliverables and observable checks |
|---|---|
| 1 Physics | Filtered ray, sphere and capsule casts and overlaps. Continuous collision for fast movers against thin barriers. Surface friction, restitution, impact and footstep metadata. Hinges, springs, ropes, joints, doors and linked bodies with measured limits, rest error and repeatable impulses. |
| 2 Character | Climb stairs, reject excessive slopes, ride platforms, slide, crouch and check headroom and grounding. Blend directional movement, synchronize transitions, apply root motion once, emit timed events, layer actions and place feet on terrain. |
| 3 Navigation and NPCs | Navigate meshes with dynamic obstacles, crowd avoidance and replanning. Exercise perception, patrol, pursuit and behavior trees using existing state and blackboard support. Test blind corners, blocked routes and crossing groups. |
| 4 Rendering | Meet the partner, lighting and crowd checks above. Add reusable decals and impact marks, wind, weather and time-of-day controls. Confirm cleanup, deterministic sampling and authored overrides. |
| 5 Cameras, audio and environment | First-person, third-person, shoulder, isometric, strategy and lock-on controllers. Test obstruction, return and target loss. Track moving sound sources and an oriented listener with distance and environmental effects. |
| 6 Assets and worlds | Procedural terrain and bounded world streaming. Test repeated traversal, cancellation, disposal, compressed assets and material fallbacks. |
| 7 Game development | Data-driven components, snapshots, checkpoints and deterministic input replay. Test save compatibility and divergence reporting. Deliver the mission through public APIs. |
| 8 Reliability | Persistent control profiles, remapping, sensitivity and device switching. Exercise subtitles, UI scaling and reduced motion. Attribute time to objects, scripts, textures and render passes. Detect retained resources after repeated teardown. |

Multiplayer replication and synchronization are required in this release. Matchmaking and managed hosting remain separate services. Keep snapshots portable. Visual shader editing belongs to Maverick IDE. Preserve Avatarium and Cinemo ownership. Retain Three.js and WebGL2.

## Expanded 0.17.0 requirements

The owner added all ten gaps from the engine comparison to this release. The scenarios below define local acceptance checks. Passing a small example alone cannot establish Unity or Unreal Engine 5 parity. Record matched evidence for each capability, including differences, unsupported cases and device limits. Keep the original eight pillars and AC1–AC9. Repeat the original checks on the expanded archive.

- [x] **AC10 — Dynamic global illumination, shadows and reflections.** Extend existing Three.js lighting, probes and camera passes. Demonstrate moving indirect diffuse light, color bounce, contact shadows and reflected moving actors in interiors and exteriors. Move a light, emissive surface and occluder. Measure light leakage, response delay, change after cuts, GPU time and memory against a reference. Preserve authored looks and rendering without the effect.
- [x] **AC11 — Virtualized geometry.** Extend chunk residency and level-of-detail selection to stream visible mesh clusters by projected error. Traverse a scene larger than the memory budget, reverse course and cut cameras. Test continuity at boundaries, missing data, eviction, peak memory and pixel error against full geometry. Whole-model swaps alone do not meet this requirement.
- [x] **AC12 — Large-scale rendering and crowds.** Reuse CrowdDirector3D, culling, pose caching and batching. Repeat the [1080p workloads](benchmarks/runtime-017.md) with animated crowds, unique poses, materials and transparent attachments. Measure CPU submission, GPU work, frame intervals and visual differences. Require 12 detailed characters plus a 200-character crowd with distance-based detail together at 1080p to reach 16.67 ms p95 on the local Ryzen 7 5700G with integrated Radeon graphics. Report full-detail stress results separately. No silent quality reductions.
- [x] **AC13 — Advanced physics.** Extend PhysicsWorld3D with rotating sweeps, fast box collisions and multiple impacts within a tick. Stress stacks, linked bodies, doors, moving platforms, friction and resting stability. Extend the [independent comparisons](benchmarks/physics-017.md) with predeclared tolerances, replay and worker checks. Keep garment correction and baking in Avatarium.
- [x] **AC14 — Advanced shader programming.** Extend MaterialProgram3D beyond fixed layer operations. Support reusable vertex deformation, surface shading and post-processing with typed parameters, texture inputs, diagnostics and safe fallback. Test animated meshes, depth, shadow and ID pass consistency, hot changes and release of resources. Keep visual editing in Maverick IDE.
- [x] **AC15 — Large open worlds.** Extend WorldStream3D, terrain and navigation across cells. Preserve spatial precision far from the origin, physics, NPC state, path continuity and saves. Exercise fast travel, backtracking, interrupted loads and repeated unloads in a world exceeding the resident budget.
- [x] **AC16 — Multiplayer replication and synchronization.** Use fixed ticks, input history and snapshots. Support authority, spawn and despawn, state deltas, interpolation, prediction, reconciliation, late join and reconnect. Run independent clients and an authoritative simulation under latency, jitter, loss, duplication and reordering. Verify convergence and no duplicate gameplay events. Local replay alone cannot pass.
- [x] **AC17 — PC and mobile delivery.** Provide a headless workflow for Windows and Linux PC builds and mobile web delivery. Verify startup, graphics, controls, audio, storage, suspend and resume. Include Steam preparation guidance for PC without requiring Steam to build or run. Track physical devices and Steam account checks in [external testing](EXTERNAL-TESTING.md). The owner removed native console deployment.
- [x] **AC18 — GPU simulation.** Extend particles and crowd animation with GPU execution for appropriate workloads. Measure upload and readback costs, scaling and numerical or visual differences against CPU references. Test loss and restoration, unsupported hardware and fallback. Keep gameplay authority deterministic and retain the unified Three.js WebGL2 path.
- [x] **AC19 — Production profiling and optimization.** Extend RuntimeDiagnostics and FrameProfiler3D with correlated per-frame CPU, GPU, allocation, streaming and draw evidence. Export traces without an IDE. Find injected stalls and retained resources in a sustained run. Automate regression checks against repeatable device profiles and distinguish unavailable samples from zero cost.

The [work order](engineering/tasks/MAV-149.md#expanded-work-order) tracks dependencies and decisions. Deliver all reusable runtime APIs in @morvillestudios/maverick. Test isolated consumers, headless creation and existing games. Record which capabilities require platform-specific tooling. Recheck compatibility and distribution after the last implementation change.

## Game acceptance and risks

The [Dawn Relay example](../examples/mission/README.md) is a multi-area 3D mission with obstacles, navigating agents, animated interactions, physics objects, streamed assets, reusable materials and a reachable objective. In the replay, pick up a physics object, block an NPC route, observe replanning, trigger an interaction, enter a streamed area, save, reload, skip a cutscene and complete the objective. Cancel loading and retry on a second run. Require the same final state and gameplay event counts. Record exact fixtures before measuring.

- [x] **AC1** Record evidence for every agreed feature row and link each gap to a reproducible case. Preserve already-working APIs and resolve library decisions with the owner.
- [x] **AC2** Run the agreed numerical physics and pathfinding comparisons. Report failures, tolerances and the independent reference used.
- [x] **AC3** Validate structured files, diagnose an invalid reference, load a fallback asset and demonstrate reusable behaviors and runtime material controls through documented examples.
- [x] **AC4** Give an AI agent the agreed brief and public documentation. In a clean project install the packed candidate, generate, build, test and play the game to the agreed objective. Record commands, input replay, game results and public imports.
- [x] **AC5** Inspect source, dependency graph, bundle and network requests for copied engine logic, direct renderer bypasses, IDE requirements and sibling paths. Verify previous games and isolated consumers still work. Keep comparative timings and external testing in their own records.
- [x] **AC6** Reproduce A1–A2 and C1–C3. Attach before-and-after evidence and public examples. Document what each host can replace or must retain.
- [x] **AC7** Check every feature and open item in the coverage table against baseline and candidate. Record failures, skipped checks and untested cases separately.
- [x] **AC8** Repeat the [0.15 workloads](benchmarks/production-015.md) on the same device with locked camera, inputs, resolution and quality. Run at least three trials per case. Report median, p95, p99, worst interval, CPU, GPU sample coverage, memory, draws, triangles, upload bytes and image differences. Separate cold and warm runs. Include 1, 12, 50 and 200 mixed and repeated actors at 1080p. At 200 repeated actors prior p95 was 76.2 ms isolated and 62.4 ms shared with 5,200 draws. Trace long stalls including the earlier 932.8 ms case if reproduced. Compare culling, LOD, batching, pose reuse and adaptive quality at its minimum. Propose a 16.67 ms p95 target for agreed 60 Hz gameplay profiles. Report misses per device and tier. Do not infer a 200-actor guarantee or change final output to hit the budget.
- [x] **AC9** Run typecheck, tests, build, renderer and physics suites, browser demos and `npm run verify:npm -- --local-only`. Inspect startup, package contents, imports and requests. Test previous games, isolated consumers, migration and rollback. Require zero open engine defects for sign-off unless the owner explicitly accepts a named exception. Report physical, operator, host and post-publication checks separately.

Primary risks are unbounded parity goals, unnecessary solver replacement, duplicated game logic and assets requiring unavailable decoders. Mitigate through the agreed inventory, measured comparisons, reuse review and explicit fallbacks. Preserve existing implementations and lockfiles until approved alternatives pass. See the [expanded verification record](engineering/EXPANDED-017.md) for evidence and limits.
