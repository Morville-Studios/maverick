# Maverick product roadmap

**2 January 2027 · Windows freeze.** All eight groups below remain in scope but development is parked. [Ultron handoff](HANDOFF-200.md#ultron-checkpoint) and [checkpoint ledger](engineering/tasks/MAV-166.md#ultron-freeze) take precedence over earlier activation notes. No stable 2.0 qualification. Next on Ubuntu is baseline reproduction, then M14-01 before any new capability.

All eight M14 groups are active for the 2.0.0 candidate. See [the delivery ledger](engineering/tasks/MAV-166.md) for local results and outstanding checks. The 1.4.0 headings retain the original planning references. No publication or partner upgrades are included.

[Current 1.4 audio scope](engineering/tasks/M14-consumers.md#shared-audio) · M14-AUDIO-01 includes SC-MAV-AUDIO-01 and CIN-AUDIO-01 AU1–AU8 now, including the previously described loop regions. No deferred 2.0 audio milestone. The breaking renderer determines the package major. [Native rendering](engineering/tasks/M14-consumers.md#strict-native-rendering) includes the IDE and MCP workflow.

[Consumer acceptance ledger](engineering/tasks/M14-consumers.md) · M14-01 covers GPU, UI, lifecycle and diagnostics. M14-03 covers prismatic materials. M14-08 covers audio, packaging and cross-product verification. The owner activated these items independently of the other planned work.

**Forward-only renderer cutover (owner-directed, mandatory next milestone M14-01):** [ADR-0041 update](adr/0041-unified-renderer.md#forward-only-rendering-decision-31-december-2026). Remove legacy live Canvas 2D and cross-renderer full-frame blits; migrate downstream intentionally. Plan with versioned migration and acceptance evidence. The breaking candidate is 2.0.0. Preserve M14 IDs and the published 1.x baselines.

## 1.4.0 · Eight planned milestones

**M14-GPU-01 active · 31 December 2026.** [Acceptance criteria and carryover register](SPEC-1.4.0.md) · [MAV-166 execution ledger](engineering/tasks/MAV-166.md). The [migration ledger and Cinemo follow-up](engineering/tasks/M14-GPU-01.md) track candidate evidence. No partner adoption or publication authorized. Preserve the [1.3.1 evidence](benchmarks/patch131.md) and original limits. Of 26 engineering outcomes, 24 passed. R13-02 and R13-04 move to M14-01. Keep R13-08 and R13-09 as regression controls.

| ID | Outcome | Primary acceptance record |
| --- | --- | --- |
| M14-01 | Unify GPU rendering first. Finish preview stability, camera transitions and six-actor performance | [R13-02, R13-04 and Round413](SPEC-1.4.0.md#m14-01) |
| M14-02 | Native ink, comic shading and optional asset guidance | [INK-01–04, INK-06](SPEC-1.4.0.md#m14-02) |
| M14-03 | Aligned editable layers, print capture and reusable surface output | [INK-05, INK-07 and SC-MAV-PRISM-01](SPEC-1.4.0.md#m14-03) |
| M14-04 | Stable animated illustration, repeat capture and recovery | [INK-08 and Jacket-34](SPEC-1.4.0.md#m14-04) |
| M14-05 | Composable motion, constraints, writer diagnostics and captured performance | [CIN-MOTION-01 and SLW-05](SPEC-1.4.0.md#m14-05) |
| M14-06 | Root motion, ground contact and terminal joint limits | [SLW-04 and CF-MAV-ANKLE-01](SPEC-1.4.0.md#m14-06) |
| M14-07 | Synchronized stereo and VR180 rendering | [VR-SEAT-01 engine qualification](SPEC-1.4.0.md#m14-07) |
| M14-08 | Concert regressions, efficiency, package and consumer evidence | [M1–M7, INK-09–10 and external checks](SPEC-1.4.0.md#m14-08) |

Cinemo 0.4.0 priorities 1–7 map in order to M14-02 through M14-08. Keep the illustration work under [MAV-165](engineering/tasks/MAV-165.md) and the original [Ink02 evidence](benchmarks/ink02.md). The [external register](SPEC-1.4.0.md#external-evidence) distinguishes engine work from producer inputs, device testing, visual decisions and downstream adoption.

## 1.3.0 · Release qualification plan

**Historical baseline.** The [26 acceptance criteria](SPEC-1.3.0.md) retain all 20 original outcomes. The [1.2.1 feedback index](engineering/tasks/MAV-164.md#feedback-index) identifies eight strengthened checks and five additions. The owner added R13-26 separately. Preserve prior passes and separate hardware and visual approval.

| Priority | IDs | Milestone outcome |
| --- | --- | --- |
| 1 | R13-01–06 | Account for shader compilation and full transition cost, isolate the frame-time miss, measure combined rendering and resource lifetime, and verify all nine graphics settings. |
| 2 | R13-07–12 | Validate motion bounds, reproduce hair and skin reports, and verify facial playback, rig compatibility and independent characters. |
| 3 | R13-13–16 | Verify immersive recovery and workload, validate frozen Device Score predictions on held-out hardware and measure the effect of graphics settings. |
| 4 | R13-17–20 | Protect browser regressions in CI, showcase verified features in existing demos, reconcile versions and record all three consumer reviews. |
| 5 | R13-21–25 | Resolve baked channel ownership, eliminate unused bundle code, restore painted terrain and traffic, and support revision-aware menus. |
| 6 | R13-26 | Verify controller access to the player menu, navigation, remapping and safe return to gameplay. |

## 1.3.0 · Concert V1 runtime requests

[MAV-163 · Implementation milestones and comparison gates](engineering/tasks/MAV-163.md) · [1.3.0 handoff](HANDOFF-130.md) · [Initial reproduction](CONCERT-RUNTIME.md)

The local candidate implements M1 local atmosphere, M2 illuminated surfaces, M3 moving hair, M4 contact shadows and skin controls, M5 authored pose limits, M6 region contact and M7 camera feeds and diagnostics. Review the [measured costs](benchmarks/camera13.md) separately from visual signoff. Preserve the original CF12 checks and their cross-rig requirements. See [approved camera limits](adr/0089-camera-atmosphere.md).

**1.2.0 release review** · 71 of the original 79 checks verified, including registry installation of 1.2.1. Track the [eight remaining external checks](EXTERNAL-120.md) separately from package readiness and the supplemental character review below.

## 1.2.0 · Character fidelity

[MAV-161](engineering/tasks/MAV-161.md) added eight checks to the original 79. [M14-08](SPEC-1.4.0.md#m14-08) carries their remaining evidence under the same IDs. Start with brief speech contacts and hair repeatability, then isolate skin and lighting, skeletal and garment deformation, temporal consistency and cost. Require Celia Leung, LuNYX, Berry and independent rigs. Only change shared behavior after reproducing a deviation from authored output.

## Cinemo hair coverage investigation

See also the [skin response comparison](#cinemo-skin-response).

CF12-02 / R13-08. Cinemo supplied the recovered input on 29 December 2026. [Matched results and presentation guidance](benchmarks/coverage13.md) distinguish compositing from raw engine capture. Keep the production fallback pending the remaining exact-repeat and silhouette checks.

Cinemo used resolvePortrait3D with a quality hair portrait, linear UV0 coverage and flow maps and tapered closed locks. With partial coverage at the tips, returning from 7.4 s to 1.3 s changed 141 color channel values in a 480 × 576 crop at 1920 × 1080. Solid opacity with the same depth, root gradient, strand IDs and flow passed six repeat comparisons. The released Studio profile uses the solid fallback. A partial coverage variant is required to test the observation.

Use a minimal authorized fixture. The consumer reference is Cinemo_samples/studies/renderTour/hairSeek.mjs with the Studio groom. On WebGL2 sample 0, 1/24, 1.3, 7.4, 1.3, 7.4, 1.3, 1.3, 0 and 1/24 seconds. Fix lighting, camera, exposure, pose and reset history on discontinuities. Compare both variants separately. Record the asset and package versions, GPU, driver, effective settings, history state and crop diffs. Check existing sampling and reset controls before assigning a renderer fault.

Acceptance requires six matching repeated crops per variant while preserving the partial tip silhouette. Document the supported reset and sampling behavior or capture a minimal failing case for further investigation. Retain the consumer fallback until matched verification. Avatarium owns the fringe geometry. Cinemo owns speech intensity and timing. This observation makes no claim about facial playback.

## Cinemo skin response

**Celia fitted asset playback check remains open.** The Drape GLB (SHA-256 prefix 3563c12929ce) still shows a pinched inner elbow and round outer bend in the clasp. The skirt has an external fit correction. No playback fault has been isolated. Avatarium owns the authored shape, weights and cloth. Check the current and replacement exports separately against their own validated source frames.

On published 1.1.0 WebGL2 use the same GLB, clip, camera, lights and 1920 × 1080 output at 19.625 s and 24 s in the tour. Record clip-local times and blends. Compare continuous playback, direct seek and reverse seek. Use evaluatePose3D to check channel writers. Compare wrist and elbow transforms, exported corrective weights where present, the shaded bend and skirt silhouette with the reference. Check baked channels have one writer. If the discrepancy follows lighting alone, isolate the skin profile separately.

Pass when the validated export reproduces its pose, folds and surface shading consistently within the recorded comparison tolerance. If playback diverges, retain a minimal authorized fixture, expected and actual frames, asset hash, package version, camera and device details. If the same defect is present in the source, return it to Avatarium. Keep the current public package and previous project available for rollback.

Cinemo selected the exported skin maps at roughness 0.62 with Studio lighting for the Drape cut. The comparison at 1.3 s shows the earlier lighter complexion. Both the light override and skin profile changed. Isolate those settings in the renderer fixture before drawing conclusions about either contribution.

CF12-03 extends V11-07 coverage. No renderer defect established. In Cinemo's Maverick 1.1.0 WebGL2 tour, enabling quality skin on bodySkin with scattering 0.46, thickness 0.38 and default gloss produced a darker face and brighter shoulder highlights than the same fitted GLB with only hair profiled. Skin had existing albedo, tangent normal and metallic-roughness maps with roughness factor 0.62. The reference geometry 353f31d150c7, UVs, camera, motion and hair profile were fixed. See the external renderTour/armReview.mjs comparison at 1.3 and 17.71 s, 1920 × 1080. Recreate the initial skin values explicitly when using the finished project.

Please document and test how the source roughness texture, skin gloss, layer roughness and scattering combine when switching between source PBR and quality portraits. Compare skin off, skin on at default gloss, then gloss alone and the roughness layer separately at fixed exposure, camera and light. Capture highlight and midtone crops through a turn and reverse seek. Check unchanged hair and a second scene using the same model. Require repeatable frames, independent actor settings and a documented material response. Geometry and elbow corrective authoring stay with Avatarium.

The earlier Arms cut uses gloss 0.018, scattering 0.64, thickness 0.44 and a roughness 0.76 layer at strength 0.72. Cinemo also adjusted fill and key light for the final shot. That final comparison cannot isolate a shader change. Keep the original PBR and hair-only project for rollback. No engine change or dependency update requested for this cut.

## Release evidence

**Character preparation** · [FIX12-02 passed both loading orders](benchmarks/runtime-options12.md#packed-character-preparation) with 756 matching image comparisons. See [when to enable it](HANDOFF-120.md#preparing-character-scenes) and the temporary shader memory cost.

**Moving tabletop** · The [1.0.0 measurements](benchmarks/evidence-019.md#stable-release-candidate) exceeded the original frame budget. The [1.2.0 candidate](benchmarks/table12.json) passed all five 1080p runs at the unchanged 16.67/25 ms limits and matched six reflection frames. Other device and scene qualifications remain separate.

[1.0.0 package verification](benchmarks/evidence-019.md#stable-release-candidate) · SPEC-019 and all requirement IDs remain unchanged.

**G117–G124 passed 8/8 local checks** in the [expanded candidate](benchmarks/evidence-019.md#expanded-0190-candidate). Timings, operator review and peer comparisons are tracked separately.

[Owner-approved ten-engine extension G117–G124](COMPETITOR-REVIEW-019.md) adds eight browser outcomes to 1.0.0. Keep the original denominators and exclusions unchanged.

[Additional browser requirements G112–G116 and reopened defects](COMPETITOR-REVIEW-018.md) extend the original 104 browser requirements to 109. The seven excluded platform items stay separate.

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

This is the current cross-product delivery plan for Maverick. It replaces the old version-based modernization backlog, retained as [historical context](ROADMAP-modernization-history.md). The historical document is not a work queue or evidence of current status. Detailed contracts and task records remain authoritative for their own acceptance criteria; this roadmap coordinates their order and dependencies.

## Current priorities

The [1.3.0 milestone ledger](engineering/tasks/MAV-164.md) is the current plan. The release sections below preserve their own acceptance criteria and evidence.

### 1.2.0 · Runtime efficiency, game compatibility and facial playback

**The original 79 checks and [eight character checks](engineering/tasks/MAV-161.md) require evidence.** Preserve the 76 existing checks and three automated playtest checks. Capture the untouched baseline first. Commit, push and release remain with the owner. Preserve the published 1.1.0 release and its outstanding qualifications.

**Record the current TypeScript game before changing it.** Repeat the identical workload after each optimization. Keep optimized TypeScript as the comparison for Rust or WebAssembly so a better algorithm or extra workers cannot be mistaken for a language gain. [Permanent rules and evidence template](adr/0069-runtime-efficiency.md)

| Order | Milestones | Outcome |
| --- | --- | --- |
| 1 | PERF-01, PERF-14 | Establish repeatable CPU, GPU, memory, startup and frame baselines and regression gates. |
| 2 | DS12-01–DS12-03 | Report device capabilities, benchmark a game's demanding scenarios and generate calibrated minimum and recommended requirements. |
| 3 | PERF-02–PERF-04 | Combine object APIs with efficient storage, evaluate parallel jobs and compare selected WASM kernels against TypeScript. |
| 4 | PERF-05–PERF-08, PERF-10–PERF-12 | Evaluate GPU work, compression, streaming, VR, shader reuse, browser services and reconstruction individually. |
| 5 | PERF-09, DS12-04–DS12-06 | Compare scores before download, suggest settings, support optional report reuse and verify recommendations against actual games. |
| 6 | PERF-13, PERF-14 | Verify optional delivery, installed consumers, matched results, decisions and rollback. |

[Detailed checks](SPEC-1.2.0.md#runtime-efficiency) · [Developer benchmark and automatic compatibility](SPEC-1.2.0.md#game-benchmark-and-device-compatibility) · [MAV-159 work order](engineering/tasks/MAV-159.md)

**Additional milestones** · [Combined execution order](engineering/tasks/MAV-159.md#work-order-after-authorization). The specification owns each criterion once. Shared scenarios supply evidence to multiple checks.

| Additional checks | Count | Outcome |
| --- | ---: | --- |
| [FIX12-01–FIX12-08](SPEC-1.2.0.md#historical-fixes-and-acceptance) | 8 | Reproduce prior misses and preserve external qualification gates. |
| [RT12-01–RT12-05](SPEC-1.2.0.md#runtime-scheduling) | 5 | Allocate frame time, prioritize work and diagnose slowdowns. |
| [DS12-07–DS12-11](SPEC-1.2.0.md#device-scoring-extensions) | 5 | Validate timing, memory, confidence, sustained play and grade changes. |
| [WORLD12-01–WORLD12-05](SPEC-1.2.0.md#large-worlds-and-simulation) | 5 | Verify relevance, streaming, incremental navigation, sleeping and precision. |
| [RENDER12-01–RENDER12-06](SPEC-1.2.0.md#rendering-scalability) | 6 | Control shader variants, sharing, residency, lighting, overdraw and upgrades. |
| [LIFE12-01–LIFE12-06](SPEC-1.2.0.md#browser-lifecycle-and-reliability) | 6 | Protect sessions, downloads, updates and saves through interruptions. |
| [DEV12-01–DEV12-05](SPEC-1.2.0.md#developer-diagnostics) | 5 | Expose reusable audits, reports, budgets and version comparisons. |
| [REL12-01–REL12-05](SPEC-1.2.0.md#release-engineering) | 5 | Check documentation, commit contents, archives, size and browsers. |
| [INTEGRATION12-01–INTEGRATION12-03](SPEC-1.2.0.md#consumer-integration) | 3 | Configure initial graphics preferences, restore Room simulation state and bind character looks and tiers through Room data. |
| [INTEGRATION12-04–INTEGRATION12-06](SPEC-1.2.0.md#consumer-integration) | 3 | Verify moving close-up shadows, conservative motion bounds and interrupted camera capture. |
| [QA12-01–QA12-03](SPEC-1.2.0.md#scenario-debugging-and-automated-playtests) | 3 | Replay recorded controls through the running game, confirm each attempted step and report precisely which ticks were checked. |

[Consumer feedback and ownership](engineering/tasks/MAV-159.md#feedback-intake) maps the remaining requests into existing checks. Retain a single benchmark contract for the CLI and IDE.

The five facial playback checks can proceed independently after authorization. Freeze their fixture before changing playback. Keep any functional changes identical on both sides of a performance comparison.

| ID | Outcome |
| --- | --- |
| F12-01 | Control identically named facial shapes independently on skin, teeth and tongue. |
| F12-02 | Remap playback channels per mesh while preserving the original GLB. |
| F12-03 | Extend existing additive animation and masks to individual meshes. |
| F12-04 | Inspect final weights, their sources and conflicting overrides. |
| F12-05 | Verify deformation, simultaneous animation and repeatable seeking in the installed package. |

[Acceptance criteria and Cinemo migration](SPEC-1.2.0.md) · [Implementation hold and task order](engineering/tasks/MAV-158.md)

### 1.1.0 · Character rendering, adaptive delivery and browser games

[Device Score](DEVICE-SCORE.md) · [MAV-156](engineering/tasks/MAV-156.md) adds DS-01 through DS-04. Test CPU, graphics and memory separately on desktop and in VR, compare against game requirements and warn without blocking play. Keep hardware qualification separate.

**Rendering implemented, acceptance in progress.** The [seven rendering milestones](SPEC-1.1.0.md#character-rendering) are required for 1.1.0. The previous candidate review covers the earlier scope only. See [execution order and evidence](engineering/tasks/MAV-155.md).

- **V11-01 · Hair rendering** — Use authored hair direction, depth, strand ID, root and opacity maps for fine edges, layered reflections, scalp coverage and self-shadowing.
- **V11-02 · Skin rendering** — Add light scattering, thickness and transmission, pore detail, regional roughness, layered highlights and expression-driven wrinkles across face and body.
- **V11-03 · Eyes and facial surfaces** — Render corneal reflection and refraction, iris depth, eye moisture, tear lines, lashes, lips, mouth and contact shadows.
- **V11-04 · Material layers** — Blend imported masks, surface detail and normals. Animate parameters and preserve realistic, cel and anime looks.
- **V11-05 · Adaptive rendering and simulation** — Scale shading, shadow and secondary motion costs independently of geometry and display resolution. Protect the focused actor.
- **V11-06 · Shader preparation** — Prepare first-visible materials before drawing, queue optional variants and measure first-use stalls separately from downloads.
- **V11-07 · Visual acceptance** — Compare repeatable Celia portraits, motion and crowds across profiles, devices and supported backends. [Complete the gameplay visual checks](benchmarks/portrait11.md#gameplay-comparison). Record owner review separately.

[Cinemo R01–R09](engineering/tasks/MAV-153.md) add nine engine checks after the original thirteen.

[1.1.0 candidate guide](HANDOFF-110.md) · [13 original acceptance checks](SPEC-1.1.0.md) · [Results and outstanding device work](engineering/tasks/MAV-152.md). Town starts with Celia’s distant model and keeps the original comparison separate.

- **B11-01–04** retain staged asset delivery and scoped repair, developer-defined browser-local save slots and optional storage adapters, normal/checkpoint/hardcore policy, optional or custom player menus and production debug exclusion. Preserve the packaging boundary.
- **B11-05–13** cover Avatarium manifests, device-aware selection, projected size and distance, progressive model and texture loading, shared residency, animation scheduling, graphics controls, standalone VR and an optional runtime fallback for third-party models. See the [ordered acceptance checks](SPEC-1.1.0.md#adaptive-character-delivery).

Keep the engine independent of the IDE and all sibling repositories. Retain the original 1.0 thresholds and evidence, including SDLC-018 and physical XR acceptance.

### 1.0.0 · Browser capabilities and XR quality

Follow [SPEC-019](SPEC-019.md) and [MAV-151](engineering/tasks/MAV-151.md) in order. A covers shared graphics and compute, B physics and navigation, C lighting, D scheduled simulation, E streaming, F the existing G051 and original PICO 4, and G independent package and comparison evidence. Carry every prior acceptance check forward.

0.18.0 passed 104/104 original browser requirements and all five additions locally. [G051 full-detail rendering](benchmarks/full-detail-018.md#local-shape-cache) met all four timing and image criteria. The seven exclusions and deferred matched competitor comparison remain separate. See the [candidate API guide](MAVERICK-018.md). The 0.16.0 separation and 0.17.0 local results remain the baseline.

#### Cinemo requests for 1.0.0

[Package guide](MAVERICK-019.md) · [Local results and external checks](benchmarks/evidence-019.md). All ten requests from Cinemo 0.2.0 are in the 1.0.0 roadmap. Cinemo reconfirmed M01 on published 0.18.1. See the [updated acceptance record](benchmarks/cinemo-019.md) for the revised checks. M02–M05 cover performance and integration. M06–M10 request capabilities or regression protection. Track these ten separately from the original [ledger](engineering/tasks/MAV-151.md#cinemo-planning-addendum) for separate reporting.

| Request | Priority | Roadmap ID | Existing work | Acceptance check |
|---|---|---|---|---|
| M01 · Indirect light | Critical | 019-C3 | C1, C2 | Reproduce the orange sphere and tabletop from frames 143–144. Compare indirect off, 48 and 128 samples at strength 4, and 128 at strength 1. Require continuous diffuse spill without arcs, highlight copies, shimmer, leaks or stale light across motion and cuts. Preserve direct lighting and material appearance. |
| M02 · First complete frame | High | 019-E3 | E1, E2, A4, `prepareFrameAsync` | Compare cold and warm medians and p95 with identical assets and cameras. Measure CPU preparation, texture uploads, shader compilation, GPU time where available and presentation separately. Improve startup with complete models, textures, lighting and shadows. Check multi-view reuse, delayed actors, cancellation and cleanup. Cinemo’s 4,616 ms upload and 7,212 ms host-inclusive presentation are context only. |
| M03 · Independent actors | High | 019-A6 | A4, F1, `batchActorSkins` | Report active submissions and fallback reasons. Compare batched and isolated timings in both orders and images across cameras, shadows and auxiliary passes. Vary poses, layer times, expressions, material overrides, transparent hair and joint attachments. Require independent state and compatible fallback. Preserve G051 without rerunning it as a new requirement. |
| M04 · Spatial audio routing | Medium | 019-G4 | `SoundMixer`, spatial voices | Route stereo to a caller-owned destination while playback continues. Verify left, center and right channel order, volume, movement, listener orientation and attenuation. Repeatedly connect and disconnect without duplicate output, context interception or `ScriptProcessorNode`. |
| M05 · Render pass definitions | Medium | 019-A8 | A4, G1, camera bank capture | Publish decoding rules and expected values for all seven passes. Verify near/far depth and linearization, normal space and packing, stable IDs, motion units and direction, color transfer, alpha conventions and transparency using a known-distance plane, moving object and translucent edge. |
| M06 · Resolved camera queries | High | 019-A7 | A4, `screenProjection3D`, `projectedDetail3D` | Require a rendered mark within one display pixel in both panels. Compare projected points, joints, rays, bounds, pixel size, depth, frustum clipping, partial visibility and occlusion against rendered panels. Cover animated and tracked cameras, physical lenses, both sensor fits, anamorphic squeeze, transitions and multiple resolutions. |
| M07 · Animated contacts | High | 019-B5 | B1, `raycast3D`, `castShape3D`, rig contacts | Check animated mesh and joint-proxy queries against known prop positions. Verify closest points, signed gaps and penetration, contact normals, sweeps between samples, actor and attachment exclusions, and deterministic arbitrary-time sampling. |
| M08 · Runtime constraints | High | 019-B6 | B1, `solveLimb3D`, `solveEffectors3D`, `layerPose3D` | Maintain end position and orientation during independent torso motion. Check pole targets, joint limits, world and object targets, weighted blending, smooth acquisition and release, and matching reverse seeks. |
| M09 · Animation diagnostics | Medium | 019-B7 | B6, pose layers and attachments | Use deliberately overlapping layers. Identify active layers, effective weights, masks, additive and override contributions and channel conflicts. Compare transforms before and after constraints, final pose and attachments. Diagnostics must leave independent clocks and sampled poses unchanged. |
| M10 · Frame determinism | Medium | 019-A9 | A4, C2, explicit previous samples | Document history requirements and initialization or reset controls per effect. Compare ordered, direct, reverse, interrupted and shuffled renders using equivalent prior samples. Check camera cuts and simultaneous views for contamination. Cinemo’s resolved export readback issue stays closed. |

Use small engine fixtures and public package examples. Record measurements, limitations, migration and any deprecations. Preserve public compatibility and image quality. Cinemo owns direction, production testing, editing, mixing and encoding. Avatarium owns rigs, fitted poses, garments and source animation. Neither repository is a runtime or test dependency.

### 0.18.0 — Production quality and competitive verification

**Browser games only · [local baseline frozen](benchmarks/frozen-018.json).** All [111 audit findings](ENGINE-GAPS-018.md) are accounted for in the [permanent G checklist](ENGINE-PARITY.md#browser-game-acceptance-checklist). The owner excluded section 12, G097–G103. With G112–G116 this gives 109 browser targets, including [four approved choices and five exclusions](SPEC-018.md#nine-owner-decisions). [ADR-0060](adr/0060-browser-runtime.md) records approval.

**In progress.** [Permanent checklist](ENGINE-PARITY.md) · [Measurable acceptance criteria](SPEC-018.md) · [Work order and evidence](engineering/tasks/MAV-150.md)

Preserve P01–P12 for browser use, including P09 browser startup and offline play. Retain P14–P34 and P36. [P13 matched runs](engineering/REFERENCE-018.md) are parked by owner direction. P35 and P37 are excluded with platform support. Maintain the P07 tiered gameplay pass separately from P16, the approved 16.67 ms p95 full-detail stress target.

**Review first** · [D1–D4](SPEC-018.md#nine-owner-decisions) cover selective shading, gameplay ray effects, GPU calculations and glTF extensions. D5–D9 need no further answer.

### 0.18.0 work by section

Every linked range is part of this roadmap. The [permanent checklist](ENGINE-PARITY.md#browser-game-acceptance-checklist) holds the individual tests and results. Section 12 is listed solely to prevent accidental reassignment.

| Section | Permanent IDs | Browser game outcome | Lead |
|---|---|---|---|
| 1 | [G001–G008](ENGINE-PARITY.md#g001-2d-and-tile-games) | 2D physics, sprite rigs, lighting, grid layouts, terrain tiles and navigation | 2D runtime |
| 2 | [G009–G018](ENGINE-PARITY.md#g009-3d-physics) | Shapes, queries, joint drives, vehicles, forces, destruction, water, platforms and endurance | Physics |
| 3 | [G019–G036](ENGINE-PARITY.md#g019-rendering) | Light, reflections, occlusion, temporal reconstruction, texture paging, decals, deformation, compute and recovery | Rendering |
| 4 | [G037–G044](ENGINE-PARITY.md#g037-worlds) | Geometry, streaming, terrain, vegetation, water, splines and modular grids | World runtime |
| 5 | [G045–G051](ENGINE-PARITY.md#g045-animation-and-crowds) | Matching, warping, IK, graphs, GPU poses, batching and full-detail timing | Animation |
| 6 | [G052–G057](ENGINE-PARITY.md#g052-particles) | Kernels, contacts, fields, children, trails and effect modules | Rendering |
| 7 | [G058–G067](ENGINE-PARITY.md#g058-ai-and-gameplay) | Navigation, tactics, senses, interactions, tags, abilities, entity processing and workers | Gameplay |
| 8 | [G068–G073](ENGINE-PARITY.md#g068-networking) | Browser transport, authority, permissions, relevance, recovery and endurance | Simulation |
| 9 | [G074–G080](ENGINE-PARITY.md#g074-audio) | Mixing, acoustics, routing and permission-aware input for games | Audio |
| 10 | [G081–G090](ENGINE-PARITY.md#g081-input-and-ui) | Controls, sensors, text, widgets, drag and drop and localization | Input and UI |
| 11 | [G091–G096](ENGINE-PARITY.md#g091-game-assets) | glTF, textures, trusted handlers, catalogs, web builds and optional content | Asset pipeline |
| 12 | [G097–G103](ENGINE-PARITY.md#g097-platform-support) | Excluded in full, including AR, hardware certification and platform lifecycle | Excluded |
| 13 | [G104–G108](ENGINE-PARITY.md#g104-profiling-and-tooling) | Allocation, frame and worker diagnostics, extension lifetime and game iteration | Tooling |
| 14 | [G109–G111](ENGINE-PARITY.md#g109-cameras-and-prefabs) | Group framing, camera priority and prefab inheritance | Scene runtime |
| 15 | [G112–G116](ENGINE-PARITY.md#g112-additional-browser-requirements) | Shape sweeps, game speed, local multiplayer, input contexts and projection | Runtime |

Use P14–P15 measurement controls. Use [MAV-150](engineering/tasks/MAV-150.md) for dependencies, regression and package review. No separate native, Steam, AR, XR or hardware program is scheduled.

### 0.16.0 — Engine and IDE separation

**Verified locally.** Maverick is an AI-first, web-native engine. A game must be possible from documented APIs, structured files and command-line tools alone. Maverick IDE is an independent consumer of the published package. Humans can open, refine, debug and export those games with the existing Studios. Games, Avatarium and Cinemo never require the IDE.

The independent IDE and headless games passed against the same archive before removal. Final checks reproduced the archive and all 79 game export files. Publication and downstream adoption are separate.

[Migration guide](MAVERICK-016.md) · [Verification record](engineering/SEPARATION-016.md) · [Eight acceptance checks](SPEC-016.md) · [MAV-148](engineering/tasks/MAV-148.md)

### 0.17.0 — Runtime completion, performance and reliability

**Historical 0.17.0 results · AC1–AC19 verified locally.** The original eight pillars remain in scope. [Ten additional requirements](SPEC-017.md#expanded-0170-requirements) cover dynamic global illumination, virtualized geometry, large-scale rendering and crowds, advanced physics, shader programming, open worlds, multiplayer synchronization, PC and mobile delivery with Steam preparation for Windows and Linux, GPU simulation and production profiling. The [earlier results](engineering/RUNTIME-017.md#disposition) cover the first pass only. See [results and limitations](engineering/EXPANDED-017.md) for the expanded archive.

| Work | Required outcome |
|---|---|
| Existing features and defects | Account for every public capability and older open item. Reproduce, correct and retest engine defects across 2D, isometric, 3D, mixed scenes and XR. |
| Rendering and playback | Actor reflections, draw recovery, camera startup timings, repeated actors and joint-specific clip playback. Preserve isolated materials and authored looks. |
| Game development | Physics and navigation, reusable game behaviors, asset decoding and streaming, programmable materials and a documented comparison with five engines. |
| Proof | Play a complete multi-area mission from a clean package install. Compare old games, measured performance and optional imports. Publish a feature-by-feature result and list every outstanding issue. |

[All eight approved pillars](SPEC-017.md#approved-additions) include collision queries and constraints, character movement and animation, NPCs, rendering, cameras and 3D audio, world streaming, data-driven gameplay, replay, diagnostics and accessibility.

[Runtime guide](MAVERICK-017.md) · [Game example](../examples/mission/README.md) · [Verification](engineering/EXPANDED-017.md) · [Detailed scope and acceptance](SPEC-017.md) · [Delivery sequence and issue tracking](engineering/tasks/MAV-149.md) · [External testing](EXTERNAL-TESTING.md)

## After 1.0.0

[Character rendering interoperability](NEXT-CHARACTER-QUALITY.md) records proposed work with Avatarium and Cinemo. No version is assigned. These items are outside the 1.0.0 acceptance criteria.

## Prior milestones and workstream references

## 0.14.0 — released

**Avatarium and Cinemo come first.** Both teams supplied feedback on the published 0.13.0 package. The owner authorized implementation and verification. Git commits, pushes and publication remain with the owner.

1. **Shared runtime** — prioritize first draw, frame pacing, material rendering, pose playback, generic collision queries and scene resource use. Keep Avatarium fitting and cloth work with its owner. See [the API review and migration proposal](adr/0054-garment-ownership.md).
2. **Cinemo** — prove which local implementations can use existing APIs, then address startup and preview pacing, focus and glass, hair highlights, graphics and video, attachments and particle timing.
3. **Original game and platform work** — retain VR reliability, Town Square, interactive object physics, multilevel navigation, crowds, character playback, asset compression and WebGPU evaluation.
4. **Verification and delivery** — verify editor, accessibility, browser, performance and isolated candidate archive behavior. Track [physical hardware and operator tests](EXTERNAL-TESTING.md) separately. Avatarium and Cinemo each own adoption after release. Reconcile documentation, package verification and release readiness.

**Local results.** [Avatarium](AVATARIUM-014.md) matched all 540 corrected poses across cold and prepared runs. Avatarium retains editing cadence, garment correction time and shape parity checks. [Cinemo](CINEMO-014.md) matched all 20 exported films. Opening preparation improved startup on this PC. The [timer comparison](CINEMO-PREVIEW-014.md#0140-candidate-retest--165) found no consistent benefit from an earlier wake. The [standalone comparison player](CINEMO-014.md#comparison-player-cancellation) still needs a Cinemo fix. [Device and platform verification](EXTERNAL-TESTING.md) remains separate.

**Performance evidence.** See [startup and playback](CINEMO-PREVIEW-014.md) and the 200-actor scene. Compare first visible frame, warm frame times, draw calls, distinct pose evaluations and resource disposal at fixed resolution and image quality. Separate GPU readback from ordinary frame presentation. Keep existing rendering defaults. Treat garment fitting time and movie encoding as host measurements.

See the [full and reduced production measurements](benchmarks/production-014.md) for desktop crowd, pose and capture costs.

The [milestone specification](SPEC-014.md) preserves all seven original acceptance sections. [MAV-146](engineering/tasks/MAV-146.md) lists execution order, dependencies and evidence. Hardware observations and post-release adoption are recorded separately.

## 0.15.0 — Rendering optimization and hardware scalability

**Local candidate tested.** See [results and limits](benchmarks/production-015.md). See the [candidate guide](MAVERICK-015.md) for public APIs and adoption boundaries.

The [Avatarium runtime requests](SPEC-015-AVATARIUM.md) take priority. After pinning the published 0.14.0 baseline, start with **M15-01 through M15-03** for reliable rest and wake-up, nearest live collider selection and inspection opacity per part. Next address **M15-04 through M15-06** for worker-safe physics imports, local pose blending and optional scene reflections. Investigate the Cel warning and shared material stall (M15-07 and M15-08) without assuming an engine defect. Scheduled one-shot playback (M15-09) is lower priority.

The [Cinemo rendering requests](SPEC-015-CINEMO.md) add five priorities in order. Resolve shared-material image differences, make overlapping translucent particles seek consistently, prepare the actual camera views asynchronously with cancellation, support predictable clip registration and measure sustained rendering performance without losing quality. Preserve Avatarium's first batch above. No Cinemo workaround is cleared for removal yet.

Keep all nine original performance stages. Use the same measurements and engine fixtures where they overlap. Product adoption and full editor or film tests stay with the consuming teams.

1. Establish real-scene baselines, browser capabilities, recovery and optional module boundaries.
2. Make visibility safe for animated models, multiple cameras, VR, shadows and reflections. Extend existing detail selection and evaluate occlusion and world chunks.
3. Budget visual animation, texture and material work, lighting, shadows and effects. Preserve gameplay, input and deterministic physics.
4. Add Performance, Balanced, Quality and Auto profiles with game controls and independent final-quality capture.
5. Verify improvements on matched real workloads and report hardware gaps, including physical PICO 4, separately.

See [SPEC-015](SPEC-015.md) for the current capability review, dependencies, risks and measurable acceptance criteria. [MAV-147](engineering/tasks/MAV-147.md) tracks the nine stages.

## 0.13.0 shared playback and rendering

**Implemented and tested locally.** The engine passed the matched fall, character and video comparisons. Strict timing and Avatarium wardrobe checks remain open for migration. Publication and registry checks follow owner release. See the [comparison record and migration advice](MAV-145-RESULTS.md). [MAV-145](engineering/tasks/MAV-145.md) tracks the work after the current 0.12.x changes. The earlier release checks below remain open on their own terms.

1. Use published **0.12.0** as the comparison baseline. Retain both teams' findings and [record which builds the evidence covers](engineering/tasks/MAV-145.md#version-evidence). Separate asset problems and application settings from missing engine behavior.
2. Start the [Avatarium comparisons](AVATARIUM-RUNTIME-PLAN.md) with Blender exports, then fix runtime impact, fall and playback defects. Route clothing fit to Avatarium.
3. In parallel, start the [Cinemo comparisons](CINEMO-RENDERING-PLAN.md) with light, color and focus. Then test camera moves, effects across cuts and sharp graphics during motion blur.
4. Prove the same poses, contacts and frames survive seeking, baking, equipment changes and reuse in games. Recommend migration separately for each behavior after a published package passes.

This milestone extends the existing character, viewport and cinematic workstreams. [Product ownership](adr/0043-product-ownership.md) stays unchanged.

## 0.12.0 repository work

**Required before sign-off.** The [0.12.0 verification record](RELEASE-012-QA.md) tracks editor and debugging workflows, accessibility across browsers, physical mobile, controller and VR use, and production performance and assets. These are release requirements even when the test needs hardware.

[Usage and migration](MAVERICK-012.md) · [Local evidence](engineering/tasks/MAV-137.md) · [External testing](EXTERNAL-TESTING.md)

The code now includes stacked room surfaces and routing, Play statement inspection, keyboard access to Market, status announcements, prefitted character streaming, expression and contact tracks, cached physics replay, asset comparisons, atlas packing, viewport profiling, crowd detail overlays and camera capture at fractional rates. The sections below describe product goals and acceptance conditions. Host approvals, hardware results and platform testing stay open until verified independently. WebGL2 remains the renderer. No compressed asset decoder or WebGPU backend was selected.

## Game and scene loading

[MAV-117](engineering/tasks/MAV-117.md) implements a [five-second launch splash and asset readiness lifecycle](SPEC-LOADING.md) for games and scenes. [ADR-0034](adr/0034-loading.md) was approved. [Tutorial 19](tutorial/19-loading.html) runs the local SDK. The loading API shipped with 0.9.0.

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the [ownership decision and architecture review scale](adr/0043-product-ownership.md) for every task.

## Product and ownership

Maverick is a web-first engine and creator workspace for 2D, isometric 2.5D and 3D games. It must support visual, low-code creators and developers using TypeScript in the same project. Circus, Kung Fu, a Maverick-native management-game pilot and Office provide different acceptance workloads. Ekonomiya informs generic requirements; its migration and editor retirement happen later, and work on this plan does not change that repository.

Maverick also supplies reusable rendering, animation, physics and playback capabilities to Avatarium and Cinemo. Avatarium owns character and wardrobe authoring, fitting and character asset builds. Maverick owns engine runtime, shared rendering, simulation and game authoring. Cinemo owns directing, editing, voice production, encoding and production workflows. These products retain separate repositories, versioned dependencies and acceptance records. External Unity/Unreal import tests are character-package portability gates, not prerequisites for the basic Maverick or Avatarium renderer cutover.

**Owner-directed target:** extend the existing `SceneManager`; use Three.js for 2D, isometric and 3D on one visible canvas, one WebGL context, one renderer and one host clock per unified game view. Keep caller-owned and engine-managed mounting. [ADR-0041](adr/0041-unified-renderer.md) fixes the rendering and package decisions. Historical legacy drawing settings used the shared Three.js renderer; the [31 December owner decision](adr/0041-unified-renderer.md#forward-only-rendering-decision-31-december-2026) retires compatibility paths in the next milestone M14-01. Keep useful game functionality, not obsolete interfaces. Physics and schema decisions remain subject to review.

## 0.11.0 unified rendering

[ADR-0041](adr/0041-unified-renderer.md) records the owner’s selection of Three.js for all scenes. Install one package, @morvillestudios/maverick. In a mounted game, game.Viewport.Three provides the shared view and game.Viewport.draw3D(frame) draws a world on the same surface as the HUD. See the [migration guide](engineering/npm-release.md).

## 0.10.0 history

[MAV-131](engineering/tasks/MAV-131.md) adds 3D effects, terrain authoring, wearable motion, animation tools and sequence rendering. [MAV-119](engineering/tasks/MAV-119.md) tracks the candidate against the gates below. [Room Studio](ROOM-STUDIO.md) consumes Avatarium exports. Existing projects keep their default renderer. Hardware, external host approval, Steam and third-party import tests have separate acceptance gates.

## Evidence and status

The current engine has 2D and isometric game and managed-editor workflows with representative local authoring, browser and export evidence. Its 3D rendering tools and Office example provide animated actors, movement, box collision and flat-ground navigation. These are foundations, not a complete 3D editor or production character runtime. [FEATURES](FEATURES.md) describes observed capabilities; [IDE delivery](engineering/IDE-DELIVERY.md) records existing creator gates. The earlier renderer handoff passed local Linux checks on Node 20 and 22. See [MAV-112](engineering/tasks/MAV-112.md) for the scoped package checks. Fixture-dependent Avatarium and Office browser checks are not part of the fixture-free renderer CI job.

Status words refer to evidence, not intent: **implemented** requires working functionality, **verified** requires the task's recorded acceptance evidence, and **integrated** requires incorporation into the target branch. A planned feature is not complete because a demo or schema exists.

## Historical delivery order

[Local verification](engineering/tasks/MAV-113.md) covers the npm pair, Town Square desktop interactions, four exports, the synchronized camera fixture and Windows packaging. [MAV-115](engineering/tasks/MAV-115.md) adds a tested Cinemo integration in a separate working copy and the cinematic camera study. [MAV-116](engineering/tasks/MAV-116.md) extends the original camera study with cinematic finishing and sampled capture. Host adoption, physical qualification and Steam client verification remain open.

### 1. Publish one npm package

The [0.10.0 release](https://github.com/Morville-Studios/maverick/actions/runs/50743017228) published separate archives. [MAV-112](engineering/tasks/MAV-112.md) and [MAV-118](engineering/tasks/MAV-118.md) preserve the earlier distribution history. Starting with the 0.11.0 candidate, test one archive including /physics, /render3d, /production, /cinematic and /xr. After publication verify the exact version, latest tag, integrity and clean installation.

**Acceptance.** Start from a clean Avatarium checkout on a machine or isolated runner with no sibling Maverick repository, no local dependency paths or links and no `MAVERICK_ROOT`. Install the exact published engine version from npm. Check the lockfile and resolved module locations, launch Avatarium and render an existing actor through the pinned renderer. Record the checkout revision and load evidence. A local archive test leaves this step open. Cinemo will use the same registry and version-pinning process.

### 2. Ship VR Town Square as demo #5

Add **VR Town Square** to the Maverick demo gallery with a VR headset label, desktop preview and a playable HTTPS build. Offer **Enter VR** when the browser can start an immersive session. Keep the desktop preview available with a clear explanation when it cannot. Reuse the published Three.js renderer and existing Avatarium assets. Load WebXR only when opted in. Keep the Cinemo timeline adapter out of the demo.

- **Scene and interaction.** Three NPCs walk around the square. Selecting an NPC makes that NPC wave. Provide several clearly marked teleport destinations and one prop the player can pick up and release.
- **Controls and comfort.** Support left and right controllers with visible pointers and trigger selection. Include snap turning, recentering guidance and an obvious way to exit to the desktop preview. Explain how to fit the headset and what interpupillary distance (IPD) means for clarity. Direct players to the headset’s own adjustment controls.
- **Capability detection.** Use standard WebXR session and input capabilities. The two reference headsets below are test targets, never an allowlist. Where the browser exposes hand input, check visible hands, pointing, pinch selection and grabbing. Verify controller operation when hand input is absent or lost.

Record a separate on-device result for each row. Include build URL and revision, device software and browser versions, refresh rate, input availability, interaction results, frame-time measurements and outstanding issues. Mark unavailable hand input separately from a failed interaction. Only claim support for configurations verified on the device.

| Reference headset | Browser | Controllers and comfort | Hands | Frame pacing |
| --- | --- | --- | --- | --- |
| Original PICO 4 | Standalone browser, version unconfirmed | [Later owner test](RELEASE-012-QA.md) passed Light, Balanced and Compatibility. Full and Sharp exited. Controller interaction worked. Revised builds need retesting. | Hands disappeared in immersive mode and pinch failed. | Smooth tracking reported at 80%, timings unmeasured. |
| Quest 3 | Meta Quest Browser | Untested | Untested | Untested |

**Performance acceptance.** Compare frame times with the active headset refresh budget. Record spikes during head turns, NPC movement, selection and teleporting. If needed, try lower render scale and simpler shadows, rerun the same interactions and record the chosen settings. Check that labels, pointers, selection feedback, teleport targets and the exit remain easy to see.

### 3. Audit shipped code and assets after VR

Broader packaging cleanup follows the demo. WebXR stays opt-in from the start. Inspect production export files, emitted chunks, copied assets and runtime requests, including lazy loads. Keep a file inventory and repeatable regression check for each case.

| Export | Required result |
| --- | --- |
| Circus Charlie and Yie Ar Kung-Fu | Shared Three.js renderer without headset sessions, VR assets or actor models |
| Non-VR 3D game | Required 3D code and assets only, with no WebXR code or VR assets |
| VR Town Square | Only the 3D, VR and other features and assets the demo uses |

Apply the same rule to every optional feature. A feature that is disabled at runtime can still leave unused files in a shipped game.

### 4. Integrate Cinemo after VR and packaging cleanup

The [adapter](../examples/spatial/cinemo/README.md) builds a separate Cinemo editor against the pinned engine. Keep the engine tools usable independently. The film timeline and directing logic stay in Cinemo.

| Owner | Responsibilities |
| --- | --- |
| Maverick | Reusable camera, shader, lighting and artistic effects, including realistic and cel-shaded looks. Render several cameras from one evaluated 3D scene at a single time point. |
| Cinemo | Film timeline, camera placement and timing, shot selection, cuts, split-screen layout, per-shot look and human override of AI direction. |
| Avatarium | Model, rig and motion authoring, garment fitting and correction, cloth behavior, testing, baking and export. |

**Acceptance.** Evaluate a performance once at a chosen time. Render wide, close-up and reaction views from that same state. Use them for a cut and a split-screen in a Cinemo fixture. Change camera order and per-shot looks, then verify identical actor poses, animation time and simulation state with no replay, extra ticks or duplicate events. Verify a human can override the AI-directed shot in Cinemo. Retain the [cinematic playback checks](#cinematic-production-and-playback) below.

### Separate follow-ups

The [shared game window](GAME-DISPLAY.md) now provides fullscreen switching, audio controls and resolution scaling. The optional cinematic pipeline supports painted anime looks. See [PC builds and Steam previews](GAME-DELIVERY-017.md) and P35–P37 for the next checks.

## Supporting workstreams

These sections preserve the existing technical scope and evidence. Use the current priorities above for scheduling. The independent IDE owns the authoring workflows described below.

### Baseline, contracts and integration preparation

- Keep [the frozen 2D and isometric references](benchmarks/mav111/README.md), Office and Avatarium evidence reproducible before changing rendering defaults. Inventory native Canvas callbacks and fallback needs. Establish supported browser/device targets and reproducible fixtures. [MAV-111 L0](engineering/tasks/MAV-111.md) owns the rendering baseline.
- Reconcile the current build and existing [live actor work](engineering/tasks/MAV-109.md), record package revision, public entry points, clean consumer behavior and known limitations. Keep current 2D imports and caller-owned 3D surfaces working.
- Keep the shared portable physics descriptor, package ownership, version/migration policy, physics backend and supported device budgets as explicit decisions, not invented commitments. [Shared physics specification](SPEC-PHYSICS-LAYERS.md) and [ADR-0031](adr/0031-shared-character-runtime.md) record the proposed boundaries.
- **Exit:** reproducible baselines, tracked decisions and ready tasks with measurable criteria; no change to existing project behavior.

### Shared viewport, layered scenes and Avatarium cutover

- Deliver the engine-owned mount and remaining actor palettes, styles, inspection views and lifecycle capabilities through the public package. Maintain shared immutable resources and independent actor poses. Follow [MAV-110](engineering/tasks/MAV-110.md) and 3D-3C in [3D production](SPEC-3D-PRODUCTION.md).
- [MAV-111 L1–L2](engineering/tasks/MAV-111.md) supplies opt-in scene layers and one Three.js surface for logical-pixel drawing, projected tiles, 3D, the Office monitor and nested menus. Preserve existing single-scene and legacy paths while completing hardware qualification.
- Prove matched baseline/candidate parity, frame pacing, memory, startup, resize, context recovery, capture, input isolation and repeated teardown. Record 2D compatibility and performance; do not count fallback or a second canvas as a unified success.
- Avatarium accepts the pinned package separately against its restart checklist in `modeler/docs/MAVERICK-CUTOVER.md`: reference captures, editor modes, live and exported models, simulator, missing-engine behavior and a clean consumer. Its owner performs host migration and old-renderer removal after L0–L2 and parity. Maverick alone cannot claim host cutover complete.
- **Exit:** L0–L2 evidence and full editor parity, approved package and rollback record. Clothing fitting optimization, P1–P3 physics and later cinematic certification remain separate.

### Complete 2D/2.5D creator workflows

- Finish responsive management UI, screen-reader semantics and browser-verified nested modal, focus and input behavior. Existing UI authoring and modal unit tests are partial evidence.
- Complete the code-first workspace: richer editing, source-linked diagnostics, breakpoints and profiling, with repeatable in-editor Play/Stop. Preserve visual rules, typed extensions and mixed visual/code projects.
- Build a Maverick-owned multi-map management pilot covering click-to-move, lighting authoring, connected worlds, five-slot save semantics, navigation and the completed UI. Keep game-specific rules in the pilot, and leave Ekonomiya untouched.
- **Exit:** a fresh project can be authored, saved, reopened, debugged, played and exported by both visual and code-first developers; Circus, Kung Fu and the management pilot pass their recorded creator journeys. See [IDE delivery](engineering/IDE-DELIVERY.md).

### Complete 3D game creation

- Deliver managed 3D project and scene assets, model import, hierarchy and transform tools, camera/lighting, collider and navigation authoring, animation states, visual and TypeScript behaviors, Play/debug and web export.
- Extend movement, collision and navigation to the supported terrain and multilevel cases; document model format limits and measure representative crowds. Keep per-agent planning bounded and profile aggregate work.
- **Exit:** from a fresh project, author and export a playable room with an Avatarium character controlled by a player and navigating NPCs; reopen it and verify runtime, cleanup and a clean packaged consumer without relying on Office's handwritten setup. Preserve the 2D and isometric journeys.

### Shared character assets, animation and physics

- Agree and validate a versioned character package: stable identities, rigs, dependency hashes, clips, materials, sockets, wardrobe, coverage, supported morphs and detail tiers. A clean game can load two distinct characters, change wardrobe mid-motion and reject incompatible assets without corrupting the current actor. Avatarium produces assets; Maverick consumes them.
- Deliver retargeting, blending, events, facial/viseme controls, locomotion and interactions according to the 3D-4 gates. Keep live and baked effects under one explicit authority per channel.
- P1 in the engine’s /physics entry supplies the [shared shape definitions and validation fixtures](../packages/physics-contract/README.md). The 0.10.0 release includes P2 for compatible 2D frame and collision behavior and P3 for 3D profiles, bone-bound volumes, ragdoll handoff and live/baked authority. Preserve per-instance state and fixed-tick event ordering. See [MAV-111](engineering/tasks/MAV-111.md).
- Follow the later 3D-5/6 gates for playback of exported assets, hair, generic secondary motion, collision, caching, streaming, LOD and measured crowds. The 1–200 actor sweep and exploratory larger RTS workloads are measurements, not a performance promise. Physics, outfit fitting and crowd certification do not gate the basic renderer migration in the shared viewport workstream.
- **Exit:** independent editor and game consumers agree on pinned asset identity, pose, timings, shapes and supported profiles; failures and unsupported capabilities are explicit. Portability to Unity/Unreal requires separate verified importer fixtures.

### Cinematic production and playback

The [cinematography review shots](CINEMATOGRAPHY.md) guide production review. The [private adapter](../examples/spatial/cinemo/README.md) is ready for integration in the active Cinemo editor.

- Deliver the planned camera, lighting, rendering and post-processing capabilities; deterministic sequence sampling, seeking and in-game cutscene playback; then offscreen output and pass capture. Cinemo retains authoring, queues and encoding.
- Preserve the original 3D-4 conversation and 3D-5 in-game replay gates. Use two pinned characters, a walk-in, gesture, dialogue, reaction and mid-line camera cut; compare sequential playback, seeking and restart, and confirm skip restores gameplay input once. Test fixed-frame offline output, alpha/passes, backpressure and recovery as specified in [3D production](SPEC-3D-PRODUCTION.md).
- **Exit:** a clean pinned game and Cinemo fixture reproduce the same cast and performance within recorded tolerances; report unsupported quality levels and device limits.

## UAT readiness and sequencing

Full UAT for the entire expanded product requires the agreed game-creation, shared-runtime and relevant cross-product features above to meet their acceptance gates. A narrower 2D/2.5D IDE UAT or an Avatarium cutover acceptance run may proceed against its own explicitly stated scope; neither certifies unimplemented 3D authoring, later physics or Cinemo production. Do not count UAT itself as a feature gap.

Before the relevant UAT, close outstanding font decode, native folder-picker, physical gamepad or agreed substitute, accessibility and cross-browser checks; record a hosted CI run for the actual submitted revision; and provide reproducible licensed actor fixtures for applicable Office/Avatarium browser gates. Review results against actual supported hardware and browser targets. CI and local tests complement but do not replace user acceptance.

## Plan authority and superseded material

- This page is the cross-product sequence. [IDE delivery](engineering/IDE-DELIVERY.md) owns detailed IDE gates; [3D production](SPEC-3D-PRODUCTION.md), [shared physics and layers](SPEC-PHYSICS-LAYERS.md), [MAV-110](engineering/tasks/MAV-110.md) and [MAV-111](engineering/tasks/MAV-111.md) own their detailed technical gates. Modeler's cutover and strategy documents own Avatarium-side acceptance. Preserve historical ADRs and task evidence.
- Old roadmap statements that the first task is P0.1, root tests always fail, the project is 2D-only, or previously delivered editor workflows are merely deferred are historical and are not current instructions. Historical release tables and task records do not override this roadmap or source evidence.
- The unified renderer supersedes previous backend and distribution decisions. The 31 December owner decision supersedes retention of the detached Canvas compatibility texture; remove it in the next milestone M14-01. Unapproved physics and data decisions remain subject to the existing ADR process.

## 1.4.0 coordination · M14-08

Maverick: at the next approved milestone checkpoint, implement/reinforce the consumer coordination gate in AGENTS.md using docs/engineering/tasks/MAV-164.md and current HANDOFF records. Inventory inputs from Avatarium docs/MAVERICK-REQUEST.md, Cinemo MAVERICK-HANDOFF.md / MAVERICK-NEXT-RELEASE.md, and Maverick IDE docs/MAVERICK-1.2.md plus later reports. Track all three consumer dispositions and installed-package proof. Reuse generic pose/clip/IK APIs, document versioned rig-constraint input, and verify engine-only game runs with the IDE-style project structure and no IDE runtime dependency. Retain current 1.3.0 frozen acceptance and hardware/visual gates; this is the next milestone reinforcement, not a release approval.

See the [consumer checkpoint](engineering/tasks/CONSUMER-CHECKPOINT.md) for the 1.2.1 installed baseline, Round413 timing reproduction and shared CIN-MOTION-01 acceptance. Carry these into the next milestone without changing the frozen 1.3.0 matrix.

### CIN-MAV-INK-01 · Manga, comic and ink rendering

High priority for Cinemo 0.4.0. [Ten acceptance checks](SPEC-INK.md#acceptance-ledger) and [partner evidence](engineering/tasks/MAV-165.md) are planned. No new style is qualified. Keep existing games and the seven camera-bank captures compatible.

The [Shibuya Ink02 follow-up](SPEC-INK.md#shibuya-ink02) adds pressure, taper, six pen treatments, grouped hair, white highlights and print stability to these same checks. Start with the [measured four-band baseline](benchmarks/ink02.md). Use the [1.4.0 assignments](engineering/tasks/MAV-165.md) for the single ordered set of checks.

<a id="current-130-release---universal-maverick-player-menu-and-controller-navigation"></a>

## 1.3.0 baseline · Universal Maverick player menu and controller navigation

Owner decision 2026-12-30. Extend the existing opt-in Game shell / mountGameShell, GAME-DISPLAY.md, LOCAL-INPUT.md and input calibration rather than create another settings system. Every compatible game may enable the common Maverick overlay with a dedicated configurable keyboard/gamepad action and visible button. Use Xbox Guide / PlayStation PS / Switch Home when actually available to the app; OS/browser-reserved buttons may be inaccessible. Provide reliable remappable keyboard and controller fallback (e.g. a conflict-free Back/View hold or chord), never intercept OS shortcuts or require driver changes. Keep game-specific pause/selection separate. Standard semantic actions and device-specific prompts for Xbox, PlayStation, Switch and generic/8BitDo modes; calibration/remap for nonstandard mappings.

Use D-pad/stick navigation, confirm/back, focus trapping and repeat/deadzone handling for all supported player controls: master/music/SFX, resolution/render scale, graphics/shading/fullscreen, keyboard/gamepad mapping/calibration and other documented game-enabled controls. Preserve host allowlists, game pause state, scope, safe resolution rollback, per-game preferences and ordinary gameplay bindings; suppress held input on close. Expose no developer-only functions in shipping player UI. Verify synthetic mapping/focus/hot-plug cases and actual connected devices separately; use Cat Fighters as an independent published-package consumer for menus, controls and resolution settings. Keep unsupported hardware shortcuts explicitly unqualified. Owner explicitly added this requirement to the current 1.3.0 release (R13-26); preserve all other acceptance gates and do not claim support before installed-package validation.


## 1.4.0 captured-face and rig evaluation · M14-05

Owner decision 30 December. Use Avatarium docs/LOCAL-TOOLS.md upstream facial-perception and rig review; local source checkouts upstream-mediapipe, upstream-openseeface and upstream-openriglogic are research-only. Do not add face detection, mocap, LLM or MetaHuman-specific DNA/rig dependencies to the generic engine. Avatarium owns offline perception and authored/corrected native takes. Inspect OpenRigLogic MIT C++ rig-evaluation source and data-driven control-to-joint/morph approach against the existing signed pose, masked mixing and GLB morph runtime. Require a concrete missing invariant or measured bottleneck before proposing a reusable optional compatible component, with native optimized TypeScript baseline, browser/WASM/desktop cost, supported public API, license and fallback. Do not import proprietary MetaHuman assets or proprietary Animator weights. Qualify one exact versioned Avatarium captured facial take on published runtime: matched native/exported/loaded times, independent mouth/eye/gaze/head channels, baked ownership, repeated seek, bounded joint/skin contact error, visual/technical review, time and memory. Share receipts with Cinemo and Avatarium; no duplicate tracker. Preserve active 1.3.0 gates; this is open next-version work, no dependency selected.
