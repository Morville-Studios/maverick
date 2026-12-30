# R13-21 and R13-10 · Loaded weight ownership and playback

## Decision record · 29 December 2026

The [release plan](../../SPEC-1.3.0.md) authorizes additive clip metadata and verification. [ADR 0073](../../adr/0073-mesh-morph-playback.md) keeps reservations explicit. The engine interprets animation. The exporter supplies controls and deformations. Cinemo supplies timing. No asset rewrite or implicit change to existing writers.

The root, renderer and two asset consumers have installed and locked MIT `three@0.180.0`. A 1.2.1 load of the three-part facial fixture reproduced both ambiguous pairs. Head/Head loaded as Head/Head_1 and A B/A_B as A_B/A_B_1. At 430/24 seconds the respective jaw weights were 0, 0.5, 0 with the track on mesh 1 in each case. Playback was correct. The public clip returned name and duration only. The existing mesh table, bakedMorphs, facialTrack3D and readMorphs already cover binding, conflicts, sampling and output inspection.

The [registry](https://registry.npmjs.org/three/latest) and [maintainer release](https://github.com/mrdoob/three.js/releases/tag/r188) identify three 0.188.0. [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) remains an addon in the same package. [Name deduplication](https://github.com/mrdoob/three.js/issues/15087) and [multi-primitive ambiguity](https://github.com/mrdoob/three.js/issues/30090) make raw name matching unreliable. [r180](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/loaders/GLTFLoader.js) and [r188](https://github.com/mrdoob/three.js/blob/r188/examples/jsm/loaders/GLTFLoader.js) bind weights through loaded objects. The [migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) gives no replacement for Maverick's mesh ordinals. The [advisory list](https://github.com/mrdoob/three.js/security/advisories) showed no published advisories during review. No formal support lifetime or security guarantee was established.

Use the existing loader, [PropertyBinding](https://threejs.org/docs/pages/PropertyBinding.html) and the mesh order used by readGeometry. Resolve once on load and keep only immutable scalar metadata. No extra per-frame pass. Another GLB reader such as MIT [glTF Transform](https://gltf-transform.dev/modules/core/classes/AnimationChannel) describes source channels but still needs the loaded mesh mapping. That adds a parser, dependency surface and maintenance. A custom sanitizer in every host can diverge from loaded names. A Three.js upgrade cannot by itself expose engine metadata and would require renderer requalification. Retain the approved pin. No new package, host requirement, loader fork or renderer change. No comparative speed claim.

Check both collision pairs, ordinal changes, whole vectors, unresolved targets, explicit zero conflicts, unrelated live edits and reload/recovery. Reuse facial12 for submitted geometry. Preserve the original whole-clip guard on absent or unresolved metadata. Roll back by omitting the new metadata and keeping that guard. Preserve [R13-10's separate visual gates](MAV-161.md).

## Verification · 29 December 2026

R13-21. The three clip-binding tests failed against the old API and passed after the change. Isolated TypeScript build passed. Edge ran all 12 load, reload and recovery checks with zero false assignments. Use `node --test packages/render3d/test/clip-bindings13.test.mjs` and `node packages/render3d/test/browser.mjs --render-suite=ownership13`. See [how to reserve a loaded clip](../../FACIAL-PLAYBACK-12.md#reserve-baked-clip-channels-in-13).

R13-10. Read-only Avatarium concert-playback and Cinemo face controls ran on Edge using 1.2.1 and the isolated renderer build, same assets and samples. Each renderer matched 68,200 skin weights over Berry 4459092f9394, Celia adf6b0548692, contrast 8e3e7d2e87c3 and LuNYX 21c5e35ff9e4. The 24, 30, 60 Hz and variable grids contained 97, 121, 241 and 161 samples per channel. Maximum error against accessor interpolation was 2.93528e-8, reverse drift zero. At 24 Hz the strongest recorded seal at 1.75 s was 0.16. The authored 1.77 s peak was 0.32 on both builds. Do not shift the cue. All 15 hashes and dental weights matched across builds and both seek directions on ca61682cec47. The 50 ms control exercised 0.5, 0.165 and 0.25 with simultaneous blink, masked smile and writer diagnostics. These controls do not establish visual landmark approval or 120 Hz coverage.

R13-04 and R13-12. The existing camera bank, readPose, readGeometry, ParticleEmitter3D and FrameProfiler3D supply the necessary controls. No renderer change, external driver or new profiler. Run `node packages/render3d/test/browser.mjs --render-suite=combined13` with MAVERICK_RENDERER_DIST pointing at the installed dist/render3d. Use `--profile` for six actors or `--profile --solo` for one, each with 24 warmups, at least 60 seconds interactive and 12 separate offline captures. Freeze the 1920 × 1080 scene, two moving 320 × 180 feeds, 1024 shadow map, two lit half-resolution 12-sample volumes and 64 seeded sparks. Use the original mission GLB 1b5025406521 with synthetic coverage and flow stress maps. These maps do not substitute for R13-08.

On the installed 1.3.0 candidate, Edge WebGL2 with AMD Radeon Graphics D3D11, all 12 one/six-actor toggles and fallback comparisons changed pixels, both feed markers followed the requested frame, exactly three views appeared with both feeds enabled, and maximum target projection error was 1.43e-14 px. Control world matrices, skin weights and protected pixels matched exactly for 1/2/6 instances, single-actor material, motion and expression edits, reversed submission, seeking, removal and reload. Clean seeks and reloads matched across the full frame. One pixel on the edited actor itself changed after the edits were removed and the timeline returned, for both two and six actors. No change on other actors. Timing qualification is separate.

## Facial contact and independently loaded rigs

R13-10. `node --test packages/render3d/test/contact-grid13.test.mjs` passed on the isolated build. The synthetic 36–48 ms closure interval included exact boundaries and ±0.1 ms samples plus every 24/30/60/120 Hz display sample across 100 ms. Forward, reverse and shuffled sampling matched 846 submitted mesh samples and all 54 expected closures with no extras. Maximum error 2.957e-8 for geometry, diagnostics and weights. The three jaw values at 50 ms remained independent with mask and blink. This extends numerical coverage only.

R13-11. Run `node packages/render3d/test/rig-controls13.mjs <glb> [more.glb]` on the authorized files after compiling. A separate Three.js GLTFLoader, clone and mixer evaluated the same bytes independently of Cast. Check rest, 0.63 rad forearm bend, 0.39 rad twist plus 0.09 rad jaw offset, direct 1.77 s, later 2.8 s and reverse to 1.77 s. For each compare every vertex, joint world matrix, morph weight and a test marker pivot on the left hand. Check declared baked channels against a single clip writer. The Node control bypasses image decoding. Use the browser for materials and visibility.

| Export SHA-256 prefix | Joints | Meshes | Targets | Vertices per sample |
| --- | ---: | ---: | ---: | ---: |
| Berry 4459092f9394 | 86 | 17 | 46 | 44,837 |
| Celia adf6b0548692 | 95 | 26 | 59 | 232,567 |
| Contrast 8e3e7d2e87c3 | 57 | 12 | 43 | 29,418 |
| LuNYX 21c5e35ff9e4 | 77 | 14 | 46 | 29,397 |
| Amara daa5819fe5dc | 55 | 24 | 13 | 31,982 |
| Rowan 34f2d285638a | 55 | 24 | 13 | 33,140 |
| Drape 3563c12929ce | 93 | 26 | 73 | 232,567 |

42/42 passed within 5.961e-8. The first four use face_concertProbe. Amara and Rowan use the separate Office exports and idle. Drape uses talk in the CPU check. The supplied concert exports all identify studio-55. No prosthetic or independently validated fitting reference is implied by the alternate body shapes. The marker confirms transform and geometry only.

## Matched browser controls

[profile-controls13.mjs](../../../packages/render3d/test/profile-controls13.mjs) accepts a local authorized sample callback returning the directed scene, actor and panels. Keep this review adapter outside runtime imports. Use an unmodified asset and a fresh studio WebGL2 viewport per case, no image exports. The local input adapter sampled the host's frame, presenter constraints, facial binding, loaded portrait maps and camera panel values without a film edit or GLB rewrite. The measurements cover the engine draw with those inputs, excluding external overlays and author-side dental correction. Edge on the same AMD D3D11 adapter ran 1.1.0, 1.2.1 and the installed candidate at 1920 × 1080. All three matched the following summary measurements. This does not imply cross-version identity of every pixel.

- R13-08. Studio ca61682cec47 with linear 128 × 128 maps and authored solid coverage, crop (1210, 118, 480, 576), [original ten timestamps](../../ROADMAP.md#cinemo-hair-coverage-investigation), history reset on discontinuity. All six repeated crops had zero changed channels. The first frame to 1/24 s had 10,745 channel deltas above 32. At 960 × 540 the candidate rendered filters 0,0,1,1,0,1,0,1 at 1.3 s with zero repeat differences, 212 changed channels between filter settings. The exporter sets green to 255. All available saved tour profiles and the seven profiles found in 75 reviewed scene archives were solid, including the Hair archive. The alternate consumer and modeler trees supplied no original partial variant. Cinemo subsequently recovered the original generator. See [the matched follow-up](../../benchmarks/coverage13.md).
- R13-09. Arms 353f31d150c7. Crop (970, 80, 880, 1000), rounded Rec. 709 weighted display RGB. At 1.3, 7.4 and 17.71 s the p50 remained 49/49/48 for each fixed-light variant and 66/66/65 for the light-only change. The table records p95 and p99, including background. All 18 repeated crops were exact. Reverting to source on the candidate also gave zero residual in all three crops.
- R13-11. Drape 3563c12929ce used idleListen with weight 1 and local 19.765/24.14 s at 19.625/24 s. Direct, reverse and adjacent-frame approaches gave zero crop, world transform, weight and vertex differences for 93 joints and 26 meshes. No conflicting live morph writers on versions with inspection. These shots had no attached prop. A fit correction or improved source silhouette still requires Avatarium evidence.

| Arms control | 1.3 s | 7.4 s | 17.71 s |
| --- | --- | --- | --- |
| Source PBR, hair profile only | 179/187 | 179/186 | 177/185 |
| Initial quality skin, scattering 0.46, thickness 0.38, gloss 0.55 | 136/151 | 135/152 | 133/149 |
| Change gloss alone to 0.018 | 135/149 | 135/150 | 132/147 |
| Add layer roughness 0.76 at strength 0.72 alone | 136/147 | 136/147 | 133/145 |
| Change scattering alone to 0.64 | 135/151 | 135/152 | 132/149 |
| Initial skin, authored lighting alone | 164/179 | 164/178 | 161/176 |

Three.js applies the source 0.62 roughness factor times the roughness map green channel. An optional skin detail map scales that by 0.5 plus its green channel. Quality skin floors the result at 0.42 before masked layer interpolation. Gloss controls the added direct highlight independently. Scattering mixes direct diffuse with the skin response and thickness attenuates light from behind. Compare with fixed lighting first. The crop reproduces darker highlights overall and documents the separate lighting response. It does not resolve local shoulder highlights, creative acceptance or shadow-edge limits by itself.

## Final handoff

- R13-21. Explicit null `bakedMorphs` now fails validation for untyped callers, with or without a shared zero override. Omit the property when keeping the entire clip protected and all live edits disabled. The isolated typecheck and four focused tests passed after the guard.
- R13-04/12. Rechecked the current lens revision in Edge, with all 74 morph channel values per actor, the submitted skin vector, world matrices and protected crops. All control comparisons passed. Every frame had contiguous diagnostics with one beauty pass per requested panel, unique panel IDs and matching main/feed roles. No timing result inferred.
- R13-08/09/11. Verified the original v4 Studio, v5 fitted Arms and v6 fitted Drape GLB SHA-256 values against the respective input archives. A different v5 donor exists, explicitly identified as a donor by the fitter. It is not a Drape replacement reference. The GLBs plus the external sampling adapter remain outside the npm package.
- Local verification records are under the ignored `.artifacts/binding130` folder. The four-export and dental run used `review.mjs` and produced `reports.json`. The directed sample run used `tour.mjs` and produced `tour-old110.json` plus `tour-oldDrape.json`, `tour-baseline.json`, `tour-report.json` and `tour-full.json`. The first 1.1.0 run completed Hair and Arms before hitting the unavailable readMorphs method. Repeated Drape separately without that optional diagnostic. Do not characterize the absent 1.1.0 writer report as a pass. CPU comparisons used `rig-report.jsonl` and `rig-extra.jsonl`.

### Additional controls · 29 December 2026

- R13-09. Rechecked the two shadow fixtures with exact removal across RGBA, including receiver disablement in the curved receiver test. Both passed. Shadow removal alone does not establish unchanged hair under a skin change.
- R13-11. The projected marker test returned all 84 samples across the available rigs and fitted case, including reverse and reload controls. Maximum projection error was below 0.363 pixels. No stale marker was observed. This checks projection and playback. Export-specific fitted reference images and visibility decisions still belong to the asset owner.
- R13-10. See [dental lighting controls](../../REVIEW24.md#lighting-isolation-at-4156-and-4192) for the matched means. Keep authored contact and lighting independent.

### R13-09 packed offline export

Use the original Arms setup, an offline exporter for beauty and a second single-sample camera bank for ID passes with the same loaded assets. The [control](../../../packages/render3d/test/profile-controls13.mjs) checks every pixel labelled as hair at all four spatial sample points. No erosion or numerical tolerance applies to this mask. Original one-point classification with a one-pixel inset showed 57, 24 and 24 changed channels under the initial skin material, up to 35 levels. A pixel can include both materials. Keep that result separate from the fully covered hair test.

| Profile, displayed luminance p50 / p95 | 1.3 s | 7.4 s | 17.71 s |
| --- | --- | --- | --- |
| Source and restored | 49 / 180 | 49 / 179 | 48 / 177 |
| Initial | 49 / 136 | 49 / 136 | 48 / 133 |
| Gloss | 49 / 135 | 49 / 135 | 48 / 132 |
| Layer roughness | 49 / 136 | 49 / 136 | 48 / 133 |
| Scattering | 49 / 136 | 49 / 135 | 48 / 132 |
| Lighting alone | 66 / 164 | 66 / 164 | 65 / 161 |

All 21 repeated crops were exact. All 99,169, 105,119 and 55,781 fully hair-covered pixels stayed identical through material changes with fixed light. Second-scene controls and source restoration were exact. Ordinary MSAA still showed a residual at 7.4 s. The separate offline result does not erase that failure.

R13-10 additional 120 Hz control. The read-only concert playback harness now takes a structured set of time and panel inputs. After adapting the isolated runner to that signature, sampled each original four-second clip at 481 instants in ascending, descending and permuted order (index × 97 modulo 481). The four exports in the earlier 68,200-weight check yielded 158,730 additional comparisons per installation. Installed 1.2.1 and the integrated archive matched. Maximum absolute error against the authored values was 2.936e-8 or less, with zero reverse drift. This is a numerical cadence check. The physical display and landmark acceptance remain separate.

### Four-rate geometry replay

The [grid receipts](../../benchmarks/geometry-grid13.csv) cover the four original review11 GLBs and their four-second probe. The 1.2.1 reference and verified 1.3.0 archive each evaluated 11,280 poses across 48 order and rate combinations. Each rig used inclusive 24, 30, 60 and 120 Hz grids, forward, reversed and permuted by index × 17 modulo grid length. An initial step of 13 failed the permutation guard for 481 samples and was discarded before measurement. All 310,200 comparisons against source skin weights per installation stayed within 2.936e-8. These checks include the earlier cadence coverage, so do not add those counts again.

For each timestamp, record SHA-256 over each typed array in order, positions then weights for skin, tongue and teeth. Reject nonfinite positions and weights, empty geometry, overlapping writers and any changed digest at a repeated timestamp. Sort the 481 unique timestamp and digest-array pairs by time, then hash the UTF-8 JSON of that list. All four final digests matched across installations. This is playback evidence. It cannot establish whether an authored mouth shape conveys the intended sound.

The independent [browser regression](../../../packages/render3d/test/render-geometry-grid13.mjs) reproduced all four digests using the candidate and original GLBs without loading either authoring application. Set MAVERICK_RENDERER_DIST to the installed package's dist/render3d and MAVERICK_SPEECH_FIXTURE to one matching GLB, then run `node packages/render3d/test/browser.mjs --render-suite=geometry-grid13` from the repository root. Repeat for each reviewed input. It verifies the recorded geometry and weight signatures. Recomputing the original authored animation accessor comparison is a separate check. Unknown files are rejected. Do not refresh reference hashes from a failing candidate.
