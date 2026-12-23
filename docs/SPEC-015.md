# SPEC-015 · Rendering optimization and hardware scalability

**0.15.0 · Local candidate tested.** [MAV-147](engineering/tasks/MAV-147.md) tracks implementation and [candidate guidance](MAVERICK-015.md).

## Avatarium priority and sequencing

The [Avatarium acceptance cases](SPEC-015-AVATARIUM.md) are part of this plan. M15 IDs refer to the consumer brief. They are separate from the original nine performance stages.

1. Establish the minimum 147.1 baseline against published 0.14.0. First reproduce M15-01, M15-02 and M15-03. Check settling before adding a rest signal. Keep picking independent of the renderer and part overrides local to one draw.
2. Address M15-04 through M15-06 next. Coordinate lightweight imports with 147.1, typed pose reuse with 147.5 and scene reflections with 147.2 and 147.7. Preserve existing public entries, one writer per motion channel and the current rendering defaults.
3. Investigate M15-07 and M15-08 using 147.1 and 147.6 measurements. Keep M15-09 lower priority. Record evidence and disposition for each under 147.9. Preserve the dependencies of every original stage below.

Maverick owns isolated runtime checks. Avatarium and Cinemo remain read-only and own their product tests. Use the same existing API when it passes a case. Document exact behavior and limitations before proposing another implementation.

## Cinemo priorities and dependencies

The [five Cinemo cases](SPEC-015-CINEMO.md) supplement the original stages and preserve the M15-01 through M15-03 first batch. Within the rendering work, address C15-01 through C15-04 in order. Measure C15-05 throughout and summarize at 147.9.

| Request | Coordinate with | Decision required before migration |
| --- | --- | --- |
| C15-01 · Shared material rendering | 147.6, M15-03 and M15-08 | Prove image and shutter parity independently of material timing. |
| C15-02 · Particle seeking | 147.5 and 147.7 | Prove layered effects can seek both ways without disposal and recreation. |
| C15-03 · Camera startup | 147.1, 147.6 and 147.7 | Prove the requested views prepare, cancel and recover without extra opening draws. |
| C15-04 · Clip registration | 147.5 and M15-05 | Prove predictable actor playback independently of CPU pose blending. |
| C15-05 · Sustained performance | 147.1 through 147.9 | Compare matched quality and report resource use, reliable statistics and remaining limits. |

Use Maverick-owned demonstrations and isolated public package tests. Deliver a short migration guide that identifies the evidence required to retire each workaround. Cinemo chooses when to adopt, benchmark and assess its films.

## Outcome and ownership

Keep browser games responsive and visually readable on varied CPUs, GPUs, memory limits, browsers and resolutions. Spend less time and memory drawing, sampling, simulating and loading things that cannot affect the player. Measure frame stability throughout play, including camera turns and streaming.

- **Maverick** owns visibility, runtime detail selection, animation playback, reusable graphics budgets, generic physics and performance reporting through one [Three.js engine and npm package](adr/0041-unified-renderer.md).
- **Avatarium** creates models, rigs, animations, garment construction and fitting, cloth behavior and optimized geometry, rig, material and impostor variants. Maverick consumes those variants. Preserve existing work and assets under [ADR 0054](adr/0054-garment-ownership.md).
- **Cinemo** owns direction, composition, timeline and export choices. Interactive quality changes must never silently lower final output. Games retain their gameplay rules and quality limits.

No new renderer, wardrobe logic, garment solver or movie-authoring tools. Any ownership or scope change requires explicit owner approval before work starts.

## What exists in the current working tree

This section records the 0.14.0 baseline before implementation. See the [0.15.0 measurements](benchmarks/production-015.md) for results.

| Area | Available today | Partial integration or missing work |
| --- | --- | --- |
| Visibility and space | [TileMap](../src/TileMap.ts) caches chunks and culls orthogonal chunks with a camera. [SpatialHash](../src/SpatialHash.ts) supplies spatial queries. [CrowdDirector3D](../packages/render3d/src/crowd.ts) projects actor bounds for a view. | [Skinned actors](../packages/render3d/src/actors.ts) and [live meshes](../packages/render3d/src/live.ts) bypass normal frustum rejection. No verified conservative animated bounds across all passes, general opaque occlusion policy or unified large-world chunk scheduling. |
| LOD and streaming | [CharacterStream3D](../packages/render3d/src/character-stream.ts) selects supplied tiers by metres with hysteresis and can switch using the latest pose. CrowdDirector3D has distance tiers, reduced sampling, pose caching, instance budgets and an impostor hook. Both ship via [production](../packages/render3d/src/production.ts). | Projection and distance selection remain separate. Coordinate projected size, rig, geometry and materials across both paths. Verify transitions, asset residency and independent gameplay under load. |
| Submission and textures | Live skins support instances and changed-part updates. Repeated GLB actors can opt into [material sharing](adr/0055-actor-materials.md). [Compression trials](BACKENDS-014.md) exist. | Sharing leaves per-mesh draws. No general policy for mip levels, texture residency, atlases, batching or supported compressed variants across devices. Decoder adoption remains a separate decision. |
| Graphics controls | [GameShell](../src/GameShell.ts) offers manual scale and graphics settings. [XR](../packages/render3d/src/xr/index.js) has scale and direct modes. [Environment](../packages/render3d/src/environment.ts) has reflection resolution. [Camera settings](../packages/render3d/src/cinematic/views.d.ts) expose lights, shadows and effects. | No verified common Performance, Balanced, Quality and Auto controller with bounded recovery, manual precedence and final-render isolation. |
| Profiling and delivery | [FrameProfiler3D](../packages/render3d/src/diagnostics.ts) measures CPU submission, stages, passes, program counts and optional GPU time. [GameViewport](../src/GameViewport.ts) imports the shared Three.js view. Separate [package entries](../package.json) exist. | GPU time can be unavailable. Shader stall time is currently null. Entry names alone do not prove that unused systems stay out of a game bundle or startup. Check dependency graphs, transferred bytes and execution. |

[Recorded measurements](benchmarks/production-014.md) show why the paths need separate gates. The 1080p independent full-detail mixed scene made 5,200 draws at 200 actors. With material sharing its median callback intervals were 44.3 and 30.7 ms in two orders. The Avatarium simulator at 946 × 734 used 10 material or 11 Cel draws for 200 instances of one character. Its Cel medians were 16.68 and 16.60 ms, with slower intervals. Different scene content, resolutions and shadows make these unsuitable as a direct speedup comparison. Neither establishes headset performance.

## Ordered work and acceptance criteria

The criteria below define the release review. Bold labels identify the [local evidence](benchmarks/production-015.md) for each item. The original criteria follow each label. Physical devices, supplied variant fidelity and operator checks remain separate. The desktop p95 target was missed.

### 1. Baseline, browser limits and module isolation

**Depends on** a pinned 0.14.0 reference and approved test assets. Establish the comparison method before tuning.

- **Device matrix open** — Capture the matrix below with optimizations disabled. Record limits actually exposed by the browser, including texture sizes, render targets, timer support and XR session capabilities. Never infer a profile from a hardware brand.
- **Five isolated builds** — Build clean 2D-only, isometric, 3D-only, mixed and WebXR games from the packed library. Compare module graphs, compressed bytes, network requests, allocated contexts and executed initialization. Require zero unrelated feature modules shipped or initialized per build. Identify shared Three.js infrastructure separately. A mixed game must still work on one surface.
- **Recovery controls** — Force each missing optional feature, low texture limits and context loss during a load and after a draw. Recover the same scene and controls, or report an actionable unsupported state when required WebGL2 is absent. Verify no duplicate loops, stale draws, unresolved loads or resource growth over ten recovery cycles.

### 2. Conservative visibility and animated bounds

**Depends on** 1. This is the safety prerequisite for later work skipping.

- **Bounds review** — Review every blanket culling exemption separately. Account for bone motion, morphs, attachments, live deformation, instanced transforms and hair layers. Keep unknown or stale bounds visible. Preserve intentionally full-screen passes. Compare per-clip bounds, dynamic updates and conservative fallback costs before choosing.
- **Reference masks** — Exercise a walking actor, fast limb motion, camera cuts, seek, a partially visible crowd and a character entering the frame. Check each camera, stereo eye, shadow caster and reflected view independently. Require zero missing visible contributors against unculled reference masks, including objects visible only to another pass. An object outside every relevant view must submit zero geometry draws.
- **Cost comparison** — Record bounds update time, rejected counts and saved work. In the all-visible control, fall back if the visibility checks cost more than they save.

### 3. Automatic level of detail and asset residency

**Depends on** 1–2 and compatible variants supplied by Avatarium.

- **Projection controls** — Extend CharacterStream3D and CrowdDirector3D with a common selection policy. Use projected coverage in display pixels, distance in metres, camera projection, field of view and view requirements. Handle orthographic zoom and stereo. Keep display coverage independent of internal Auto scale to prevent feedback loops.
- **Threshold sweeps** — Change geometry, rig and materials together. Support cheaper distant impostors when supplied. Use separate switch-in and switch-out limits. Hold a camera inside the hysteresis band for 300 frames with zero repeated switches. Sweep both ways with one transition per boundary crossing. Budget crossfades and peak memory.
- **Streaming controls, artwork review open** — On delayed, missing, cancelled and out-of-order tier loads, keep the last valid view until a compatible replacement is ready. Verify no blank frame, visible pop, duplicate actor, clip restart, attachment jump, or change to identity, pose time, input target, equipment or gameplay state. Test jump cuts and teleportation.

### 4. Occlusion, spatial partitioning and static chunks

**Depends on** 1–2. Compare existing spatial queries and chunk caching with 3D cells and conservative opaque occlusion in Office, Town Square and a large streamed environment.

- **Conservative controls** — Compare open ground, dense rooms, a moving door, glass, thin occluders and fast turns. Require zero incorrect rejections or late reveals. Include shadow and reflection contributors. Keep uncertain visibility drawable and prefetch before crossing chunk boundaries.
- **Optional only** — Charge CPU queries, GPU waits, memory, requests and rebuilds to the measured frame. Enable a technique only where its net benefit is repeatable. Document breakeven points, fallback and rejected approaches. An investigation can conclude that a technique should remain disabled.

### 5. Visual animation and simulation budgets

**Depends on** 2–4. Reuse the existing pose cache, sampling and instance groups.

- **Population control** — Reduce sampling and optional cosmetic simulation for small or hidden actors. Share only compatible rig, clip, phase and override combinations. Compare sampled poses, uploaded bytes and draw submissions for repeated and independent motion. On re-entry show the current authoritative pose without replaying missed cosmetic updates.
- **Seeded replay** — Replay identical seeded inputs with visible, hidden and rapidly alternating cameras at every profile. Require identical per-tick gameplay hashes, collisions, trigger order, authoritative physics and input consumption ticks. Include root motion, interaction targets and off-screen projectiles. No visual selection or crowd budget may throttle authoritative simulation.

### 6. Textures, materials, geometry and loading

**Depends on** 3–5. Measure mipmapping, device-appropriate texture sizes, supported GPU compression, shared textures, atlases, material simplification, batching, geometry reuse and streamed assets separately.

- **Ten reloads** — Measure cold and warm bytes, time to first useful picture, draw submissions and peak and retained memory. Test fast backtracking, cancelled requests, eviction and reload. Require zero duplicate in-flight requests for the same compatible resource and no retained growth after ten warmed load/unload cycles. Verify independent tints and cleanup.
- **Geometry verified, artwork review open** — Check seams, alpha cutouts, texture bleed, distant shimmer, small silhouettes and material identity against matched reference views. Validate fallback assets with unavailable decoders. Impostors must reduce actual geometry work. Post-processing blur cannot count as optimization.

### 7. Lighting and effects budgets

**Depends on** 2, 4 and 6. Expose configurable light counts, shadow resolution and distance, reflection refresh frequency and optional post-processing budgets.

- **Budget controls, operator review open** — In day, night and indoor scenes verify observed counts, target dimensions and refreshes stay within the selected limits. Inspect camera cuts, moving lights, mirrors and off-screen casters. Preserve essential lights, readable paths, subjects, gameplay cues and intended art style at minimum settings. Reject missing required shadows, stale reflections at cuts and visible flicker.

### 8. Profiles and adaptive quality

**Depends on** 1–7. Provide reusable Performance, Balanced, Quality and Auto modes. Keep current defaults for existing projects. Games set a target rate, minimum quality and manual overrides. An explicit override wins over Auto. Report the effective settings and reason for each change.

- **Synthetic intervals** — Drive Auto from measured frame intervals in milliseconds. Reduce render scale or optional effects within limits. Use sustained overload, separate recovery thresholds and a cooldown. Exclude hidden tabs, disconnected XR sessions and loading pauses. Define and record thresholds before testing each target. Replay isolated spikes, a sustained overload, a noisy boundary and recovery. Require zero switches for a single spike or within the dead band, at most one step per cooldown and no recovery before sustained headroom. If the floor cannot meet target, report the miss.
- **Portal controls** — Check text, menus, hit testing and focus at every scale and after resize. Keep UI and text at readable display resolution. Verify a manual lock survives repeated overload and recovery. No mode change may restart the game or change the input coordinate space.
- **Capture hashes** — Use an isolated Maverick capture fixture with preview Auto switching repeatedly, then with preview fixed. With identical explicit export settings, require identical frame count, times, rendered dimensions, selected detail, effects and reference frame hashes. Keep final resources and settings independent through pause, resume and cancellation. Cinemo owns end-to-end film export checks.

### 9. Release evidence and regression gates

**Depends on** all prior stages. Publish the comparison record in Maverick documentation before recommending release. Keep local verification, owner acceptance and publication separate.

- **Local regression** — Run existing engine, renderer, physics, package, editor, demo export and browser checks. Exercise clean consumers of every affected public entry with no sibling repository, demo import or copied engine source. Verify saved assets, all existing demos, opt-out and rollback. Record each change, command, package integrity, results, open issues and responsible product.
- **Target missed** — Use the matrix below to show measured gains in the intended workloads, no unexplained regressions and zero gameplay or required-visibility failures. Record failures and unavailable devices explicitly. A faster but visibly incorrect result fails.

## Measurement method and risks

1. **Workloads.** Use Circus or Kung Fu for 2D, Management for isometric, Office and Town Square for 3D and mixed UI, a large static environment, real Avatarium GLBs and directed camera fixtures in Maverick. Cinemo shots are optional visual references. Run 1, 12, 50 and 200 actors where applicable. Separate repeated and mixed models, independent and shared poses, full and optimized variants, and cold and warmed runs. Synthetic geometry may isolate costs only.
2. **Controls.** Pin package and asset hashes, browser, device, resolution, pixel ratio, camera path, animation clock, lighting, random seed and inputs. Toggle one optimization at a time in both orders. For LOD and Auto use the same source assets and record selected variants or scale. Preserve the fixed full-quality reference. Proposed minimum per cell is three paired runs of 60 measured seconds after warm-up. Keep startup and readback tests separate from normal presentation.
3. **Evidence.** Use FrameProfiler3D and the [production runner](../tools/qa/browser-production-scale.mjs). Save raw observations, median, p95, p99, maximum, missed intervals, CPU work by stage, available GPU timings, draws, triangles, memory estimates, loading time and shader compilation stalls. Distinguish measured values from estimates. Mark unavailable or disjoint GPU queries and unobservable compile time unavailable. Program count and first-use spikes are supporting evidence only.
4. **Targets.** Aim for stable 60 FPS where feasible. Proposed desktop assessment is p95 at or below 16.67 ms and p99 at or below two intervals, with misses still reported. For VR use the actual session refresh and a separate per-device budget of 1,000 divided by Hz in ms. Record missed presentations and reprojection where observable. If a target is infeasible, report the supported profile and measured shortfall. Do not silently reduce the target or claim compatibility.
5. **Coverage.** Separate high-end, integrated and lower-capability hardware, browser versions and physical PICO 4. Record available RAM and VRAM information without guessing. Keep physical headset evidence distinct from simulated stereo. Report unavailable cells as unverified. Inspect side-by-side recordings and frame differences for popping, disappearing actors, broken shadows, shader changes and text readability. Require repeatable improvement beyond observed run-to-run noise before enabling optional work.

Primary risks are underestimated bounds, streaming stalls, excessive simultaneous tier residency, camera disagreement, quality oscillation, and shared preview state leaking into capture. The ordered gates above test each risk. Any design requiring a breaking API, new dependency, renderer replacement, ownership transfer or changed release commitment goes back to the owner before implementation.
