# SPEC-015 · Avatarium runtime requests

**Local candidate tested.** See [results and limits](benchmarks/production-015.md). See [MAV-147](engineering/tasks/MAV-147.md) and the [candidate guide](MAVERICK-015.md).

## Evidence and scope

Source material in Avatarium includes `docs/MAVERICK-REQUEST.md`, `docs/audits/ENGINE-OWNERSHIP-015.md`, `docs/MAVERICK-014.md` and the earlier comparisons in `docs/MAVERICK-013.md`. All measurements below are **Avatarium reports**. Keep these distinct from Maverick fixture results.

Compare the published `@morvillestudios/maverick@0.14.0` (reported integrity prefix `sha512-B9H3quRo`) with a packed candidate in isolated consumers. Record full integrity, fixture hashes, versions, settings and device. The reference used Node 22.24.0, Windows x64, Three.js 0.180.0 and headless Edge 159 on AMD Radeon 0x1638 with ANGLE D3D11. Record differences when hardware is unavailable.

Reproduce each engine issue first using local, redistributable fixtures. Keep exact host observations distinct from equivalent synthetic controls. If exact matching needs unavailable inputs, document the gap. No test or build may require a sibling checkout, private archive, online service or copied engine source. Both original projects remain read-only. Avatarium owns its editor, release adoption and product tests. Cinemo owns its own film tests.

For each ID, check existing public behavior before designing additions. If sufficient, publish a working usage example and measured evidence. Otherwise propose a backward-compatible extension under the single Maverick package. Record the import, types, units, lifecycle, failure cases, minimal reproduction, before and after results, unresolved limitations, opt-out and rollback. Keep existing API paths, types, defaults and diagnostics. Review breaking, architectural or dependency changes with the owner first.

## First priority

### M15-01 · Let supported bodies rest and wake again

Start with [CharacterPhysics3D](../packages/render3d/src/physics.ts). Investigate settling before designing a cheap frame-level rest or motion summary. Polling `checkpoint()` for four seconds produced 240 snapshots containing 3,840 body records. Measure CPU and allocation cost separately. Keep checkpoints for replay.

- Recreate the fitted idle control at weight and structure 50, phase 0.31, 16 bodies, ten hand probes, joint stops, 32 iterations, four substeps, 60 Hz, floor y=0 and zero initial motion. Hit `spine_upper` once at world point [0, 1.3800123435191642, 0.12715590938751298] m with impulse [0, 0.00023494094683807685, −54.99999999949822] N·s and maxSpeedChange 6. Advance up to 1,200 ticks without further input.
- Cannon slept at tick 216. Maverick stayed active through tick 1,200. At ticks 600 and 1,200 the right foot measured 0.06457 and 0.04243 m/s, and 0.61707 and 0.40612 rad/s. The adapter required all bodies to have combined velocity and angular magnitude below 0.1 for 33 consecutive ticks. Its longest quiet stretch was one tick.
- Isolate floor contacts, constraints, damping and adapter thresholds. Report separate linear and angular limits, jitter, quiet ticks and time to rest. Require sustained rest within the window for stable supported bodies without freezing sliding, free fall or external motion. Never freeze on a timeout.
- Wake the same instance with a hand impulse or moving obstacle. Continue from the current tick and verify identical replay after restore. Cover recovery, inactive and baked channels, disposal, the five fitted releases, launch momentum, joint stops, fingertip clearance and second hits. Avatarium decides when to stop redrawing and retains its Cannon default until its own acceptance.

### M15-02 · Pick the closest live collider

Review `queryRigHits3D`, `pickScreen` and XR `pickScene3D`. The first compares rigs and the others target screen content or rendered surfaces. Evaluate a renderer-independent finite segment query on validated current shapes and probes. Avatarium fits the proxies. Its reference converts 65 spheres to 16 primary shapes plus ten hand probes.

- Return the nearest eligible body and shape or probe, world point, normal and distance in metres, or a miss. Define filtering, ties, inside origins and zero length. Reads must preserve time, velocities and checkpoints. Assess a shared perspective and orthographic camera-to-ray helper.
- Cast from (0,0,2) to (0,0,−2) against radius 0.25 m spheres at z=0 and −1. Expect distance 1.75 m, point (0,0,0.25), normal (0,0,1). Filter the front sphere for 2.75 m. Stop at z=0.5 for a miss. Include rotated capsules, boxes and a lone fingertip probe.
- In the fitted reference, aim from (0,1.38,3) at (0,1.38,0), FOV 0.8 radians, aspect 1, near 0.01 and far 80 m. At rest, normalized screen (0.95,0.99) misses and (0,0) hits `spine_upper`. Check moving and restored poses against their current locations. Pass the hit point to `impact` or `applyImpulse` and compare torque. A second off-centre hit must rotate without teleporting or restarting. Explain edge differences between capsules and sphere chains.

### M15-03 · Inspect a single live part

Review [SkinPart](../packages/render3d/src/scene.ts) and [live rendering](../packages/render3d/src/live.ts). Alpha cutoff alone cannot replace the editor's temporary scene traversal. Plan a draw-scoped per-part opacity or visibility override while retaining the existing callback.

Lock the camera on two skin parts with opaque geometry behind one. Cycle the selected part through 100%, 25%, 0% and 100%. Reveal the interior at 25% without opaque depth blocking. At zero remove the surface and shadow. Compare untouched and restored images exactly in material and Cel views. Exercise shared geometry, changed buffers, repeated toggles and failed draws. Record program and resource counts and check for leaks. Avatarium chooses the part, jaw controls and recipe exclusions.

## Next shared runtime capabilities

### M15-04 · Lightweight physics imports

Start with `ContactSurface3D`. Assess separation of `CharacterPhysics3D`, rig queries and `SecondaryMesh3D` where practical. Preserve `/production`, the `/physics` descriptor validator and existing type and class identities. Keep garment policy out. Avatarium measured 63 modules and 2,767,136 source bytes for `/production` versus two modules and 10,249 bytes for `/pose`. Measure startup separately from these graph sizes.

Check a clean Node process and a URL-loaded module worker with resolvable imports and no DOM, WebGL or Three.js initialization. Compare disposal and numerical results. Preserve the precision control from the ownership audit. Direct Float32 metre conversion produced a 72.17 mm outlier. Rounding grid coordinates first and converting to local metres in Float64 matched 1,873,920 cells and 354,288 projections. Keep adapter conversion and guided hair behavior with Avatarium.

### M15-05 · Blend reusable local poses before contact

Review [bindPose3D and sampleInto](../packages/render3d/src/pose-binding.ts), `layerPose3D` and existing actor weights. Evaluate a lightweight CPU blend into reusable typed storage with non-root XYZ translations, shortest-path XYZW rotations, explicit shared joint binding, neutral missing offsets and clear rejection of incompatible inputs.

Test reordered two-joint inputs at weights 0, 0.5 and 1. Require 0, 1 and 2 m and 0°, 45° and 90° with either quaternion sign. Cover masks, arbitrary roots, separate times, reverse seeks, unchanged inputs, buffer reuse and the 0.18 s fade at 60 Hz. Preserve one writer for root travel and existing loop wrapping. Avatarium owns edits and clamps the last bake sample explicitly.

Across 20 clips the reported cross-sampler peak error was 3.58e−7. All 1,465 rows passed 1e−5 but only 263 matched exactly. Require exact equality for repeated equivalent Maverick bindings and retain strict cache checks. Tolerance alone cannot authorize replacing a cache writer.

### M15-06 · Optional scene reflections

Assess reusable scene reflection support for live and reloaded materials under the lighting budget. Keep inexpensive studio highlights as the default. Avatarium supplies authored eye geometry, pigment, normals, roles and motion. Maverick owns probe selection, updates and cleanup.

At time zero compare 384 × 384 live and GLB views. Aim an orthographic camera from (0,eyeY,1) at (0,eyeY,0), height 0.2 m. Disable shadows. Compare no card with a red box scaled (0.1,0.15,0.01) at (±0.18,eyeY,0.32) m outside the image. Avatarium observed zero changed pixels. Reducing sunlight from 1.68 to 0.2 changed 4,686 live and 4,685 reloaded pixels as a control.

When enabled, reflections should move with the card, reverse direction and vanish on removal. Check camera orbit, animated gaze, material and Cel views, self-reflection, lid leakage and UV locking. Compare enabled and disabled GPU time and memory for one and ten actors. Keep off-camera contributors available to the reflection pass.

## Investigations

### M15-07 · Cel shader warning

Avatarium reported five X3595 warnings at (127,12–86) about gradients in a loop with varying iteration count. Both views rendered. No visual defect is established. Recreate the 1320 × 860 Rowan street walk at normalized time 0.25, capture the comparison, return and switch to Cel. Isolate the pass and inspect derivatives with diagnostics enabled. Any correction must retain defined sampling, clean linking, material behavior, silhouettes and ink. Record inconclusive results if the device or warning cannot be matched.

### M15-08 · Shared material timing

Keep sharing optional under [ADR 0055](adr/0055-actor-materials.md). One shared run reached 433.47 ms submission and a 441.77 ms frame interval. The repeat peaked at 9.93 ms submission against 16.48 and 10.70 ms with default materials. No engine cause is established.

Compare default and shared in both orders at 480 × 600, from (0,0.99,3.2) towards (0,0.99,0), FOV 0.65 radians. Stagger twelve dressed walkers over twenty 60 Hz samples. Keep independent tint and image controls. Separate six GLB reference exports from the 200 live instance benchmark. Only investigate a recurring stall. Trace program creation, resource reuse, driver waits and garbage collection. Use `FrameProfiler3D` separately for passes, programs, revision, CPU and available GPU samples. Record load and disjoint timings without overlapping queries.

## Lower priority

### M15-09 · Scheduled one-shot playback

Review `SoundMixer.play` and `mediaClock` before proposing a per-playback handle for an in-memory buffer. With authorized local speech scheduled 60 ms ahead, measure onset and elapsed playback error against the audio clock. Check suspend and resume, completion exactly once, cancellation before onset, replacement and independent concurrent handles. Avatarium owns voice generation, phonetics, facial animation and silent fallback. Cinemo owns direction and audio editing.

## Preserve existing behavior

Keep the skin roughness fix and painted fallback, `prepareFrameAsync`, `/pose`, additional impulses, cast leases and inspection, crowd planning, profiling, pass counters, descriptor validation and oriented contacts. Retain fitted launch velocities, recovery, replay, hand probes, triangle crossing, fixed pins, reusable pose buffers, removable sockets, scene cleanup, 2D behavior and independent imports. Keep Blender offline and live updates off baked channels.

Preserve [the garment handoff](AVATARIUM-HANDOFF-014.md) and [ADR 0054](adr/0054-garment-ownership.md). Avatarium's prepared garment trial exceeded 16.67 ms on 513 of 540 poses. Fitting, garment correction, cloth simulation, bake scheduling and acceptance stay there. Only isolate generic engine defects here. No replacement parser, profiler, crowd engine, garment solver or automatic retirement of host code. Each host owns its rollout and can revert its adapter, manifest, lockfile, routes and hashes together to 0.14.0.
