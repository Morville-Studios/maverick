# SPEC-017 · AI-first runtime feature completion

**0.17.0 · Planned after [0.16.0](SPEC-016.md).** The owner reassigned the prior feature proposal here. [MAV-149](engineering/tasks/MAV-149.md) tracks planning and evidence. Implementation awaits approval. [Roadmap](ROADMAP.md)

## Outcome

An AI agent builds a substantial 3D browser game through documented public Maverick interfaces without IDE-only steps, engine source imports or parallel game-side versions of engine systems. Humans can review the game through its structured files and optional independent IDE. Keep game content and rules in the game.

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
| Avatarium and Cinemo feedback | Review both teams’ 0.15 findings when supplied. Map each to existing APIs, a reproduced runtime defect, a feature gap or host ownership. Use isolated fixtures. No adoption prerequisite. |
| Rendering performance and stability | Investigate missed 60 FPS targets, CPU/GPU costs and long frame intervals. Separate submission, driver waits and pacing. Compare matched workloads before enabling changes. |
| Crowds and shared materials | Measure draw calls, triangles, pose evaluations and upload bytes. Investigate inconsistent shared-material GPU cost and require frame parity before changing defaults. |
| Reflections | Evaluate actor-to-actor and animated object reflections against existing world probes. Check self-exclusion, refreshes, cuts and cost. |
| Compression | Include geometry and texture decoding in priority 3. Distinguish selecting a supplied variant from decoding its payload. |
| Adaptive quality | Investigate behavior when the minimum profile still misses budget. Preserve manual controls, gameplay and explicit final render settings. |
| WebGPU | Evaluate an optional path within the unified Three.js renderer. Preserve WebGL2 compatibility and require approval for any architecture change. |

Physical PICO 4, mobile and additional hardware, accessibility, cross-browser and operator checks, Steam and other platform verification stay in [external testing](EXTERNAL-TESTING.md). Avatarium owns asset production, garment behavior and baking. Cinemo owns direction, editing and film output. Each owns its adoption and product tests.

## Proposed game acceptance and risks

Agree on the game brief, scenarios, feature rows and pass criteria before implementation. A proposed representative game is a multi-area 3D mission with obstacles, navigating agents, animated interactions, physics objects, streamed assets, reusable materials and a reachable objective. This example is open for owner review.

- [ ] **AC1** Record evidence for every agreed feature row and link each gap to a reproducible case. Preserve already-working APIs and resolve library decisions with the owner.
- [ ] **AC2** Run the agreed numerical physics and pathfinding comparisons. Report failures, tolerances and the independent reference used.
- [ ] **AC3** Validate structured files, diagnose an invalid reference, load a fallback asset and demonstrate reusable behaviors and runtime material controls through documented examples.
- [ ] **AC4** Give an AI agent the agreed brief and public documentation. In a clean project install the packed candidate, generate, build, test and play the game to the agreed objective. Record commands, input replay, game results and public imports.
- [ ] **AC5** Inspect source, dependency graph, bundle and network requests for copied engine logic, direct renderer bypasses, IDE requirements and sibling paths. Verify previous games and isolated consumers still work. Keep comparative timings and external testing in their own records.

Primary risks are unbounded parity goals, unnecessary solver replacement, duplicated game logic and assets requiring unavailable decoders. Mitigate through the agreed inventory, measured comparisons, reuse review and explicit fallbacks. Preserve existing implementations and lockfiles until approved alternatives pass. Freeze scope when approved.
