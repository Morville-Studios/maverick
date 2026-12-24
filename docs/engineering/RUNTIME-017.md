# Maverick 0.17 verification record

[MAV-149](tasks/MAV-149.md) · [Architecture](../adr/0058-runtime-017.md) · [SPEC-017](../SPEC-017.md) · [Public guide](../MAVERICK-017.md)

Baseline e4367a3 and the 0.16.0 archive. These are local candidate checks under Windows x64 with Node 22.12.0. The [feature inventory](../FEATURES.md), [comparison with five engines](../ENGINE-COMPARISON-017.md) and [earlier roadmap decisions](../ROADMAP.md) define the coverage. The comparison is by documented behavior. Only Rapier was run as an independent solver. No new runtime dependency or solver replacement.

## What changed and how to check it

Maverick owns the runtime rows below. The demonstrations own game rules and content. All file names under renderer tests refer to [packages/render3d/test](../../packages/render3d/test/).

| Area | Starting point or observed problem | Evidence and remaining boundary |
|---|---|---|
| Queries and world physics | The rig and 2D rays, visible picking and swept character controller did not provide filtered world volume queries. A fast mover could cross a wall between ticks. | [Public API](../MAVERICK-017.md), world-query, physics-world and [numerical comparison](../benchmarks/physics-017.md). During development the wrong wall could determine rebound and a dropped ball could lose over a metre. Tests cover both wall orders, ten heights, impacts, resting, stacking, doors, ropes, hinges and springs. Preserve role filters on collider snapshots. Continuous mode covers translating spheres and capsules. |
| Character and navigation | Grids and individual clips did not address terrain triangles, moving platforms, independently timed masked actions or foot contact. | [Navigation checks](tasks/MAV-149-navigation.md), ground-controller, navigation-mesh, npc-behavior, [locomotion and layers](../MOTION-017.md), clip-layers. Check headroom, slopes, path width, unreachable routes, replanning, steering, interruption, reverse seeks, missing joints, baked ownership and attachments. |
| A1 and A2 | Off-camera guests changed zero eye pixels. An injected inspection draw fault contaminated later draws on the same surface. | [Opt-in contributors and tested recovery](../RENDER-017.md). Keep the default world capture. Recreate the viewport with a fresh canvas after an unexpected draw exception. Never present failed output. |
| C1 through C3 | Camera setup and completion were hard to separate. Repeated views uploaded unchanged palettes. Whole-clip blending could overwrite unrelated tracks. | [Preparation timings](../RENDER-017.md), [repeated actor trials](../REPEATED-ACTORS-017.md), [joint masks](../../packages/render3d/test/clip-layers.test.mjs). Camera preparation is measured after model load. The new cache is opt-in. No full-film or editor speed claim. |
| World and rendering | Static terrain and existing particles alone did not provide terrain generation, time, weather, surface marks and a bounded chunk lifetime. | [World guide](../WORLD-017.md), world-weather and world-stream. Check repeated travel, cancellation, rewind and release. Use small marks on locally flat patches. |
| Materials and assets | Selecting a compressed variant did not decode it. | [Instructions](../MAVERICK-017.md), meshopt tests and [packed browser probe](../../packages/render3d/test/material-probe.js). Test actual bytes, material updates, rejection and disposal. Native GPU formats require device support. Keep an uncompressed variant. |
| Cameras and audio | Rig camera rays and stereo pan needed higher-level controls. | game-camera covers six modes, collision and loss of target. [Controls](../CONTROLS-017.md), audio-spatial and browser-controls cover listener, moving source, filter, stop and disposal. |
| Game development and reliability | Games needed reusable components, deterministic checkpoints, per-player settings and cost attribution. | [Components](../COMPONENTS-017.md), [replay](../CONTROLS-017.md), components-diagnostics and control-replay. Test rejection, restoration, divergent checkpoints, teardown and remapping. |
| Performance | Shared GPU costs varied. Old frame intervals exceeded 16.67 ms. Adaptive quality could retain a stale miss at minimum settings. | [Runtime comparison](../benchmarks/runtime-017.md), quality tests and repeated actors. Preview overrides stay separate from final capture. |

## Independent game and distribution

The AI-authored [Dawn Relay](../../examples/mission/README.md) uses only the public package, static game data, TypeScript and Vite. Copy examples/mission to an empty temporary directory outside the repository. Install the absolute archive with npm install --ignore-scripts --no-save followed by npm test and npm run test:browser. Both routes won with the same nine gameplay events and identical final position at ticks 656 and 660. Checkpoint replay reported no divergence. The longer route cancels and retries the crossing. Invalid references, optional fallback, physical core placement, NPC detour, streaming, checkpoint restore and skipping the introduction are covered. One WebGL canvas and five distinct local URLs. No IDE or sibling checkout. Vite warned about the 928 kB main game chunk including Three.js.

The 572778-byte archive passed the local npm candidate script. It checks package contents, 14 baseline import paths, declaration consumers, workers, generated projects, production builds, browser requests and playback. The [CI job](../../.github/workflows/ci.yml) also installs the archive in a new copy of Dawn Relay. Keep import verification separate from publishing.

For rollback pin the prior archive and restore the matching project revision and save backup. Leave new configuration absent on old consumers. Keep existing assets and imports. Avatarium owns modeling, garments, animation production and baking. Cinemo owns direction and film delivery. Product adoption, physical devices, operator checks and post-publication verification remain [separate](../EXTERNAL-TESTING.md).

## Regression coverage

| Check | Result |
|---|---|
| TypeScript, engine and tutorial | Root typecheck and build passed. npm test passed 189 engine, 42 game and 40 generator cases. The parity check caught stale tutorial output. Regeneration and the repeat check passed. |
| Renderer, physics and runtime | 261 renderer cases passed including clip masks, constraints, recovery, fallback, cancellation, effects, crowd and cache behavior. 45 physics contract cases passed. Both internal consumer scripts passed. |
| Game and release tooling | 27 release, packet and export-audit tests and 11 Town model, XR and picking tests passed. Headless scaffold synchronization and dependency license inventory passed. No skipped cases in these Node runs. |
| Public compatibility | [Compare installed APIs](../../tools/qa/compare-public.mjs) found all 14 paths and 1,398 export and prototype entries including aliases retained from 0.16.0. This checks presence and JavaScript kinds. Typed examples and scenario checks supply additional evidence. |
| Accessibility and saves | The first controls run timed out during development-server loading. [browser-controls](../../tools/qa/browser-controls.mjs) now serves the built engine. Caption escaping, interface scale, saved accessibility options and spatial audio teardown passed. [browser-matrix](../../tools/qa/browser-matrix.mjs) passed in Edge 159 and Firefox 162.0.2 at three sizes, including five slots, overwrite, cancelled overwrite, corrupt data and focus order. |
| Exported games | npm --prefix examples/spatial run audit:exports built and loaded Circus, Kung Fu, Office, the cinematic example and Town from the installed candidate. Browser checks included a later Circus stage, hover, release and teleport. |
| Installed Office | With OFFICE_RENDERER set to the installed dist/render3d directory the Office browser test passed missing-model retry, motion, camera and interaction checks. The player moved from z 3.25 to 1.85 and both animation clocks advanced. |
| Timing and capture | Three trials per material mode and archive at 1080p, 960 GPU samples, 12 matching image cases, three synthetic tier runs and two interrupted 240-frame captures. The [report](../benchmarks/runtime-017.md) includes misses, memory, measured costs, WebGPU probe and limitations. |
| Packed rendering | Set MAVERICK_RENDERER_DIST to the absolute installed dist/render3d folder. From packages/render3d run node --experimental-websocket test/browser.mjs separately with --actors, --delivery and --repeated-actors. All three passed. Hardware actor workers covered standalone, game, studio lighting, blending and cast. Delivery used software WebGL. The repeated check compared 58 outputs against the installed code. |
| Archive integrity | All 206 installed files matched the produced files. Strict TypeScript also checked the complete import-based examples in the new guides against the installed declarations, combining the two motion snippets. The camera timing fragment depends on host-provided objects. All 79 files in the five refreshed portal exports matched the audited hashes. |
| Tutorial and simulated XR | The original five shipped exports lagged the engine. Refreshed them with sync:portal after auditing the builds. The first simulated run could switch twice before the intermediate quality setting rendered. [The test](../../examples/spatial/browser.mjs) waits for a frame after each switch and still requires a positive draw count for every change. The full portal rerun passed loading recovery, camera effects, pass capture, simulated hands, tracking loss, controller input, five presets, hover, grab, teleport, stalls, setup failure and denied entry. |

## Disposition

The earlier candidate passed checks for the original scope. See the separate [expanded verification record](EXPANDED-017.md) for the later archive. The 615 Node test cases above exclude repeated executions and separate browser checks. The historical baseline supplied the previous scenarios, public surface, earlier portal and matched workloads. New capabilities have no old implementation to run. The checks do not assert full method-by-method behavioral equivalence across releases. No known reproducible crash, data loss, import failure or failing automated regression remains in these checks.

The strict 16.67 ms presentation target remains unmet on the measured machine, including idle callbacks in the tier comparison. This is a measured performance limit. AC8 requires measuring and reporting misses. The workload does not guarantee a given number of actors at 60 Hz. The [comparison](../ENGINE-COMPARISON-017.md) distinguishes translating sweep and tangent decal support from broader competitor capabilities. Keep these limits visible. No approval for a new backend, broader parity, publication or downstream adoption is inferred.

## Pre-commit review

The final candidate has SHA-512 integrity `sha512-3pqXnPgh78LvoNZLrJq8GaxO2WS7edSBY7G8SYFKkye4mUFrRbUPCcJIdKcQybVUrfiv+MaGBDWoPD10QK2n9g==`. Timing measurements cover the earlier build.

| Reproduction | Correction and check |
|---|---|
| Request a delayed area, then an area over budget | Cancel the older request before validation. The last playable area survives and the late lease is released. The world-stream regression failed on the prior build and passed after correction. |
| Cycle material layouts, disable the program and request blue | A pixel read returned green. Clear cached shader bindings on layout changes and retain uniform-only updates. The packed material probe now checks the restored color. |
| Walk under a bridge or approach a steep rise with a zero step limit | Bound uphill reach by slope and step height. The ground-controller tests cover both cases. |
| Move diagonally past an idle agent or raycast through a rig trigger | Check the whole reserved movement box against neighbours. Treat a rig trigger role as a sensor unless explicitly overridden. Steering and world-query tests cover both. |
| Lower the controller dead zone while holding a stick or restore a malformed checkpoint | Suppress held axes until release and validate each saved state during restore. Covered in control-replay. |
| Render Dawn Relay under the standard game shell | Give the mission its own stage attribute. Browser tests check its layout and complete both routes from a clean install. |

The registry installer now checks the same public functions as the local archive. The fixture rejects a missing PhysicsWorld3D export. All five CI lockfile audits returned zero vulnerabilities. GitHub's npm-production environment reported master as an allowed branch and no reviewer rule. The public registry returned 0.16.0 for latest and 404 for 0.17.0 at preflight. A simulated single commit over the baseline resolved to 0.17.0. These observations cannot verify the future hosted run or npm signing authorization.

An independent build from the source and packaging inputs in a fresh directory used npm ci --ignore-scripts, npm run build and npm pack --ignore-scripts. The resulting archive matched the tested candidate byte for byte.
