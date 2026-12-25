# Maverick 1.0.0 evidence

[Ledger](../engineering/tasks/MAV-151.md) · [Use the package](../MAVERICK-019.md) · [Consumer prompts](../HANDOFF-019.md) · [0.18 baseline](frozen-018.json)

## Stable release candidate

SPEC-019 is the scope of 1.0.0. The installed 1.0.0 candidate is `.artifacts/release100/morvillestudios-maverick-1.0.0.tgz` (795,212 bytes). The install matched all 351 files and the SHA-512 from npm pack. Compared with the final development archive below, 347 files matched byte for byte. The four changes are package.json, README.md, docs/AI-GUIDE.md and dist/render3d/passes.js. The last file fixes inverted offscreen content on WebGPU. Public declarations stayed identical.

The Beacon Reach challenge exposed the orientation defect. A new asymmetric panel regression checks that the sampled colors and picks agree on both backends. The installed comparison measured mean RGB error 0.06367/255 and 0.058% of pixels above 12/255. Both backends submitted 106,556 triangles. The public API comparison against 0.18.1 retained all 14 entry points and 1,979 runtime names and prototype methods.

The final package passed type checking, build, 321 root tests, 425 renderer tests, 45 physics contract tests, 26 release and ledger checks, 32 spatial checks, 5 Market tests, 2 Beacon Reach tests and 2 release baseline tests. The installed package compiled 21 guide examples. A fresh project using the exact two files in the packaged README compiled in strict mode, built with Vite and responded to a click in Edge. Dawn Relay completed its scripted route and replay. The existing G051 archive, dependencies, fixture and six reference series were verified. No fresh G051 timing is inferred.

See the [feature lessons](../TRAINING.md) and [consumer prompts](../HANDOFF-019.md). Physical PICO 4 acceptance, owner visual approval and matched competitor measurements remain separate. No downstream application was upgraded.

**870 checks passed in the listed automated suites**, including the 12 gallery tests in addition to the counts above. All 11 hosted demos link to the relevant wiki topics and source. Edge passed the four new gallery entries, the five audited exports, the tutorial smoke test and the portal including simulated XR. The browser and measurement runs are tracked separately from those 870 checks.

**Owner-deferred performance check — 019-C3 / M01 moving tabletop.** See the [archive hash, browser results and measured runs](release-100.json). In the combined test, all eight startup comparisons improved over 0.18.1, both batch orders improved CPU and GPU time, and six reflection frames matched. All 24 simulation cases passed with worst p95 of 1.3 ms for 1,000 entities and 2 ms for 10,000. The 1080p moving scene measured 17.6/23.5 ms p95/p99 against 16.67/25 ms. Three isolated repeats measured 20.7/24.6, 20.0/23.8 and 20.1/22.8 ms.

Six alternating launches included three runs per version in the order 0.19, 1.0, 1.0, 0.19, 0.19, 1.0. Both builds missed p95 on all three runs. A temporary high-performance preference did not resolve the timing issue and was discarded. The cause is unconfirmed. Retest on the reference desktop without concurrent graphics work. Keep the same 120 intervals, 48 samples, same assets and original limits. Do not use an earlier measurement or a simulation pass to clear this gate.

**Reduced-load playback check.** With other applications running, the owner requested Performance and Low for demo playback only. In an isolated Edge session the hosted Camera Study build used 65% resolution (780 × 390) and reached frame 144/144 without a browser exception. The defaults are unchanged. Revisit full quality and frame pacing when resources are available.

[Release audit](../audits/SDLC.md) · [Package guide](../MAVERICK-019.md) · [Publishing procedure](../engineering/npm-release.md)

## Final SDLC audit

This section and the earlier measurements below describe the 0.19.0 development builds retained for comparison.

The reviewed package is `.artifacts/release019/morvillestudios-maverick-0.19.0.tgz` (791,036 bytes). The SHA-512 in the clean install matched the [archive and browser results](audit-019.json). All 351 installed files matched their build inputs byte for byte. Compared with 0.18.1, the package retained all 14 entry points and 1,979 exported names and prototype methods including aliases.

The [shipment review](../audits/SDLC.md) covers the tile lookup and graphics recovery fixes. The installed browser checks passed for recovery, masks, baked lighting, video and visibility. WebGPU and WebGL2 differed by a mean of 0.06345/255 with 0.058% of pixels above 12/255. The full performance measurements below belong to earlier builds. Physical PICO 4 acceptance, owner visual approval and matched competitor measurements remain separate.

## Expanded 0.19.0 candidate

[Ten-engine review](../COMPETITOR-REVIEW-019.md) · [Archive integrity, browser results and timings](extension-019.json)

**8/8 additional local outcomes passed.** Retain the earlier 109/109 G passes, 16/16 original functional checks and ten Cinemo fixtures separately. No new matched competitor result, owner image approval or physical headset receipt. The previous package below is historical. The archive measured in this section is `.artifacts/release019/pre-final-audit/morvillestudios-maverick-0.19.0.tgz`, 790,792 bytes. The installed lock matches its SHA-512. All 351 installed files match their package inputs. No new runtime dependencies.

- Type checking, build, 320 root tests, 425 renderer tests, 45 physics tests, 26 release and ledger checks, 32 spatial and integration tests, offline consumer installs, 21 compiled examples, the frozen G051 verifier and tutorial bundle parity passed. Public compatibility retained 14 entries and 1,979 names and methods against 0.18.1. The first install detected an accidental external type requirement. The corrected package exposes BakedLightmap3D without requiring Three.js development types in the consumer.
- Installed G117–118 reproduced projected picking, logical tile identity and loop boundaries. G119–120 passed 23 masks and texture checks. G121 lit and shadow samples measured 146 and 0, and the texture count returned to baseline. G122 produced red 254/0/0 then blue 0/0/255, preserved the HUD and rewound exactly. G123 retained visible objects at 120 viewpoints. G124 hid only the occluded bound and returned both when the door opened. The visibility queries released with the view.
- The moving 1080p tabletop missed 16.67 ms p95 once at 18.9 ms with p99 at 20.8 ms. Three isolated repeats measured 8.7/9.5, 8.5/8.6 and 10.6/13.8 ms against 16.67/25. D2 had one gameplay worker miss at 2.1 ms for 1,000 entities. On isolated repeat 24/24 passed at worst p95 1.9 and 1.7 ms against 2 and 8. Timing remains sensitive to load. All eight startup comparisons improved, both batch orders improved CPU and GPU, six reflection hashes matched, and the backend parity image error stayed at 0.06345/255. No thresholds changed.
- All five exported games, 18 website JavaScript asset hashes, Camera Study HDR and UHD, six simulated headset settings, desktop recovery, homepage and six tutorial pages passed. The headset emulator cannot establish physical device acceptance.
- Reproduce with tools/qa/integrations018.mjs and the absolute installed package directory plus --019. Set MAVERICK_RENDERER_DIST to its dist/render3d directory. Run packages/render3d/test/browser.mjs with --render-suite=masks19, bake19, video19 or visibility19 in separate processes. Use tools/qa/performance019.mjs with both installed directories for the combined measurement, table-bounce for isolated pacing and tools/qa/simulation019.mjs with the candidate directory for simulation.

## Combined verification before the extension

**16/16 original local functional checks passed. All ten Cinemo requests have engine fixtures.** See the [updated 0.18.1 comparison](cinemo-019.md) for the final M02 startup and M03 GPU comparisons. These counts describe the tested APIs and workflows. They do not establish faster startup for every scene, human visual approval, product acceptance, physical headset performance or parity with another engine.

The 32 IDs comprise 16 original functional outcomes, ten additional Cinemo outcomes, and six evaluation or measurement records. Physical and human approval are separate gates. Preserve [G051 and F1](full-detail-018.md#local-shape-cache) including the 48 MiB cap, four full-detail cases, reference images and original thresholds. The frozen verifier confirmed archive, dependency, launcher and fixture hashes and six retained series. No new G051 timing claim.

### Pre-extension candidate

[Earlier measurements and archive integrity](performance-019.json). The earlier file is .artifacts/release019/pre-extension/morvillestudios-maverick-0.19.0.tgz, 778,709 bytes and 343 files. The installed spatial consumer lock matches the SHA-512. All 343 installed files matched the package inputs. The [previous candidate](candidate-019.json) remains available as a historical record and image reference.

- The [performance follow-up](cinemo-019.md) passed all eight default startup comparisons, CPU and GPU in both actor orders, 120 moving frame intervals against 16.67/25 ms and six exact Celia reflection hashes. The measured 1080p p95/p99 was 15.1/19.0 ms. A previous run missed p95. The display was set to 120 Hz. These measurements cover the reference desktop only.
- D2 passed 24/24 at 1.2 and 1.5 ms worst p95 for 1,000 and 10,000 entities. The earlier combined worker trial reached 3.2 ms for 1,000. No scheduler or budget changes between runs. The physics replay matched all 36,000 ticks with zero penetration, gap or withheld time and 5.69 ms p95. All 1,000 high-speed trials passed.
- Animated WebGPU and WebGL2 images retained the recorded error of 0.06345/255 and 0.05787% of pixels above 12/255. Both drew 106,554 triangles. Resolving position shapes before skinning brought the WebGL2 texture count from 30 to 18. All 840 seven-pass comparisons passed on the unchanged studio path. [Saved profile loading](../engineering/QUALITY-019.md) preserves the supplied model bytes.
- The final change scoped the optimization away from explicit reflection contributors after a visual mismatch. Rebuilt and repacked, then repeated root and renderer tests, package consumers, public compatibility, the performance suite, animated parity, actor and camera tests and all five exported games. Retained independent physics, runtime, studio and streaming checks from the same verification cycle.

The regenerated website passed the local portal check, including recovery, stereo simulation, six headset settings, missing frames and desktop re-entry. The homepage and six tutorial pages passed browser smoke checks. No physical headset result is inferred. Tutorial bundle parity and the release ledger passed after regeneration.

### Verification history and coverage

- Root checks passed in groups of 232, 42 and 40. Renderer 419, physics contract 45, Town and export checks 32, release and ledger checks 25. Isolated imports, declaration checks, dependency licenses and the frozen crowd verifier passed.
- The first packed trial exposed a stale headset module. Rebuilt from the integrated source and verified native Auto recovery. A separate regression started workers for invalid graphs. The repaired job test completed 1,000 tasks with the original eight worker starts. Installed runtime checks covered cancellation, sound, network, UI and clusters. Dawn Relay completed both the normal and cancelled-transition routes, with the missing-model path tested separately. Node checks also passed in the isolated game. Dawn Relay browser results were printed to the console.
- D2 passed all 24 cases. Worst p95 was 1.3 ms for 1,000 entities and 1.7 ms for 10,000 against 2/8 ms. Peak numeric payloads of 48,000 and 480,000 bytes remain below 8/32 MiB. Reported storage excludes browser runtime overhead.
- M04/G4. At 48 kHz a routed voice measured 0.3500 on the intended side and effectively zero on the other. Listener rotation reversed the result. Both attenuation and master control measured a ratio of 0.5. Reconnection and disconnection passed with an existing audio fixture.

### Earlier browser observations

Windows, Edge 159, AMD integrated graphics, Ryzen 7 5700G, Node 22.12.0, Three.js 0.180.0. All scenarios used Maverick-owned fixtures. Timings are local observations. No Avatarium preview or Cinemo production run was attempted.

- A1–4. The shared 1080p overlay scene matched exactly. First draw with readback took 156.8 ms WebGPU and 28.9 ms WebGL2. [Animated Rowan](../../packages/render3d/test/render-parity19.mjs) included a shadow, a translucent surface, a render texture and center picking. Matching joints, 55 draws, 106,554 triangles, 30 textures and 26 geometries per backend. Shared asset copy 18,621,812 bytes, zero on unload. Mean absolute RGB error 0.06345/255. 0.05787% of pixels exceeded 12/255, peak 76. Mean and fraction limits are 2/255 and 1%. Over 120 submissions after 30 warmups, CPU p95/p99 were 3.3/3.6 ms WebGPU and 2.2/2.4 ms WebGL2. These timings exclude display cadence. Device destruction, failed forced switch, stored preference, input, actor state, CPU fallback and recovery passed. Explicitly require WebGL2 effects before opening a view.
- A5. 65,536 particles over 120 steps, maximum error 3.19 × 10⁻⁸ against 0.0001. Independent gameplay data, dispatch order, cancellation, invalid graphs, quotas, fallback and device restoration exercised by compute19, runtime019 and recovery19.
- B1–4. 200 contact cases include all 25 ordered combinations of sphere, box, capsule, convex and compound, swapped insertion, filtering and continuous motion. Preserve the solver measurements, control tests and navigation reports below. The installed G018 endurance replay matched the worker over 36,000 ticks. All 1,000 high-speed trials passed. Tick p95 3.42 ms against 8 ms. Rest penetration, joint gap and withheld time measured zero. Exact trajectory digest changed since 0.18.0. Use matching engine versions for deterministic replays. No dynamic concave mesh guarantee.
- C1, C2 and M01/C3. [Lighting](../engineering/LIGHTING-019.md) and [control images and metrics](lighting-019.json). Six transition samples returned to the original hash. Auto selected WebGL2 for probes and cinematic passes. All 12 1080p realistic, cel and anime captures matched their explicit WebGL2 controls byte for byte. These advanced effects run on the compatibility backend. Indirect peak fell from 36.25 to 2.5 at 48 samples and 37.25 to 1.75 at 128. Direct output retained its hash. For 120 tabletop frames, browser interval p95/p99 was 8.7/9.0 ms, GPU 8.08/9.44 ms. That run met the 16.67/25 ms limits. A follow-up missed p95 at 16.8 ms. Owner image review remains open.
- D1–2. [Typed updates and worker transfer](../engineering/SIMULATION-019.md). Worker startup is measured separately. The installed 0.18 regression caught eager allocation on invalid graphs. Validation now precedes worker creation.
- E1–2. Desktop and constrained streaming reserved at most 130,024,116 and 62,914,980 bytes against 256 and 96 MiB. Both returned to 65,536 bytes. Preserve the codec, page and rapid travel results below. These are managed allocation counters, not whole-process memory.
- F2–4. [Standalone verification procedure](../../examples/spatial/town/PICO-4.md). Town exercised simulated left and right eyes, six profiles, controls and re-entry. The six trials used 0, 1, 3 and 9 actors then 3 without effects and 3 without shadows. The 21,600 interval test uses synthetic cadence. **No physical pass** until the original device supplies five minutes at 72 Hz, at most 1% missed, native or higher Auto scale, session receipts and operator inspection.
- G1–3. All 14 public subpaths retained. The runtime comparison retained 1,978 names and methods against 0.18.0 and 1,979 against 0.18.1 including aliases. The typed starter, negative content validation, mixed game, isometric consumer, room, gameplay, preview, camera and 16 guide examples passed. Reference inventory and five documentation comparisons below. **Zero matched competitor runs**.

### Cinemo runtime checks

- M02/E3. [Two-panel fixture](../../packages/render3d/test/render-independent19.mjs), four Rowan actors, 640×360, 15 textures, two cameras, matching lights, poses and shadows. Fresh Edge profiles, version order 0.18.1, 0.19, 0.19, 0.18.1, 0.18.1, 0.19. With shadows the first complete frame including readback took a median 1,532.3 → 1,493.1 ms. Warm preparation without readback was 22.9 → 19.9 ms. Median remaining shader wait fell from 212.6 to 4.9 ms as uploads overlapped linking. Texture stage elapsed time grew from 237.0 to 381.2 ms including yields. The cold range overlaps and the slowest candidate took 1,877.4 ms. Every cold frame equaled its warm image and all six first images shared the same SHA-256. Shadow rendering correctly retained 384 draws in either mode. The [separate readiness fixture](../../packages/render3d/test/bank-ready.mjs) covered delayed visibility, cancellation, retries and stable resources.
- Earlier M02 limit. The unshadowed isolated control without readback regressed from a cold median 807.9 to 1,072.4 ms, warm 18.3 to 13.0 ms. Opting into new layered batches on the second view cost 1,132.9 ms cold versus 316.0 ms with the old isolated fallback. Warm medians were 11.0 and 15.6 ms respectively. The driver compiled additional variants. Keep batching off for short small casts unless measurements justify it. GPU queries in the JSON measure following draws, not total display latency. These tests cannot establish an improvement over Cinemo's own upload or end-to-end times.
- M03/A6. Four layered actors with tints and joint offsets across two cameras reduced 192 draws to 48 with zero byte difference. The separate skin fixture checked 120 samples × seven passes, including coincident placements, transparent attachments and previous motion. All 840 comparisons passed. At 200 actors the two panels retained 22,710,400 triangles and reduced 10,400 draws to 848. No inference about the production speed of an arbitrary shot.
- M05/A8. [Seven pass formats](../engineering/CAPTURE-019.md) verified with a known plane, moving surface, transparency, labels and clear pixels.
- M06/A7, M08/B6, M09/B7 and M10/A9. [Camera, pose and history](../engineering/ACTORS-019.md) cover 12 panels, six joint projections, eight reordered frame pairs and overlapping layers. Largest extent error 1.677 px. End position error 1.057 × 10⁻⁷ m, orientation error 6.477 × 10⁻⁸ rad.
- M07/B5. [Mesh and proxy contact tests](../../packages/render3d/test/animated-contact.test.mjs) check signed gap, direction, penetration, exclusions, swept samples and seek order. No garment processing.

### Reproduce and roll back

Build and verify the local archive with npm run verify:npm -- --local-only, then npm --prefix examples/spatial run install:candidates. Set MAVERICK_RENDERER_DIST to the installed package's dist/render3d and MAVERICK_TEST_GPU to hardware. Run node packages/render3d/test/browser.mjs --render-suite=NAME for backends, recovery19, parity19, compute19, independent19, panel-query, pass-values, transition19, table-bounce, stream19 and skins. Add --shadows for the first-frame comparison and --baseline018 only with the isolated 0.18.1 installation. Use node tools/qa/integrations018.mjs PATH --019, node tools/qa/simulation019.mjs PATH and node tools/qa/browser-output019.mjs PATH with the absolute installed package directory. Keep performance runs isolated. No registry action is needed.

Keep synchronous WebGL2, per-actor drawing, fixed profile, serial updates and ordinary assets as fallbacks. Restore the prior package and lockfile together for an application rollback. Never replay a simulation across changed solver versions by assuming bit-identical state.

## Historical checkpoints

The following notes describe the builds tested at each checkpoint. The combined results above supersede earlier open items.

## A · Device preflight

[Backend inventory](../adr/0063-browser-backends.md). Edge 159 on Windows, secure localhost, AMD gcn-5 adapter, 134217728 bytes max storage binding, timestamp-query advertised. The device opened and closed in `node packages/render3d/test/browser.mjs --render-suite=device`. Two Node tests cover insecure, absent, null adapter, missing feature, denied device and late cancellation. Drawing and backend recovery remain open.

## B · Physics and navigation

Keep the [original analytical cases](physics-017.md) and [continuous collision comparisons](continuous-017.md). The native world supports moving spheres, boxes and capsules. Static triangle surfaces and free compound inertia do not establish arbitrary dynamic convex or compound contacts. Retain 2D and the established low-speed restitution threshold. The [reference test](../../packages/render3d/test/physics-reference.test.mjs) maps mass, position, velocity, shape, contact material, CCD and fixed or velocity-driven bodies to Rapier. Hinge, rope and spring mappings cover those fixtures only.

For two frictionless 1 kg balls with unit restitution and a normal of (0.6, 0.8), conservation of momentum and kinetic energy transfers the incoming normal velocity to the stationary ball. At 1.2 m/s along X this gives 0.72 m/s normal separation, 0.576 m/s Y deflection and 0.72 J total. Subtraction of the contact margin produced a tiny negative depth and 0.5904 J. Treating roundoff at contact as zero restores 0.720000 J. Rapier measured 0.72000014 J. The mixed box, box and sphere stack rested within 0.004 m of all three targets after 600 ticks. 37 tests passed across physics-reference, physics-world and physics-018.

### B2 · Solver evaluation

[Browser fixture](../../packages/render3d/test/render-solvers.mjs) on Windows Edge 159, Ryzen 7 5700G, 32 simultaneous pairs, 120 steps at 120 Hz with 12 requested iterations. Both implementations repeated the final velocities exactly within each solver across 11 runs and met the analytical component tolerance of 0.025 m/s. After one warmup, median total step time was 7.55 ms native and 8.10 ms Rapier over ten alternating trials. Loading native runtime physics took 25.9 ms and the additional Rapier module plus WASM initialization took 93.7 ms on localhost. Single load observations include caching and module setup. Rapier 0.12.0, Apache-2.0 per locked development package, would add a 2,050,249 byte uncompressed compatibility module with inline WASM. The native path adds zero third-party solver bytes. Keep the native implementation. No runtime dependency, API or save migration. The QA route and test can be omitted without touching gameplay. No general performance or cross-platform determinism conclusion.

### B4 · Shared footprints

`NavigationTiles3D` accepts optional increasing `levelCeilings`. For 10 columns and 6 rows with [1, 4] the lower tile 9 shares its footprint with tile 69. Add a directional ladder from 9 to 69 and use `reserve` during traversal. Without ceilings the original top-surface behavior is unchanged. Use inset walkable triangles and author one band per floor. Existing mesh search handles triangle portals and dynamic detours. Eleven navigation tests passed. `--render-suite=floors` drew 30 agents and one barrier, verified a changed route on the lower level, unchanged upper route, exclusive directional link, release, separation and no wall crossing.

## F · Independent measurements

[G051](full-detail-018.md#sorted-transparent-instances) remains open. The physical test requires the **original PICO 4** standalone browser on HTTPS. In Town Square enter device and firmware under the diagnostics panel. Enter and exit VR three times. Use the same initial position, look and weather, repeat head turns, teleport, select an NPC, grab and release the ball, and save frame timings. Attach the JSON and observations for both eyes, clarity and comfort. Browser frame intervals estimate missed refreshes by nearest whole interval. They cannot measure compositor drops directly. Missing rate or GPU timer samples remain unknown. Geometry and RGBA8 texture estimates exclude driver memory. Build-time SHA-256 identifies bundled models. No physical receipt yet.

## G3 · Reference inventory revision 1

[Manifest](reference-assets-019.json) pins the [MIT license](../../LICENSE), starter source with normalized LF endings, [fixture generator](../../packages/render3d/test/glb-fixture.js) and exact output bytes. Run `node --test packages/render3d/test/reference-assets.test.mjs` after the renderer build. The check passed. Use [create-maverick](../../packages/create-maverick/README.md) for a starter project. For a tiny fixture use `testGLB()` for the rigid triangle or `testGLB(1,1)` for the two-joint fin with its one-second walk translation. Supply the returned ArrayBuffer to `view.loadGLB` under the manifest ID. Keep the MIT notice when redistributing. These test assets and one template provide a small reproducible starting point. They do not provide an asset marketplace, extensive animation library or redistribution rights for third-party exports, logos or avatars. Keep Celia v21 under existing demo permissions only.

## G2 · Documentation comparison

| Reference | Observable comparison | Maverick evidence still required |
|---|---|---|
| [Unity Physics](https://docs.unity3d.com/Manual/com.unity.physics.html) | ECS physics scheduled through jobs | B1 shape coverage and D1–2 deterministic partition, storage and transfer costs |
| [Unreal Lumen](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine) | Indirect light and reflection handling when screen information is incomplete | C1–2 moving indoor/outdoor fixtures and fallback images. Native ray tracing is outside scope |
| [Godot Jolt](https://docs.godotengine.org/en/stable/tutorials/physics/using_jolt_physics.html) | Configurable physics backend and observed solver differences | B2 evaluated the existing native path against Rapier only. No Jolt score |
| [Babylon.js](https://doc.babylonjs.com/setup/support/webGPU) | WebGPU and WebGL compatibility | A1–4 shared scene, recovery, visual and timing proof |
| [PlayCanvas](https://developer.playcanvas.com/user-manual/graphics/shaders/compute-shaders/) | General WebGPU compute on non-geometry data | A5 independent workloads, typed resources, cancellation and fallback |

Zero matched engine runs. No authorized matched builds supplied. Use the same browser, machine, game assets, camera, quality, resolution, warmups, sample windows, readback policy and timing method with pinned versions. Preserve raw images and counters. Documentation, the Rapier test and native features cannot establish comparative browser performance.

## First integration checkpoint

[Local measurements and archive integrity](runtime-019.json). Logs under `.artifacts/review19`. Archive preserved in `.artifacts/frozen/interim-019` for comparison. This is an interim build.

- Typecheck and build passed. Root, demo and generator tests passed 228 + 42 + 40. Renderer passed 358. Starter pin correction restored all 14 release tests. Ledger integrity check passed separately. Isometric, 3D, and headless consumers installed from the standalone archive. The frozen 0.18.0 comparison retained all 14 paths and 1,978 runtime names and prototype methods. Export audit passed for five games. Check new declarations and browser fixtures in the final candidate.
- B3 used [continuous-world](../../packages/render3d/test/continuous-world.test.mjs) to compare every state across 120 fixed ticks, batches of 1, 2, 4, irregular 0/3/2/1/4 ticks per draw and a worker at 3/1/0/4. All 12 tests passed. [Physics regressions](../../packages/render3d/test/physics-018.test.mjs) retain vehicle, buoyancy, breakage and moving platform checks. G018 stays separate.
- C2 drew five different 1080p views of animated Celia through an indoor/outdoor transition with two moving lights, transparent glass, shadows, an occluder and reflective sphere. The repeated first frame matched its exact hash. WebGL2 only. Submission samples include 3673 ms cold and 7.7 ms on return. These are CPU observations, insufficient to establish either timing or visual parity.
- D2 ran [movement, lifetime and score](../../packages/render3d/test/render-simulation19.mjs) updates with the unchanged browser scheduler, four warmups and 60 measured updates. All four paths matched. At 1,000 and 10,000 entities the existing query path took 0.4 and 1.4 ms p95. Recreating two workers each update cost 25.1 and 9.3 ms p95, cloning 32,000 and 320,000 payload bytes respectively. Include startup and transfer separately in the approved implementation. No target pass inferred.
- E2 ran [encoder](../../packages/render3d/test/encode-019.mjs) and [delivery](../../packages/render3d/test/render-delivery19.mjs) against local Amara. Set MAVERICK_MESHOPT_FIXTURE to .artifacts/review19/encoded.glb after encoding. Meshopt reduced 18,101,052 bytes to 16,006,344. Six animated frames at each of 1080p and 540p matched exactly across both encodings and both loads. All drew 48,788 triangles. Each used 3,634,024 geometry bytes and an estimated 160,432,128 RGBA8 texture bytes. Both counters returned to zero on unload. Resolution alone did not reduce texture memory. Decode times were 57.3 and 14.4 ms. Retained G091–093 Khronos textures decoded to 1,048,576 bytes each or 4,194,304 with forced RGBA. RGB mean errors were 0.970 and 0.171. Still require a constrained resource budget and integrated traversal.
- F2–3 use `node examples/spatial/browser.mjs --stereo` for emulated entry, both eyes, presets, lost tracking, rejected sessions and report extraction. Nine attempts were verified. `--town-trials` verified zero, Celia alone, original three and maximum nine with 0 / 246,154 / 348,182 / 667,622 source skinned triangles. Use VR comparison in the controls panel. Compare at the starting pad with time-based walking, identical weather, style and effects, one shadow or quality change per run. Normal play restores interaction. The six-minute sample limit at 90 Hz reports overflow. Eight Town unit tests passed. No simulated session counts as physical acceptance.

### Additional primitive coverage

[Dynamic pairs](../../packages/render3d/test/dynamic-pairs.test.mjs) passed nine ordered shape combinations times two insertion orders, filters on and off, and two speeds (3 m/s discrete, 360 m/s continuous). Central frictionless elastic impacts exchanged velocities within 0.00001 m/s. This covers sphere, box and capsule. Convex and compound contacts remain open.

## Asset delivery and matched images

All six 1080p transition hashes matched the frozen 0.18.0 WebGL2 build exactly. The [measurement file](runtime-019.json) distinguishes baselineLighting, lighting and the subsequent variant run. This does not score WebGPU or owner approval.

The [texture traversal](../../packages/render3d/test/render-pages19.mjs) used real KTX2 pages and WorldStream3D. The desktop cache allowed two pages. The constrained cache allowed one, with a separate replacement lease until the new page was ready. The same seven visits to two regions required two loads on desktop and five under pressure, both compressed and forced RGBA. All leases released. Live texture payload peaked at 2 MiB compressed and 8 MiB RGBA including staging. Return visits reproduced exact pixels. These are synthetic browser resource limits on the reference PC. They do not establish physical mobile performance or E1 world-budget acceptance.

The [updated model variant loader](../MAVERICK-019.md#load-one-model-id-with-a-compressed-alternative) shares binary encoding and validation between the provider and decoder. A process without WebAssembly fetched only ordinary GLB. Invalid data, cancellation and budget failures did not silently switch. Six targeted tests plus the no-WebAssembly case passed. Browser comparison retained all hashes and counts. G096 already tests incremental pack replacement and stable leases.

The newer standalone **interim** archive is `.artifacts/review19/morvillestudios-maverick-0.19.0.tgz`, 739,105 bytes. SHA-512 verified against variantArchive. Clean install under `.artifacts/review19/standalone` added Maverick and Three.js. The public production import decoded the compressed fixture under the same ID. All 15 typed examples and three integration scenarios passed. Full regression ran before the variant loader change. Repeat the combined regression once the pending design work is finished.

## Historical sign-offs before G051 closed

Owner decisions are in the [ledger](../engineering/tasks/MAV-151.md#checkpoint-and-decisions). The active display reported 120 Hz at 1920 × 1080, but normal browser p95 was 16.9 ms before import and 16.8 ms after an empty frame. G051 was still open at that point. No matched competitor result, physical PICO 4 receipt or human visual approval.

## F1 · Isolated frozen replay

The ordinary full-detail command follows the active candidate. To measure the preserved build from the repository root, use the [frozen runner](../../tools/qa/frozen-crowd018.mjs). It requires the local frozen archive and source snapshot under `.artifacts/frozen/0.18.0`, the npm cache and the original display and GPU.

1. Run `node tools/qa/frozen-crowd018.mjs --verify` to verify archive and dependency integrity, fixture and launcher hashes and the six retained raw series. This check passed. All nine crowd-series validator tests passed.
2. Run `node tools/qa/frozen-crowd018.mjs --preflight` after a display or browser pacing change. It restores only the original benchmark inputs in a fresh directory, installs the frozen tarball offline and runs the empty-page control. The first isolated preflight in `.artifacts/review19/frozenPace0.log` measured 16.7 ms median, 16.8 ms p95 and 44.7 ms p99 before import. After one empty draw the corresponding values were 16.7, 16.8 and 17.6 ms.
3. Once normal 120 Hz pacing returns, run `node tools/qa/frozen-crowd018.mjs --measure` in isolation. The original unchanged runner writes six launches into a new directory and checks all hashes, triangles, timings and the integrated GPU. The [unlocked run](frozen-unlocked-018.json) exercised this step. Preserve failed results as well as passes. No idle time subtraction or device substitution.

The preflight is diagnostic. The original six-launch failure is retained alongside the unlocked run.

### Reference desktop state

The Windows session running QA reported **Locked** through WTS session information. The active integrated Radeon still reported 1920 × 1080 at 120 Hz. That mode alone does not verify browser callback cadence. The lock state was observed after the isolated preflight. Its effect on timing has not been established. Resume with the desktop unlocked and the display awake, then check idle pacing before running the six launches. Preserve the same adapter, browser settings and limits.

### Unlocked reference run

Windows reported Unlocked. Idle before import measured 8.3 ms median and 10 ms p95. After one empty draw it measured 8.4 ms median and 9 ms p95. The original [six launches](frozen-unlocked-018.json) used the identical verified tarball on Edge 159 and integrated Radeon 0x1638. All 72 image hashes matched. All 3,600 measured frames retained the same geometry counts and all four trials met the 25 ms p99 bound. Three missed p95. The lock was not the sole limitation. Raw captures are under `.artifacts/frozen-p16-sVJCBX/measurements`.

| Material mode | Models | p95 ms | p99 ms | GPU p95 ms | Over 16.67 ms out of 900 |
|---|---|---:|---:|---:|---:|
| Isolated | Mixed | 16.3 | 17.0 | 15.31 | 20 |
| Isolated | Repeated | 18.1 | 20.3 | 16.55 | 167 |
| Shared | Mixed | 20.6 | 23.1 | 17.78 | 242 |
| Shared | Repeated | 17.0 | 19.0 | 15.66 | 107 |

### F1 follow-up trials

The CPU profile (`.artifacts/review19/lockProfile.json`) included startup. Uploads, per-part eligibility checks and pose preparation were recurring costs. Timings below are diagnostic GPU p95 milliseconds for mixed / repeated casts. Each row used the frozen archive as control. All four sampled frames per launch matched. The constant tint trial also matched all 720 frames (concatenated hash list SHA-256 `e56908ab9490d103b093c2865cb2bd310ce92de8b236663b1d402d6cff9b53e7`).

| Trial and log prefix | Control runs | Trial runs | Decision |
|---|---|---|---|
| Sparse morph mask, masked | 14.55 / 16.31, 18.46 / 13.87 | 13.22 / 16.09, 15.48 / 18.59 | Reverted, inconsistent |
| Constant tint, uniformAB | 16.52 / 13.75, 18.62 / 13.99 | 15.80 / 17.40, 25.76 / 15.55 | Reverted, repeated cast slower |
| Exact byte joint indices, byteJoints | 16.79 / 16.11, 14.01 / 16.50 | 15.45 / 16.16, 15.25 / 17.28 | Reverted, inconsistent |

These probes do not replace the six-launch frame interval test. Local logs are under `.artifacts/review19`.

Reusing the validated actor index and looping over parts directly (reuseIds) passed three focused tests and matched the sampled pixels. Mixed submission p95 was 7.3 and 6.6 ms against 6.3 and 5.7 ms. Repeated submission was 5.4 and 6.1 ms against 5.1 and 5.3 ms. Restored the existing path.

[Two further layout probes](f1-layouts-019.json) on the same 1080p fixture matched all 32 sampled hashes in eight launches. GPU p95 in milliseconds follows. Each pair lists mixed / repeated.

| Trial | Frozen controls | Trial results |
|---|---|---|
| sharedAxes, two shared rotation texels plus the spare translation channel | 16.50 / 17.84, 16.34 / 16.35 | 19.70 / 16.70, 15.06 / 15.50 |
| weightStream, feed morph weights through unused instance transform attributes on translation-only draws | 19.13 / 16.47, 16.08 / 16.82 | 14.12 / 18.33, 17.86 / 16.85 |

Both changes were reverted. The mixed result varied and direct weights slowed both repeated runs. The renderer rebuilt, all ten vertex and motion tests passed and the three staged JS files matched both isolated package installations. G051 remained open. A new approach needed to reduce vertex cost consistently while preserving the original draw order, joint precision and all image checks.

### Rapid camera cuts

E1 partial. The [installed browser probe](../../packages/render3d/test/cluster-probe.js) exercised MeshClusters3D through the packed production entry in Edge with SwiftShader. It held a decoder on a distant cut, superseded it, checked cancellation and compared every channel of the previous view while waiting. The late lease drained, the new view rendered with coverage, and the return to the starting camera matched exactly. The synthetic geometry budget was 504 bytes resident and 1,008 including replacement. No leases remained. This supplements the 18-frame seam and terrain test. It does not rate scene-wide streaming performance. See `.artifacts/review19/cutCheck1.log`.

### F1 draw costs

Run `node packages/render3d/test/browser.mjs --render-suite=parts` with MAVERICK_TEST_GPU set to hardware and MAVERICK_RENDERER_DIST pointing at the frozen installation's dist/render3d. The [diagnostic](../../packages/render3d/test/render-parts.mjs) uses the same 1080p camera, assets, motion times and 60 warmup frames as morph-cost. It times one in twelve draws per frame, rotating through all slots over 120 frames. The four image hashes matched the control and the index counts times instances reproduced both full triangle counts.

[All 156 draws](f1-parts-019.csv) have ten GPU samples each. Body skin, top and swimwear together accounted for 9.49 ms of 14.89 ms in mixed and 10.30 ms of 16.23 ms in repeated when summing draw medians. Body alone took 6.25 ms in repeated. Timers affect scheduling and these sums exclude work outside draws. They identify the most expensive parts and cannot establish p95 acceptance.

### F1 trailing morph channels

The first trial read only through the last active channel among poses supplied on the first preparation. It checked every new pose row before drawing and switched permanently to all channels on the first newly active weight. The direct viewport digest matched all 720 reference frames. Draw medians for the body fell from 5.815 to 5.342 ms mixed and from 6.253 to 5.265 ms repeated. Whole-frame GPU p95 in the diagnostic varied from 13.66 to 15.59 ms mixed and from 16.00 to 17.35 ms repeated. The first packed trial (739,374 bytes) failed the 12-character motion and allocation guard. Do not use that archive. The follow-up retains at least one channel so the shader still binds its morph texture on a completely neutral starting pose. Local logs use the prefixes partCosts, partPrefix, prefixMorph, prefixPixels, prefixGate and prefixBound.

The [revised 739,365-byte trial](f1-prefix-019.json) passed the 12-character guard, verified all 72 images and completed 3,600 timed frames on the original reference hardware. Each launch had a median idle interval of 8.3 ms. All cases met p99. All missed p95. The earlier isolated mixed pass was lost, so both shader experiments were reverted. The diagnostic remains available. Raw data and rejected candidate are under `.artifacts/prefixBound019`.

| Mode | Cast | p95 ms | p99 ms | GPU p95 ms | Frames over 16.67 ms by launch |
|---|---|---:|---:|---:|---|
| Isolated | Mixed | 18.2 | 22.5 | 15.87 | 2, 4, 71 |
| Isolated | Repeated | 18.1 | 19.4 | 15.87 | 8, 193, 3 |
| Shared | Mixed | 19.0 | 23.8 | 16.57 | 17, 82, 13 |
| Shared | Repeated | 17.8 | 18.7 | 15.60 | 74, 87, 0 |

Individual launches diverged sharply even with stable idle intervals. For example, the second isolated repeated run accounts for 193 of its 204 misses. Retain every launch. Inspect sustained CPU and GPU contention alongside the next materially different renderer trial before attributing long frames to a particular draw.

### Frame timing and GPU work

[Timing offsets](f1-lag-019.csv) compare 24 sequences of 300 consecutive frames from the unlocked frozen run and the rejected prefix experiment. Revisions 60 through 359 matched in every sequence. For each offset from −4 through +4, pair interval i with GPU time or submission time at i plus the offset within that sequence. Drop unavailable pairs. Compute Pearson correlation within each sequence and report the median across sequences. Repeat with first differences, omitting any difference with a missing endpoint.

Median correlation was highest for GPU time three frames earlier (0.758), compared with 0.535 for GPU time in the same frame and 0.328 for current submission time. Frame-to-frame changes also peaked at −3 for GPU (0.554 versus 0.045 at zero). This is consistent with queued rendering. It does not identify which other workloads may have competed for the GPU. No offset or adjustment applies to acceptance.

A sequential shader trial accumulated position and normal contributions before reading the next joint. All four sample hashes matched across the four launches. Control GPU p95 was 16.16 / 16.62 and 16.54 / 16.29 ms (mixed / repeated). Trial runs measured 13.20 / 16.51 and 16.24 / 14.01 ms. In the separate draw profile the sum of median body, top and swimwear times was 9.26 ms mixed versus 8.33 ms control, and 9.30 ms repeated versus 9.70 ms control. The mixed regression persisted relative to unchanged single-joint parts. Reverted. Local logs use streamJoint and partsJoint.

A second trial encoded which parts had a nonzero morph weight in a spare instance attribute component. It skipped weight reads and shape evaluation only for inactive parts, leaving all draws in place. Controls measured 16.51 / 13.92 and 13.27 / 13.84 ms GPU p95. Trials measured 15.69 / 16.97 and 15.64 / 16.06 ms. All sampled images matched. Repeated draws regressed in both comparisons. Restored the three staged modules against the frozen installation and passed all ten vertex and motion tests. Local logs use flagsJoint and flagsRestore.

### Local pose reuse

The [probe](../../packages/render3d/test/render-local-poses.mjs) now covers 360 frames per cast. It runs with the same settings as the parts diagnostic using `--render-suite=local-poses`. It observes existing placement objects inside the frozen package. A new placement means a newly populated pose row. Per-part counts distinguish the exact Float32 bits of every stored weight, including warmup. [Results](f1-local-poses-019.json) matched all four sampled image hashes.

In the original short diagnostic, after 60 warmup frames, 120 frames of 200 characters produced 24,000 pose visits per cast. Mixed used 120 new Rowan and 120 new Amara rows. Repeated used 120 new Rowan rows. The other 99% and 99.5% of visits respectively reused resident pose inputs. This measures potential reuse before skinning. It does not permit reuse of final world positions or establish a speedup.

Keeping one RGBA32F position for every vertex of body skin, top and swimwear per distinct observed weight vector would take 126.74 MiB mixed and 63.43 MiB repeated. Both exceed the proposed cap. [The proposed experiment](../adr/0064-local-pose-cache.md) would store only affected vertices for live poses.

### Full pose window

The [360-frame trace](f1-pose-window-019.json) includes 60 warmup and 300 observed frames for each cast. Both casts retained their full triangle counts, 104 and 52 grouped draws respectively, and all four sampled images. The probe reads existing pose identities and the original position deltas. It creates no extra render target. It measures reuse opportunities only.

| Cast and asset | Visits after warmup | New rows | Reused after one frame | Reused after two frames | Slot replacements over 360 frames |
|---|---:|---:|---:|---:|---:|
| Mixed Rowan | 30,000 | 300 | 0 | 29,700 | 46 |
| Mixed Amara | 30,000 | 300 | 0 | 29,700 | 46 |
| Repeated Rowan | 60,000 | 300 | 59,700 | 0 | 47 |

A single-frame history would miss every mixed reuse opportunity. A two-frame history for mixed and one frame for repeated reached a peak of 200 rows per asset. Counts of affected vertices match [the proposed memory estimate](../adr/0064-local-pose-cache.md#capacity-check-before-implementation). The approved implementation passed [G051 in 0.18.0](full-detail-018.md#local-shape-cache). The cap covers allocated cache payload. Driver overhead was not measured.
