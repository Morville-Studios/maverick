# Maverick 0.19.0 evidence

[Ledger](../engineering/tasks/MAV-151.md) · [0.18 local baseline](frozen-018.json). Incremental checks below precede combined acceptance. [G051 and F1 passed in the revised 0.18 archive](full-detail-018.md#local-shape-cache). The earlier trials below are historical.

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

## Remaining sign-offs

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
