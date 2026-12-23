# Avatarium comparison plan

**Current ownership.** [Garment ownership and compatibility](adr/0054-garment-ownership.md) supersedes earlier garment assignments. Avatarium owns garment construction, fitting, garment-specific collision correction, cloth behavior and animation baking. Existing APIs remain available. Specialized solver work in Maverick is paused. Prioritize generic runtime physics, animation playback, material rendering and scene performance. Cinemo owns direction and film production.

Approved tests for [MAV-145](engineering/tasks/MAV-145.md). All numbers below describe the earlier Avatarium run or future targets. Use the [shared comparison rules](engineering/tasks/MAV-145.md#comparison-rules) for new results.

Avatarium owns model, rig, action, material and fitting authoring, local AI jobs, Blender integration, release writing and independent checks. Blender can supply modeling, grooming, weighting, animation and offline simulation. Maverick interprets exported data in an editor, game or film. Keep private references, editable files and authoring tools out of playback. Use existing assets while AVA-33 onward is still planned.

## Current use in Avatarium

The editor import map and tooling/viewport.mjs resolve the installed package. In src/viewport.js Maverick's mountViewport renders Avatarium's fitted arrays. The crowd simulator uses CrowdDirector3D while Avatarium chooses actions and samples its editable rig. LoadingSession loads the base asset. The export tools use inspectGLB, assetHash and castEntry. The live editor still creates LiveFit, SecondaryRig and Ragdoll locally. The comparison harness exercises Maverick's corresponding runtime candidates separately. Keep the successful [0.12.0 development replay check](engineering/tasks/MAV-145.md#version-evidence) as a regression case.

## A1 · Load the same character before and after Blender

Use Rowan in Street, Amara in Beach and Ellis in Weekend. Compare each dressed GLB with its Blender round trip in a clean engine consumer. Avatarium's Blender reimport check and a browser playing the resulting files answer different questions.

- Start with `inspectGLB`, `assetHash`, `CastLibrary3D` and `bindPose3D` from `@morvillestudios/maverick/production`. Check current behavior before extending it. Reuse the validated GLB parser for proposed skin, rig, socket, named morph and JSON/binary range information. Keep the existing clip result compatible.
- Verify hierarchy, fitted rest and inverse bind transforms, weights, material and image assignments, motion and morph tracks. Resolve stable joint and action IDs. Use right-handed metres, +Y up, +Z character forward, local xyzw rotations. Convert axes once at the authoring boundary. Compose actor, posed joint and socket offset once. Refit or reject unsupported non-uniform scales.
- Compare all 55 fixture joints at frames 0, 1, 7 and 12 with **less than 2 mm error per joint**. Keep the loader rig-independent. Also compare local quaternion orientations, non-root translations, root travel, interpolation, scale, first sample, speech, facial weights and sockets. Report angular, weight and material differences separately. Agree tolerances before treating those checks as passed.
- Reject unsupported required extensions, missing images, invalid skins, incompatible anchors and stale binding identities with the asset and failing field. Preserve existing saves. Never infer compatibility from matching clip names.

## A2 · Make impacts and falls measurable

Avatarium's `tests/lib/compare-falls.mjs` uses 16 bodies, 15 linked pairs, four substeps and 240 output frames at 60 Hz. Start at 31% of each clip. Use 32 iterations for the main comparison. Keep the five-iteration cost study separate. The collision shapes and constraint models differ. Review the mapping before attributing differences to a solver.

| Case and build | Final pelvis in cm, Avatarium / 0.11.0 | Worst pivot separation in mm, Avatarium / 0.11.0 |
| --- | ---: | ---: |
| Idle 50 | 9.1 / 84.4 | 11.0 / 74.0 |
| Jump 15, chest hit | 1.9 / 79.0 | 2.8 / 91.5 |
| Combat 60, shin hit | 4.0 / 80.0 | 29.1 / 73.1 |
| Run 85, hand hit with inherited motion | 14.6 / 77.2 | 5.2 / 131.7 |
| Idle 50, deliberate spin control | 9.1 / 44.0 | 11.0 / 49.5 |

1. **Direct impulse.** A −45 N·s Z impulse produced −221.34 N·s total for the chest and −885.38 for the shin. In [CharacterPhysics3D.fall](../packages/render3d/src/physics.ts) the selected mass sets a velocity applied to every ragdoll body. Compare a total-mass launch, a selected-body hit and an off-centre hit. Measure change in total momentum, angular response and inherited motion. Preserve existing launch behavior for callers. Evaluate a distinct point-impact operation if needed.
2. **Matched starting motion.** Use checkpoint and restore to match every body's initial linear and angular velocity. Verify equality before stepping. Compare compound contacts including fingers, torque from contact, hinge and cone limits, drift, settling, frame 31 replay, recovery, controller return and cost. Reserve imposed spin for the control.
3. **Pass separately.** Require all five cases below 45 cm pelvis height **and** 45 mm worst pivot gap. Target the stronger result for each metric in each row. Preserve near-zero floor penetration in the four unforced-spin cases. Improve spin penetration from 33.6 mm toward 4.9 mm or better using identical probes. Record solver-only median step times against the historical 39.73–48.03 ms versus Avatarium's 2.79–3.91 ms. Do not mask a quality loss with fewer iterations.

## A3 · Clothing, hair and material response

| Test | Preserve or improve |
| --- | --- |
| Bandana and layers | Keep all ten roots fixed for 60 running steps on the 170-vertex bandana. Preserve particle separation. Clear the separated-vertex triangle crossing that remained after 18 steps. Check seam welds, skin, inner and outer panels, self-contact, folds, collars, trim and hardware independently. |
| Weight and wind | The 40 g and 160 g presets gave 0 mm tip difference in the tested binding versus 31.53 mm in Avatarium. Transfer authored response and motion inputs first. Compare trajectories, edge stretch and visible drape at rest, walking and running with still air and crosswind. |
| Hair and secondary joints | Moving-shoulder checks improved from 27 to 10 flags with better proxies. Target zero of 1,800 samples. Also test independent geometry, several lengths and builds, inertia, travel and damping through turns, stops and strikes. A depth-grid flag alone cannot establish exact mesh contact. |
| Full clothing | The shorts, tee and gilet have 929, 2,320 and 1,620 vertices. Try calibrated proxies and a reduced cage driving the render mesh within the existing 256-point and 2,048-edge SecondaryMesh3D limits before raising budgets. Test crouches, kicks, transitions and 90-frame falls at weights 15, 50 and 90. Preserve zero visible skin crossings in those fall fixtures. |
| Appearance | Compare weave, seams, normals, roughness, metal, tint, transparent hair and cel shading under the same camera and lighting before and after reimport. Share [Cinemo's light checks](CINEMO-RENDERING-PLAN.md#c1--light-and-color). Track any existing baked contact defects from AVA-15B separately. |

## A4 · One evaluated pose for preview, game and bake

Reuse `rigPlayback3D`, checkpoints, `Wearable3D`, `SecondaryMesh3D`, `performanceTrack` and `facialTrack3D`. Compare forward, shuffled, repeated and boundary samples, loops and cuts. Evaluate skeleton, face, root, socket position and orientation together. Test caller-owned typed arrays for local transforms, skinning matrices in binding order, corrected geometry and normals. Compare each baked channel to live output at the same timestamp. Apply root, gravity and secondary motion once. Avatarium encodes the bake. Cinemo selects the cue.

Compare CPU and GPU results for posed displacement across skin, clothes and trim. Verify invalidation on seeks, no second fit on slider release and independent geometry checks. Separate fitting the source asset from correcting a posed surface at runtime.

## A5 · Reuse and performance

- Start with a static prop, a non-human hierarchy, two builds sharing a removable helmet, a skinned actor and a mid-walk outfit swap. Use a synthetic helmet until AVA-38. Check pivots, sockets, exclusion rules, missing dependencies, independent borrowers, failed swaps, disposal and four visual tiers (cinematic, gameplay, crowd, RTS). Keep hit authority independent of visual detail.
- Reuse `validatePhysics` and `openPhysics` from `@morvillestudios/maverick/physics` and `queryRigHits3D` from `/production`. Round-trip sprite and rig descriptors. Reject invalid capsules and unknown required capabilities. Test mirrored attacks, crouch, filters, one-way ground, swept hits and half-open intervals at 30, 60 and 120 Hz presentation with identical ticks. Preview and seek issue no damage.
- Compare both builds across cinematic, gameplay, combat, crowd and lightweight profiles. Switch on a fixed tick, preserving action, phase, root and velocity. End removed contacts once. A rejected switch must leave the actor intact. Report fallback reason and which channels run live, baked or inactive.
- Measure cold start, then five matched 60-second runs after warm-up for named interactive workloads. Test one actor, 12 fighters and a 200-actor lifecycle sweep separately. Target **60 distinct collision-corrected outputs/s** for declared interactive loads. Count fresh fits, repeated poses, dropped poses, missed 16.67 ms deadlines and input age including the 17 ms check. Record CPU/GPU, memory, p50, p95, p99, worst frame and release latency. Keep resolution, detail and collisions equal. Crowd rendering alone cannot qualify fitting.

## Reproduction and migration

Use the current Avatarium `docs/MAVERICK-REQUEST.md` over prior requests. Follow `docs/QA.md` in an isolated copy with Node 22.24.0 and Blender 4.5.3 LTS for the authoring reference. Run its build and tests, Blender fit and round trip with auto-execution disabled, physics comparison, body playback, physics, contact, clothed falls, GPU, live and extended checks. Add the independent packaged GLB test from A1.

| Avatarium references to compare | Candidate runtime responsibility | Remains in Avatarium |
| --- | --- | --- |
| ragdoll.js, ragdollCloth.js, Cannon callers | Impact, solve, recovery and contacts | Fitting, inspector, binding and independent audits |
| secondary.js, hairContact.js, cloth.js, sewing.js, clothContact.js, clothIntersections.js, garmentMounts.js | Response, collision queries and correction | Construction, cut relief, presets and fixtures |
| liveFit.js, fitGuards.js, contactPlayback.js, workers, gpuBody.js, gpuPattern.js | Posed correction, reuse and invalidation | Body recipes, rest fit and authoring jobs |
| skeleton.js, contactBake.js, tooling/garment-bake.mjs | Reproducible corrected samples | Editable clips, direct and batch packing, release and reimport |

Evidence by topic in Avatarium's docs directory includes STRATEGY, LOCAL-ASSETS, ROADMAP, MAVERICK-CUTOVER, PHYSICS-COMPARISON and physics-jump.svg, SPEC-PHYSICS-LAYERS, ANIMATION_SETS, RELEASES, LOD, FIT-VALIDATION and EXPORT_CONTACTS. Keep the source release manifest, notice and assets together. Review remaining callers before recommending any removal.
