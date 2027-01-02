# Permanent engine comparison checklist

[CIN-MAV-INK-01](SPEC-INK.md) extends the next milestone's illustration checks. Reuse G035 and the existing capture, material and motion controls. Count no new engine parity pass from a planned style or a grayscale reference.

[1.3.0 qualification](SPEC-1.3.0.md) · [MAV-164](engineering/tasks/MAV-164.md) tracks 26 outcomes including the player menu. The [1.4.0 plan](SPEC-1.4.0.md) carries the two misses and outstanding external checks under their original IDs. Reuse matching evidence. Do not add these IDs to historical feature counts or infer new parity passes from the plan.

[MAV-163 · Concert V1](engineering/tasks/MAV-163.md) tracks [M1–M7](HANDOFF-130.md) separately from the 1.2.0 counts. Reuse CF12-01–08, R01, G047 and G048 evidence where indicated. Treat synthetic passes, production visual approval and device cost as separate results.

## 1.2.0 · Active efficiency, device and facial playback checks

[CF12-01–08](engineering/tasks/MAV-161.md) add eight character fidelity checks for 87 total. Record model coverage, visual approval and performance separately. Reuse earlier evidence without counting an existing check twice.

**79 checks** comprise the original 25 below, [45 additions](SPEC-1.2.0.md#additional-acceptance-criteria), [six integration checks](SPEC-1.2.0.md#consumer-integration) and [QA12-01 through QA12-03](SPEC-1.2.0.md#scenario-debugging-and-automated-playtests). Preserve G081, G113 and P33. Track game-loop playback, tick completion and comparison coverage separately from IDE acceptance. The [consumer mapping](engineering/tasks/MAV-159.md#feedback-intake) adds evidence to existing checks without increasing their count. The [roadmap](ROADMAP.md#current-priorities) indexes FIX12-01–08, RT12-01–05, DS12-07–11, WORLD12-01–05, RENDER12-01–06, LIFE12-01–06, DEV12-01–05 and REL12-01–05. Retain historical IDs and outcomes. The browser lifecycle checks leave excluded platform targets unchanged. Count each new ID once, including where multiple IDs cite the same evidence.

[PERF-01–PERF-14 and DS12-01–DS12-06](SPEC-1.2.0.md#runtime-efficiency) add 20 checks. [MAV-159](engineering/tasks/MAV-159.md) tracks evidence and authorization. Preserve DS-01–DS-04, G051 and existing performance and visual gates. Count completed investigations, shipped capabilities, measured improvements, visual approval, competitor evidence and physical qualification separately. A rejected prototype earns no feature or speedup credit.

[F12-01 through F12-05](SPEC-1.2.0.md) passed the installed engine fixtures. These extend the playback checks behind V11-03. Preserve all existing 1.1.0 evidence and visual review requirements. No new comparison result is claimed.

[AV11-01 through AV11-04](benchmarks/avatarium11.md) supplement V11-02, V11-03, V11-05, V11-06 and V11-07. The [presentation retest](benchmarks/avatarium11.md#presentation-correction) closed all four fixed-window misses on v21. Preserve the earlier results and track original export review, performance and device qualification separately.

### 1.1.0 Device Score

[DS-01 to DS-04](engineering/tasks/MAV-156.md) cover game tags, bounded workloads, optional Graphics controls and installed browser checks. [Scoring rules](DEVICE-SCORE.md) apply only to matching profiles. These checks establish no competitor ranking or physical headset qualification.

<a id="110--planned-browser-and-adaptive-delivery-checks"></a>

## 1.1.0 · Browser and adaptive delivery checks

[Character rendering requirements](SPEC-1.1.0.md#character-rendering) add seven mandatory checks. Track [evidence](engineering/tasks/MAV-155.md) separately from B11 and R01–R09. A pass requires the linked tests.

[Town Square regression results](benchmarks/gameplay11.md) support the review. All ten visual checks remain open for owner acceptance.

| ID | Outcome | Maverick evidence |
| --- | --- | --- |
| V11-01 | Hair rendering | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |
| V11-02 | Skin rendering | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |
| V11-03 | Eyes and facial surfaces | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |
| V11-04 | Material layers | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |
| V11-05 | Adaptive rendering and simulation | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |
| V11-06 | Shader preparation | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |
| V11-07 | [Gameplay visual checks](benchmarks/portrait11.md#gameplay-comparison) | [Local evidence](engineering/tasks/MAV-155.md#engine-evidence) |

[Cinemo R01–R09](engineering/tasks/MAV-153.md) are separate 1.1.0 engine requests.

All 13 checks retain their original scope. B11-12 awaits physical PICO 4 testing. [Acceptance criteria](SPEC-1.1.0.md) · [Sequence, owners and handoff](engineering/tasks/MAV-152.md). Preserve all prior counts. These are owner-requested improvements, with no new peer measurement or hardware pass implied.

| ID | Outcome | Existing evidence to carry forward |
| --- | --- | --- |
| B11-01 | Demand-driven delivery and scoped repair | 019-E1–E3, G091–096 |
| B11-02 | Save metadata, isolation and migrations | SaveManager and existing adapters |
| B11-03 | Game-defined save policy | Existing slots and migrations |
| B11-04 | Optional menus and production debug separation | Game.mount and shell |
| B11-05 | Avatarium level manifest compatibility | CastLibrary3D and CharacterStream3D |
| B11-06 | Select a suitable tier before transfer | B11-01, B11-05 |
| B11-07 | Stable distance and screen-size transitions | Multi-view projection and pose-preserving swaps |
| B11-08 | Progressive model and texture delivery | B11-01, 019-E1–E3 |
| B11-09 | Shared cache and bounded residency | Existing asset leases and G096 |
| B11-10 | Distance-aware animation scheduling | Town pose reuse, G051 unchanged |
| B11-11 | Independent profile, resolution and detail controls | B11-04, existing graphics profiles |
| B11-12 | Town Square on original PICO 4 | 019-F3/F4, original hardware gate retained |
| B11-13 | Optional runtime reduction for third-party assets | Authored levels first, dependency approval required |

**1.0.0 performance review deferred by owner** · Recheck quality and performance on a quiet machine. The 1080p moving tabletop exceeded the frame budget. Keep the original 16.67/25 ms limits. [SDLC-018 evidence and next test](benchmarks/evidence-019.md#stable-release-candidate).

[1.0.0 package verification](benchmarks/evidence-019.md#stable-release-candidate) · SPEC-019 and all requirement IDs remain unchanged.

**G117–G124 passed 8/8 local checks** in the [expanded candidate](benchmarks/evidence-019.md#expanded-0190-candidate). Timings, operator review and peer comparisons are tracked separately.

[Owner-approved ten-engine extension G117–G124](COMPETITOR-REVIEW-019.md) adds eight browser outcomes to 1.0.0. Keep the original denominators and exclusions unchanged.

[Additional browser requirements G112–G116 and reopened defects](COMPETITOR-REVIEW-018.md) extend the original 104 browser requirements to 109. The seven excluded platform items stay separate.

**Browser games only · 109/109 retained local passes for 0.18.0.** All [111 audit findings](ENGINE-GAPS-018.md) are accounted for in the [permanent G checklist](#browser-game-acceptance-checklist). The owner excluded section 12, G097–G103. With G112–G116 this gives 109 browser targets, including [four approved choices and five exclusions](SPEC-018.md#nine-owner-decisions). [ADR-0060](adr/0060-browser-runtime.md) records approval.

[0.18.0 work and thresholds](SPEC-018.md) · [Roadmap](ROADMAP.md) · [Evidence ledger](engineering/tasks/MAV-150.md) · [0.17.0 local results](engineering/EXPANDED-017.md)

Use this register before proposing a feature, estimating a milestone or answering whether Maverick matches another engine. It tracks the agreed game-development workloads for browser games. It makes no claim about every feature of every competitor. The 0.17.0 acceptance record stands. **No head-to-head result is established yet.** The earlier [comparison](ENGINE-COMPARISON-017.md) used manuals and local tests.

## Permanent rules

1. Search this register, [public APIs](FEATURES.md) and existing tests first. Reuse the ID and implementation when the same outcome already exists. Each distinct outcome gets a permanent ID. Never recycle one.
2. Before implementation record the use case, owner, version, fixture, exact conditions, numerical limits or binary assertions, verification procedure and rollback. Freeze accepted targets. New thresholds here and in [SPEC-018](SPEC-018.md) are proposals until approved.
3. Only the owner can change an agreed target, remove scope or accept an exception. Append the old and new values, reason, date and approval link. Keep prior results visible. Higher ambitions get new IDs. Never lower fidelity or change hardware to turn a failure into a pass.
4. Track Maverick behavior and each competitor result independently. A verified local implementation stays verified for its tested scope. A later regression opens a defect against that ID and preserves the earlier pass. A higher target or missing comparison does not erase delivered work.
5. Verify the installed package in a clean consumer. Link the exact archive, command, fixture, raw results and reviewed report. Claims require evidence. A public symbol, manual, screenshot or demo alone cannot close a row.
6. Keep every verified case in the regression suite for its approved scope. Owner-excluded platform cases retain their history without a new release gate. Run portable checks on every candidate and browser performance comparisons on a matched machine. Keep owner-excluded platform tests out of the active carryover count. Record skips, missing timers and invalid runs explicitly. A missing measurement never counts as zero or as a pass.
7. At every milestone review, carry every unresolved, failed, partial or unverified item into the next roadmap by ID with its owner and next test. A missed release gate stays visible on that release. Moving work or granting an exception never turns it green.
8. Report exact counts and named exceptions separately for local behavior, comparisons and physical testing. Claim parity only for the specific passed engine, version, workload and profile. Never infer an overall ranking from a count. Once accepted, stop requesting the same feature unless evidence shows a regression.

## Reading the register

**Verified** means a named local test passed. **Partial** means a related implementation exists with a documented limit. **Missing** means the specified workflow or output is absent. **Unverified** means evidence is missing. No assumption of a defect follows. In the three comparison columns **?** means unmeasured, **Pass** or **Fail** requires the [matched protocol](SPEC-018.md#comparison-protocol), and **Internal** identifies Maverick process checks. Record a documented unsupported reference separately. It cannot count as a win. Each cell can be changed independently with a linked result.

## Preserve these passes

Each line is a standing browser regression obligation for 0.18.0. Earlier native platform evidence stays historical. The comparison task applies to the observable behavior even when the Maverick requirement already passed. The linked 0.17 evidence defines the unchanged acceptance scope.

| ID | Verified local outcome | Unity | Unreal | Godot |
|---|---|---|---|---|
| P01 | [2D, isometric, mixed rendering, input, UI, saves, accessibility and audio](engineering/RUNTIME-017.md) | ? | ? | ? |
| P02 | [Sweeps, contacts, constraints, stack stability and worker replay](benchmarks/continuous-017.md) | ? | ? | ? |
| P03 | [Ground movement, navigation, NPC steering and behavior](NAVIGATION-017.md) | ? | ? | ? |
| P04 | [Animation blending, joint masks, events and root motion](MOTION-017.md) | ? | ? | ? |
| P05 | [Camera preparation, reflections, materials and lighting](benchmarks/light-graph-017.md) | ? | ? | ? |
| P06 | [Streaming, terrain, world coordinates and saved state](WORLD-017.md) | ? | ? | ? |
| P07 | [1080p, 12 detailed GLBs plus 200 tiered rigs, 16.67 ms p95 limit, 13.00 ms measured](benchmarks/expanded-017.md) | ? | ? | ? |
| P08 | [Two independent clients and an authority, packet impairments and reconnect](REPLICATION-017.md) | ? | ? | ? |
| P09 | [Browser startup, offline reload and resume only](GAME-DELIVERY-017.md) | ? | ? | ? |
| P10 | [GPU preview, CPU fallback, tracing and resource detection](GPU-017.md) | ? | ? | ? |
| P11 | [Playable mission, structured data, loading, replay and rollback](engineering/EXPANDED-017.md) | ? | ? | ? |
| P12 | [Unified npm package, headless generation, public imports and isolation](engineering/EXPANDED-017.md) | Internal | Internal | Internal |

## Original P work and exclusions

The IDs link to the measurable targets. P35 and P37 are excluded by owner direction. The active rows and the G checklist below are additional tests or improvements. See the [0.18 evidence ledger](engineering/tasks/MAV-150.md) for candidate runs.

| ID | Local state and evidence | Unity | Unreal | Godot |
|---|---|---|---|---|
| [P13](SPEC-018.md#measurement-and-release) | [Matched runs parked](engineering/REFERENCE-018.md) | ? | ? | ? |
| [P14](SPEC-018.md#measurement-and-release) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline missing automatic [performance regression checks](../.github/workflows/ci.yml) | Internal | Internal | Internal |
| [P15](SPEC-018.md#measurement-and-release) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [allocation and memory attribution](GPU-017.md) | ? | ? | ? |
| [P16](SPEC-018.md#rendering-and-scale) | [Local pass](benchmarks/full-detail-018.md#local-shape-cache) · 0.17 baseline partial [200 full-detail GLBs](benchmarks/expanded-017.md), 76.70–133.10 ms p95 | ? | ? | ? |
| [P17](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [repeated skinned batching, pose uploads and draw ordering](REPEATED-ACTORS-017.md) | ? | ? | ? |
| [P18](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [indirect lighting and occlusion](benchmarks/light-graph-017.md) | ? | ? | ? |
| [P19](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [single probe and group selection](RENDER-017.md) | ? | ? | ? |
| [P20](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [production-scale cluster streaming](WORLD-017.md) | ? | ? | ? |
| [P21](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [deformed normals, picking and motion vectors](benchmarks/light-graph-017.md) | ? | ? | ? |
| [P22](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [cross-surface decals](ENGINE-COMPARISON-017.md) | ? | ? | ? |
| [P23](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [nearest pose sampling and two live crowd passes](GPU-017.md) | ? | ? | ? |
| [P24](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [GPU execution for five particle presets](GPU-017.md) | ? | ? | ? |
| [P25](SPEC-018.md#rendering-and-scale) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [production visual quality across authored styles](MAVERICK-017.md) | ? | ? | ? |
| [P26](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [rotating platform carry](ENGINE-COMPARISON-017.md) | ? | ? | ? |
| [P27](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [dead-end steering and replanning](NAVIGATION-017.md) | ? | ? | ? |
| [P28](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [large resident worlds and sustained traversal](WORLD-017.md) | ? | ? | ? |
| [P29](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [external asset resolution and Basis textures](MAVERICK-017.md) | ? | ? | ? |
| [P30](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [recovery after native draw exceptions](RENDER-017.md) | ? | ? | ? |
| [P31](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline partial [slow-peer isolation and fresh-client recovery](REPLICATION-017.md) | ? | ? | ? |
| [P32](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [multiplayer load and duration](REPLICATION-017.md) | ? | ? | ? |
| [P33](SPEC-018.md#worlds-simulation-and-recovery) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [long-session physics and replay under load](benchmarks/continuous-017.md) | ? | ? | ? |
| [P34](SPEC-018.md#production-workflow) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [large-game iteration, diagnostics and maintenance](engineering/RUNTIME-017.md) | ? | ? | ? |
| P35 | Excluded · native builds, distribution and platform upgrades (G103) | — | — | — |
| [P36](SPEC-018.md#production-workflow) | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) · 0.17 baseline unverified [extension compatibility and documentation coverage](FEATURES.md) | ? | ? | ? |
| P37 | Excluded · physical device and operator qualification (G102) | — | — | — |

## Browser game acceptance checklist

[Original findings and rival references](ENGINE-GAPS-018.md) · [Nine owner decisions](SPEC-018.md#nine-owner-decisions) · [Verification protocol](SPEC-018.md#comparison-protocol)

Use these permanent G rows for the new scope. The audit preserves the original rival capability, evidence, and limitation. Each row below defines the approved observable browser outcome. Owner approval fixes the thresholds. A linked P test is mandatory in full and can supply evidence for multiple IDs. Extra G requirements must also pass. Never count a browser substitute as full native equivalence.

**109 browser targets** comprise 109 required tests including four approved choices. The seven excluded rows retain their numbers. Local results link to the candidate tests. A timing miss remains open. The three rival cells start as ? for unmeasured. Excluded means no test or pass credit. Record evidence separately for each column. Use the [task record](engineering/tasks/MAV-150.md) for assigned roles and handover.

For every active row, use a clean installed package, freeze the inputs and expected reference before changes, and exercise setup, reset and disposal twice. Require no leaked game-owned resources, uncaught exceptions or loss of earlier behavior. Check every assertion in every named case. Compare lengths in scene metres unless pixels are specified. Use 60 fixed ticks per second for simulation unless the case specifies otherwise. Require exact IDs, event counts and state transitions. Unsupported optional browser capabilities must have a tested fallback or clear unavailable result. A fallback alone cannot pass a supported-path test. Physical certification stays outside the milestone.

### G001 2D and tile games

| ID | Capability | Acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G001 | Dynamic 2D bodies | Drop and spin 100 bodies for 3,600 ticks. Free-flight position and angular speed stay within 1% of analytic values. All resting bodies sleep and wake on impulse. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G002 | Rotated contacts | Sweep rectangles, circles, polygons, segments and concave outlines against 500 reference poses including rotated sprites. Match every hit outside a 0.5 px boundary and contact positions within 1 px. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G003 | 2D constraints | Exercise pin, groove and damped spring joints for 3,600 ticks each. Pin and groove drift ≤1 px. Spring period within 2% of reference. Removing a joint stops its impulses next tick. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G004 | Sprite skeletons | Play two supplied weighted meshes through 240 forward, mirrored and reverse samples. Maximum joint and vertex error ≤0.5 px versus exported reference. No rig editing. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G005 | 2D shadows | Move four lights behind ten polygon blockers over 120 frames. Shadow edges within 1 px of reference, blocked intensity ≤5% of unblocked and normal-map highlight direction within 5°. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G006 | Grid layouts | For flat and pointy hex, staggered and half-offset grids, round-trip 1,000 positive and negative cell centers each. Require correct picks and exact neighbor sets including border cases. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G007 | Terrain tiles | Compare all 256 eight-neighbor masks to authored tile rules. A single edit updates affected neighbors, navigation and light blockers, leaves unrelated tiles unchanged and reproduces seeded alternatives. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G008 | 2D mesh navigation | Route 50 agents through 20 polygon maps with holes. Match reference reachability, stay within 5% of reference single-agent path length and record zero wall crossings. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G009 3D physics

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G009 | Rigid collider shapes | For hulls, static triangle meshes and heightfields compare 100 known ray, drop and contact cases each. No missed surfaces, position error ≤5 mm and no contact across an authored hole. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G010 | Compound bodies | Combine four offset shapes under one mass. Match analytic center of mass within 1 mm and inertia within 1%. Relative transforms drift ≤1 mm after 1,000 off-center impulses. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G011 | Standalone box casts | Test 500 translated or rotated box queries against analytic obstacles. First hit fraction error ≤0.001, correct obstacle ID and no world-state mutation on hits or misses. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G012 | Joint drives | Test sliders and six-axis constraints, each axis locked, limited and driven. Stay within 2 mm and 1° of limits, reach commanded speed within 5% and break once at the specified impulse. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G013 | Wheel physics | Drive a four-wheel fixture through acceleration, steering, braking, ramps and low-grip turns. Static sag and stopping distance within 5% of reference, lower grip increases slip and airborne wheels exert no traction. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G014 | Local gravity | Cross three overlapping gravity and damping zones in all six insertion orders. Match priority and combination rules at every boundary. Restore world values on exit within one tick. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G015 | Destruction | Use a three-level pre-authored fracture tree with 100 fragments. Below-threshold impacts release none. Threshold crossings release the specified children once, conserve mass within 1% and clean up debris on reset. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G016 | Buoyancy | Float three shapes at known densities in still and moving water. Equilibrium depth within 2 cm of reference and wave response within 5% of reference amplitude. No residual forces after leaving water. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G017 | Platform carry | Apply P26 in full. Verify rotating and translating supports, ten revolutions, ≤1 cm drift and correct jump and release velocity at all three tick rates. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G018 | Physics endurance | Apply P33 in full. Record all 36,000 ticks, 1,000 fast-body results and p95 physics time ≤8 ms. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G019 Rendering

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G019 | Indirect light | Apply P18 to hidden sources, thin walls, transparent receivers and cuts. Check every region, two-frame response and ≤5 ms extra GPU p95. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G020 | Irradiance volumes | Move 20 receivers through a supplied 4 × 4 × 4 probe grid including cell edges. Compare 240 samples to reference interpolation within 2% and require no light across sealed partitions. Exercise a browser volume representation without requiring native baking. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G021 | Probe selection | Apply P19 with four probes, individually selected instances and centroid error ≤2 px. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G022 | Reflected surfaces | Compare three roughness levels over 120 moving-camera frames. Reflection blur must increase with roughness, masked RGB error ≤5 and offscreen samples switch to the chosen probe within one frame. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G023 | Ambient occlusion | Render four depth fixtures at three radii. Occluded region error ≤5 RGB units, flat exposed area darkening ≤2% and disabled output identical to baseline. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G024 | Many local lights | Render 256 moving lights against an exhaustive lighting reference across 120 frames. No missing visible contributions, RGB error ≤2 and ≥30% lower GPU p95 than brute force. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G025 | Cloud shadows | Move a cloud layer across a sunlit fixture for 240 frames. Shadow centroid error ≤2 px, transmittance within 5% of reference and zero residual shadow with clouds off. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G026 | Temporal reconstruction | Reconstruct 1080p from 720p for a 240-frame pan, reveal and cut. Static-edge shimmer RMS ≥25% lower than bilinear scaling, ghost pixels below 1% of reveal mask within two frames, cut clears history immediately. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G027 | Selective shading | D1 approved. Browser test uses three detail regions at 1080p. Preserve center RGB error ≤2 and reduce GPU p95 ≥15% versus uniform shading. Disabled mode is byte-identical. Record hardware VRS separately as untested. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G028 | In-game ray effects | D2 approved. Browser test uses 100 reflected, occluded and missed rays against analytic geometry. Require correct hit IDs, distance error ≤1 cm and effect overhead ≤4 ms GPU p95. No offline film renderer or hardware parity claim. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G029 | Texture paging | Traverse a 16,384² tiled surface under a 64 MiB resident page limit. Reverse ten times, cancel 10% of requests and require zero blank tiles, valid coarser fallback and no stale pages after unload. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G030 | Hidden-object culling | Move through ten rooms with 1,000 objects. Reduce submitted hidden objects ≥80% versus frustum-only rendering. Match visible IDs in all 120 reference views including doors opening and abrupt cuts. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G031 | Decal projection | Apply P22 across corners, curved surfaces and steps. Seams ≤1 px, no excluded receivers, exact rewind and zero retained marks. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G032 | Material decals | Project color, normal, roughness, metallic, occlusion and emission separately and combined. Compare 100 samples per channel within 0.02 normalized units and 2° for normals. Untouched channels remain identical. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G033 | Deformation alignment | Apply P21 with 1,000 visual rays, normal, motion, depth and shadow references. Collision geometry remains unchanged. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G034 | Parallel game workloads | D3 approved. Proposed test runs 65,536 game-state elements for 120 steps. Compare browser GPU and CPU paths within 0.0001 normalized units, verify ordered results, cancellation and recovery on device loss. Require no second renderer. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G035 | Authored visuals | Apply P25 to all 36 captures and the 120-frame pan. Retain ≥95% of marked small details in realistic, cel and anime looks. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G036 | Viewport recovery | Apply P30 to 20 draw failures and 20 context losses. One loop, no lost state, bounded recovery and useful permanent-loss diagnostics. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G037 Worlds

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G037 | Mesh streaming | Apply P20 with ≥10 million source triangles, ≤128 MiB resident and ≤192 MiB peak payload. Match silhouettes within 2 px and leave no uncovered seams. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G038 | Large world traversal | Apply P28 to 4,096 cells and 1,000 saved NPCs. Maintain ≤1 mm local error, nine-cell residency and complete save recovery. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G039 | Multiple world sources | Track three separated cameras through 100 cell changes. Keep the union of three 3 × 3 windows within 27 resident cells. Load shared cells once, switch layers independently and show a proxy for every visible unloaded settlement. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G040 | Terrain cover | Blend four material weight maps and populate 50,000 grass and tree instances. At 100 sampled points weight error ≤0.01. Match seeded density, distance tiers and wind phase on replay. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G041 | Procedural regions | Regenerate 64 seeded cells in three load orders with ten exclusion zones. Match placement hashes across orders, zero forbidden placements or seam duplicates and unchanged hashes for unaffected cells. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G042 | Connected water | Join a lake, river and ocean. Sample 100 shore and flow points. Surface gaps ≤1 cm, flow direction within 5° and exactly one underwater transition on each of 20 crossings. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G043 | Spline traversal | Sample 1,000 points on line, arc and closed-loop paths. Distance and nearest-point error ≤1 cm, tangent error ≤1°, constant-speed error ≤1% and no orientation flip at the join. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G044 | 3D piece grids | Place 1,000 rotated pieces and replace 100. Visual, collision and walkable cell IDs must agree after every edit, save and reload. Unload leaves zero owned resources. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G045 Animation and crowds

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G045 | Motion matching | Run 1,000 trajectory queries on 10,000 supplied pose samples. Chosen cost within 1% of exhaustive search, deterministic tie-breaking and p95 search ≤2 ms. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G046 | Motion warping | Align 100 supplied approach clips to reachable moving and fixed targets. End error ≤2 cm and ≤2°. Outside the warp window preserve authored deltas and never apply root motion twice. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G047 | Multi-effector IK | Test 100 reachable targets on three- and seven-joint chains and a four-effector rig. Endpoint error ≤1 cm, joint limits respected and unattainable targets yield finite bounded output. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G048 | Animation graphs | Replay 100 nested state transitions with blend spaces, masks and interruptions. Require exact state and event sequence, normalized weights within 0.001 and unchanged unmasked joints. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G049 | Crowd interpolation | Apply P23 to 240 samples at each source rate. Require the complete seven-pass comparison, CPU fallback and nearest sampling compatibility. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G050 | Repeated skinning | Apply P17 to 2 → 6 → 12 → 200 → 2 actors. Reduce calls and pose uploads ≥75% each with matching IDs, masks, materials, transparency and attachment order. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G051 | Full-detail throughput | Apply P16 to each of the four unchanged 200-GLB cases. Target 16.67 ms p95 and 25 ms p99 at 1080p. Never substitute the tiered P07 crowd. | [Local pass](benchmarks/full-detail-018.md#local-shape-cache) | ? | ? | ? |

### G052 Particles

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G052 | Particle kernels | Apply P24 to all twelve presets at all three counts. Require exact gameplay queries, bounded image error and zero steady instance uploads in GPU mode. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G053 | Particle contacts | Run 1,000 seeded particles against planes and spheres with bounce, death and collision callbacks. Contact position error ≤1 cm, no tunneling and one event per contact. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G054 | Particle forces | Compare 1,024 seeded particles under point, volume and vector fields for 120 ticks. Position error ≤1 cm against an independent integration reference. Disabling each field removes its force next tick. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G055 | Subemitters | Exercise 100 birth, collision and death triggers each. Child counts and event order match reference, inherited velocity and color error ≤0.001, no duplicate triggers on seek. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G056 | Trails and ribbons | Render 100 trails, ribbons and supplied mesh particles over 240 samples. Endpoint error ≤1 px, no connection across respawns and zero surviving trail buffers after disposal. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G057 | Effect modules | Reuse three ordered modules across two coupled emitters. Over 600 ticks match reference events and state, reject a cyclic dependency before mutation and reset both emitters reproducibly. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G058 AI and gameplay

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G058 | Crowd rerouting | Apply P27 with 100 agents, 20 layouts and independent reachability checks. Replan within 15 ticks and report unreachable cases within 120. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G059 | Navigation generation | Build walkable areas from ten supplied browser scenes. Apply 100 local edits. Match full-rebuild reachability for 500 queries, unchanged tiles retain identity and no route crosses a newly blocked surface. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G060 | Traversal links | Exercise one-way jumps, ladders and doors with 30 agents. Enforce authored cost, direction and capacity. Release all reservations on completion, cancellation or despawn. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G061 | Tactical queries | Score 500 candidate positions per query on 20 maps for cover, attack range and concealment. Match exhaustive legal winners with deterministic ties, including empty sets. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G062 | AI senses | Replay 200 visible, audible, damage and friendly stimuli. Match detection, occlusion and team rules and expire memory within one simulation tick of the configured time. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G063 | Interaction slots | Let 100 agents contend for ten slots over 500 requests. Never double-book, respect eligibility and free reservations within one tick of cancellation. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G064 | Gameplay tags | Run 200 hierarchical match, exclusion and compound queries against an independent truth table. Reject cycles and preserve identical results after serialization. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G065 | Ability execution | Replay 100 activation, cancellation, cooldown, stack and server-rejection sequences. Match exact resource totals, expiry ticks, rollback state and single delivery of each confirmed effect. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G066 | Entity queries | On 10,000 entities perform 1,000 component edits. Compare each query with a reference scan. Zero stale IDs, deterministic system ordering and identical final snapshots on replay. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G067 | Browser jobs | Run 1,000 dependent tasks in serial and with two and four Web Workers. Require identical outputs, zero early reads, rejection of cycles, successful cancellation and serial fallback when workers are unavailable. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G068 Networking

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G068 | Browser transports | Connect two client tabs via WebSocket and WebRTC data channels in separate runs against local fixtures. Exchange 1,000 messages per mode, verify configured ordering and reliability, 20 reconnects and zero leaked connections. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G069 | Remote actions | Exercise 100 valid, 100 malformed and 100 unauthorized calls. Deliver each accepted call only to intended recipients. Reject all invalid calls without state changes. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G070 | Network relevance | Use 32 clients and 1,000 entities. Match per-client visible sets for 600 ticks, send zero restricted updates and deliver newly relevant high-priority state within two ticks under a fixed bandwidth budget. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G071 | Reconnect isolation | Apply P31 beyond 4,096 events and 128 input frames. Healthy clients continue, fresh clients resynchronize within 120 ticks and no confirmed event repeats. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G072 | Network endurance | Apply P32 at 32 clients for 30 minutes. Verify step budget, impaired delivery, reconnects, backlog bounds and exact drained state. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G073 | Browser game authority | Start a headless authority for a browser game with no DOM, IDE or native game package. Connect eight browser clients. Run 20 start, save, stop and restore cycles with exact state hashes and zero leaked sockets. Hosting stays external. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G074 Audio

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G074 | Mixer routing | Route test signals through four buses, two sends and EQ, compression, limiting, delay and reverb stages. Match offline control levels within 1 dB and delay within one sample. Reject feedback cycles. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G075 | Mixer snapshots | Repeat 50 snapshot transitions and ducking events. Reach target gain within 0.5 dB and attack and release within one audio processing block. Restore prior user volume. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G076 | Acoustic obstruction | Move a source through three rooms and ten obstructions. Match authored attenuation within 1 dB and select the correct reverb zone at all 100 checkpoints. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G077 | Doppler | At 20 approach, stationary and receding velocities compare frequency to analytic Doppler shift within 1%. Never emit invalid rates on teleport. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G078 | Spatial output | Verify six- and eight-channel routing with isolated channel impulses in an offline browser audio graph. No unintended channel over −60 dB. Stereo fallback retains every source. No physical speaker certification. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G079 | Game audio input | Use simulated microphone and MIDI input plus a generated signal buffer through browser interfaces. Process 100 timestamped events in order, reject denied access without capture and release every track on stop. No recording service. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G080 | Sound variation | Run 1,000 selections with a fixed seed. Require exact sequence replay, configured sequential wrap, pitch and gain within bounds and zero missing eligible entries. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G081 Input and UI

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G081 | Composite controls | Replay 100 chord, modifier, axis and hold combinations. Match expected action edges and axis values within 0.01. Clear held state on blur and remap. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G082 | Gamepad feedback | Use a simulated browser actuator for 50 play, stop, pause, resume and disconnect sequences. Match requested durations and strengths, stop on disconnect and handle unavailable haptics without throwing. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G083 | Pointer lock | Exercise 20 enter, escape, focus loss and reacquisition cycles. Match relative deltas exactly. Zero stale motion after unlock and usable fallback on denial. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G084 | Sensor input | Replay 100 motion, tilt, pressure and gyroscope samples. Normalized error ≤0.01. No access before permission, no stale values on denial and no remaining listeners after disposal. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G085 | Composed text | Exercise Japanese and Chinese composition, multiline edits, selection and candidate placement. In 50 sequences require exact committed text, no duplicate key action and caret alignment within 2 CSS px. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G086 | Rich text | Render 30 nested style, link and inline image fixtures. Verify exact measured spans, link hit boxes within 1 CSS px and zero execution of embedded markup. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G087 | Advanced widgets | Navigate trees, multi-column views, pickers and dropdowns by keyboard and pointer. Match 100 expected selections. A 10,000-row list draws at most two viewport lengths and preserves focus on recycle. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G088 | Drag and drop | Run 50 mouse and touch sequences. Match previews and legal destinations, commit once, and leave source state unchanged on cancel or rejection. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G089 | Locale rules | Test four locales including six Arabic plural categories. Match 100 expected forms and contexts after gettext import. Pseudo-localization preserves all placeholders. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G090 | Bidirectional UI | Compare 30 mixed Arabic, Hebrew, Latin and numeric screens. Require correct reading and focus order, mirrored anchors within 1 CSS px and zero clipped controls at two text scales. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G091 Game assets

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G091 | External glTF | Apply P29 to authorized external buffers and images. Resolve relative references through the host, reject disallowed references and release partial loads. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G092 | Texture transcoding | Apply P29 to ETC1S and UASTC on compressed and fallback paths. RGB error ≤3, budgets enforced and zero leaked resources on cancellation. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G093 | glTF extensions | D4 approved. Register two approved runtime handlers. Test ten valid and ten malformed, unknown or conflicting assets. Required unknowns fail before mutation, optional unknowns skip safely and unregister restores default behavior. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G094 | Content catalogs | Resolve 100 labeled assets with shared dependencies. Over 20 catalog changes fetch only changed bytes, retain shared leases until last release and preserve the old catalog after interrupted downloads. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G095 | Browser build assets | Apply P34 to two browser texture and quality variants. Changing one source rebuilds exactly its dependency closure. Clean and incremental builds yield identical content hashes for both. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G096 | Optional content packs | Install, unload and replace three optional browser game packs 20 times. Preserve base installation and shared assets, reject incompatible versions and keep existing game state on failure. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G097 Platform support

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G097 | Native PC player | Excluded by owner. No browser milestone requirement for an executable independent of a browser. | Excluded | — | — | — |
| G098 | Native mobile builds | Excluded by owner. No native packages, platform plug-ins or store submission. | Excluded | — | — | — |
| G099 | Native window management | Excluded by owner. Browser canvas and fullscreen behavior remain supported. | Excluded | — | — | — |
| G100 | Native OpenXR | Excluded by owner. No native headset package or OpenXR integration. | Excluded | — | — | — |
| G101 | Augmented reality | Excluded by owner. No AR sessions, planes, anchors or real-world depth work. | Excluded | — | — | — |
| G102 | Physical and operator testing | Excluded by owner. Historical device records stay separate and earn no 0.18.0 credit. | Excluded | — | — | — |
| G103 | Platform lifecycle | Excluded by owner. No new cross-platform launcher, cache replacement, distribution or rollback qualification. | Excluded | — | — | — |

### G104 Profiling and tooling

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G104 | Allocation tracking | Apply P15, including all twenty injected faults. Known allocations within 1%, no false positives in the clean run and explicit unknown counters. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G105 | Frame inspection | Export a browser frame with 100 draws, three passes and two intermediate targets. Inspect each draw, binding and shader state, replay selected prefixes and match ten reference readbacks. The inspector UI stays in Maverick IDE. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G106 | Cross-thread profiling | Correlate 1,000 worker jobs, async loads and render submissions across 600 frames. Match all causal IDs, CPU timestamps within 1 ms of the test clock and missing GPU samples reported as unknown. Apply P15 overhead limit. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G107 | Runtime extensions | Load and unload three trusted game extensions 100 times. Resolve dependencies in order, reject cycles, roll back failed setup and leave zero registrations, leases or listeners after unload. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G108 | Project readiness | Apply P34 and P36 together. Reproduce all ten diagnostics and compile the documented examples against the installed package without sibling sources. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G109 Cameras and prefabs

| ID | Capability | Proposed acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G109 | Group framing | Track two to eight weighted moving targets over 600 frames at three aspect ratios. Keep all reachable bounds within a 5% safe margin, weighted centroid within 2% of reference and explicit fallback for impossible framing. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G110 | Camera priority | Replay 100 competing priorities, interruptions, blends and returns. Select the correct camera each tick, match reference curves within 1 cm and 0.5°, and resume the prior camera without a one-frame jump. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |
| G111 | Prefab inheritance | Resolve 100 instances across three nested levels and 20 base changes. Propagate every inherited change, preserve explicit overrides after serialization and reject cycles without partial scene mutation. | [Local pass](engineering/tasks/MAV-150.md#evidence-by-requirement) | ? | ? | ? |

### G112 Additional browser requirements

| ID | Capability | Acceptance test | Local | Unity | Unreal | Godot |
|---|---|---|---|---|---|---|
| G112 | 2D shape sweeps | Sweep a circle, rotated box, polygon or segment along a straight path against a fixed target. Verify first impact within 1e-6 of analytic examples, initial overlap, tangency, thin obstacles, concavity, filtering, end contact, misses and no mutation. | [Local pass](COMPETITOR-REVIEW-018.md#verification-results) | ? | ? | ? |
| G113 | Game speed | At 60 Hz, 120 frames at 0, 0.5, 1 and 2 times speed give 0, 60, 120 and 240 fixed updates. Keep draws and FPS on real time, five-step cap, pause and debugger stepping. Reject negative and nonfinite rates. | [Local pass](COMPETITOR-REVIEW-018.md#verification-results) | ? | ? | ? |
| G114 | Local players | Four simulated pads, sparse indices, one player per pad, rising-edge join, capacity limit, disconnect, leave and reassignment without stale input. | [Local pass](COMPETITOR-REVIEW-018.md#verification-results) | ? | ? | ? |
| G115 | Input contexts | Layer menu and vehicle controls over gameplay. Verify priority, shared controls, unaffected actions, held keys and out-of-order removal. | [Local pass](COMPETITOR-REVIEW-018.md#verification-results) | ? | ? | ? |
| G116 | Screen projection | Public perspective and orthographic projections and picking rays agree within 1e-6 across view offsets, zoom, rotation and vertical views. Reject points behind the camera. Use in Office. | [Local pass](COMPETITOR-REVIEW-018.md#verification-results) | ? | ? | ? |

## Browser extensions for 1.0.0

See the [combined verification record](benchmarks/evidence-019.md) for the current state of each group. The [Cinemo roadmap addendum](ROADMAP.md#cinemo-requests-for-100) tracks M01–M10 separately alongside the original scope. Preserve the original register and count shared evidence once.

[Scope and acceptance](SPEC-019.md) · [live ledger and results](engineering/tasks/MAV-151.md). The following stable references extend the register. F1 is the existing G051/P16. B2, B3, C2, D2 and G2 record evidence. No duplicate G passes or changes to exclusions.

- [019-A1](engineering/tasks/MAV-151.md#019-a1) · G019–036, G050, G116
- [019-A2](engineering/tasks/MAV-151.md#019-a2) · G036, G105
- [019-A3](engineering/tasks/MAV-151.md#019-a3) · G036, G083, G095
- [019-A4](engineering/tasks/MAV-151.md#019-a4) · G019–036, G049–050, G116, P25
- [019-A5](engineering/tasks/MAV-151.md#019-a5) · G034, G067
- [019-A6](engineering/tasks/MAV-151.md#019-a6) · M03 · Independent actors · A4, F1
- [019-A7](engineering/tasks/MAV-151.md#019-a7) · M06 · Resolved camera queries · A4
- [019-A8](engineering/tasks/MAV-151.md#019-a8) · M05 · Render pass definitions · A4, G1
- [019-A9](engineering/tasks/MAV-151.md#019-a9) · M10 · Frame determinism · A4, C2
- [019-B1](engineering/tasks/MAV-151.md#019-b1) · G001–018, G112, P26, P33
- [019-B2](engineering/tasks/MAV-151.md#019-b2) · P26, P33
- [019-B3](engineering/tasks/MAV-151.md#019-b3) · G009–018, P26, P33
- [019-B4](engineering/tasks/MAV-151.md#019-b4) · G059–060, G063, P03, P27
- [019-B5](engineering/tasks/MAV-151.md#019-b5) · M07 · Animated contacts · B1
- [019-B6](engineering/tasks/MAV-151.md#019-b6) · M08 · Runtime constraints · B1
- [019-B7](engineering/tasks/MAV-151.md#019-b7) · M09 · Animation diagnostics · B6
- [019-C1](engineering/tasks/MAV-151.md#019-c1) · G019–028, G030–033, P18–19
- [019-C2](engineering/tasks/MAV-151.md#019-c2) · G035–036, P21, P25
- [019-C3](engineering/tasks/MAV-151.md#019-c3) · M01 · Indirect light · C1, C2
- [019-D1](engineering/tasks/MAV-151.md#019-d1) · G064–067, G107, P01
- [019-D2](engineering/tasks/MAV-151.md#019-d2) · G104, G106, P34, P36
- [019-E1](engineering/tasks/MAV-151.md#019-e1) · G029, G037–039, P06–07, P20, P28
- [019-E2](engineering/tasks/MAV-151.md#019-e2) · G091–096, P09, P29, P34
- [019-E3](engineering/tasks/MAV-151.md#019-e3) · M02 · First complete frame · E1, E2, A4
- [019-F1](engineering/tasks/MAV-151.md#019-f1) · G051 / P16
- [019-F2](engineering/tasks/MAV-151.md#019-f2) · G104–106, P15
- [019-F3](engineering/tasks/MAV-151.md#019-f3) · G049–051, P07
- [019-F4](engineering/tasks/MAV-151.md#019-f4) · G081–084, G100 excluded
- [019-G1](engineering/tasks/MAV-151.md#019-g1) · G095, G108, P04, P36
- [019-G2](engineering/tasks/MAV-151.md#019-g2) · P13
- [019-G3](engineering/tasks/MAV-151.md#019-g3) · G094, G096, G108, P36
- [019-G4](engineering/tasks/MAV-151.md#019-g4) · M04 · Spatial audio routing · G1

## 1.0.0 browser extension

The [ten-engine review](COMPETITOR-REVIEW-019.md) defines the acceptance cases. These IDs extend the register without reopening the prior passes. Keep the evidence and comparison status separate.

| ID | Browser outcome | Local evidence | Matched rival run |
|---|---|---|---|
| [G117](COMPETITOR-REVIEW-019.md) | Hex and staggered Tiled imports | [Tile cases](../test/tile-import019.test.ts) | ? |
| [G118](COMPETITOR-REVIEW-019.md) | Timed tile animations | [Tile cases](../test/tile-import019.test.ts) | ? |
| [G119](COMPETITOR-REVIEW-019.md) | Alpha image masks | [Mask checks](../packages/render3d/test/render-masks19.mjs) | ? |
| [G120](COMPETITOR-REVIEW-019.md) | Inverted nested clipping | [Mask checks](../packages/render3d/test/render-masks19.mjs) | ? |
| [G121](COMPETITOR-REVIEW-019.md) | Static runtime lightmaps | [Lighting checks](../packages/render3d/test/render-bake19.mjs) | ? |
| [G122](COMPETITOR-REVIEW-019.md) | Game video playback | [Playback checks](../packages/render3d/test/render-video19.mjs) | ? |
| [G123](COMPETITOR-REVIEW-019.md) | Precomputed visibility cells | [Cell checks](../packages/render3d/test/visibility-cells.test.mjs) | ? |
| [G124](COMPETITOR-REVIEW-019.md) | Asynchronous visibility queries | [Depth checks](../packages/render3d/test/render-visibility19.mjs) | ? |

## Reference manuals

Use the same documentation families as the [original comparison](ENGINE-COMPARISON-017.md). Record the actual executable version separately. Manuals identify scenarios, never measured results.

| Reference | Scenario anchors |
|---|---|
| [Unity 6.0](https://docs.unity3d.com/6000.0/Documentation/Manual/UnityManual.html) | [Profiler](https://docs.unity3d.com/6000.0/Documentation/Manual/Profiler.html), [continuous collisions](https://docs.unity3d.com/6000.0/Documentation/Manual/ContinuousCollisionDetection.html) |
| [Unreal Engine 5.9](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation) | [Lumen](https://dev.epicgames.com/documentation/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine), [Nanite](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) |
| [Godot 4.5](https://docs.godotengine.org/en/4.5/) | [Decals](https://docs.godotengine.org/en/4.5/classes/class_decal.html), [character bodies](https://docs.godotengine.org/en/4.5/classes/class_characterbody3d.html), [rendering](https://docs.godotengine.org/en/4.5/tutorials/rendering/index.html) |
