# R13-04 · Where the character draws cost time

## Small-cast precision · 30 December 2026

The isolated grouping experiment exposed a separate defect in the existing public batchActorSkins and batchShadows path. Remove only the two portrait assignments for a second fixture. On 271f3de8, switching between 1,228 and 598 draws changed the peak RGB value by up to 102/255 across twelve frames. Keep the full portrait case as a separate gate.

Use [WebGL2 transform feedback](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/transformFeedbackVaryings) and [readback](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/getBufferSubData) in disposable WebGL2 sessions. After a main draw, reuse the active program, vertex bindings and textures. With rasterization disabled, emit one point per vertex per instance. Compare in placement order. For the 19 grouped parts on frame 7, joint indices, weights, input positions, bind-space vertices and the first joint matrix matched. At frames 7 and 42 across 283,224 vertices, 93,919 components differed after skinning. Reading the entire fourth column from the existing RGBA texture instead of supplying a literal final component eliminated all measured skinning and clip-space differences. This experiment isolates the shader expression. It does not identify a particular compiler instruction.

The [installed Three.js shader](https://github.com/mrdoob/three.js/blob/r180/src/renderers/shaders/ShaderChunk/skinning_pars_vertex.glsl.js) already reads all four components. [Upstream skinning](https://github.com/mrdoob/three.js/blob/r188/src/renderers/shaders/ShaderChunk/skinning_vertex.glsl.js) does not replace Maverick's instance layout. A dependency upgrade would change the comparison. Separate per-instance palette rows did not fix the discrepancy. Uniform colors prevent independent tints. Preserve them with flat interpolation for the small cast. In the isolated test, both flat and uniform colors paired with the fourth column passed all 48 protected comparisons. Limit the correction to non-packed casts below the existing eight-instance compact threshold. Keep large crowds, layered packing, assets and APIs unchanged. No new texture, library, license, external data or shader input. Retain the ordinary path as rollback. Require installed comparisons, timing and startup checks.

30 December 2026. Archive 271f3de8, Three.js 0.180.0, Edge on RTX 3060, ANGLE D3D11. Use the unchanged [combined scene](../../packages/render3d/test/render-combined13.mjs) at 1920 × 1080, six actors from mission GLB 1b5025406521, two 320 × 180 feeds, lighting, shadows, fog and particles enabled. These are diagnostic comparisons. Every omitted part or altered shader is disqualified as a shipping implementation.

## Matched draw controls

[Results](parts13.csv) use WebGL2 timer queries around each bank render. Queue seven variants of the same pose, rotate the starting variant every frame and reverse odd frames. Drain after each group and reject disjoint or incomplete queries. Discard 28 groups and compare 84 matched groups per run. Report nearest-rank GPU interval percentiles. Positive median delta means less time than the same frame's complete scene. Do not add these effects or equate them with end-to-end frame intervals. Commands, scheduling, visibility and occlusion can interact.

In the first run, intercept only direct draws. Count the remaining indexed triangles before instance expansion, including repeated camera, shadow and transmission passes. Isolate the 97,556-vertex part, the 10,152-vertex part, all parts under 10,000 vertices, all skinned draws, all mip-generating transmission draws, then all draws. The smaller parts account for 1,080 of 1,228 draws and 1,907,154 of 13,267,544 triangles. Omitting them saved a median 16.38 ms in 84/84 pairs. Omitting the largest saved 7.41 ms in 79/84. Even without all small parts the measured p95 was 23.24 ms.

The second run isolates the small groups using vertex counts in this fixture only. Eyes 2404/804, oral 4712/264, lids and brows 126/1394/170, clothing 1774/1878/2064/3708, hardware and neckwear 288/224/900/1248/88/968, shoes 832/384/176. No single group accounts for the gap. These labels must never select runtime behavior.

## Other isolated controls

Each of the following first two probes used ordinary, diagnostic, diagnostic, ordinary order. Sum the [target intervals](refraction13.md) within each frame, then take p95 over 104 frames after 24 warmups. Cross-launch variability makes small differences inconclusive.

- At fixed pose 27, apply [Three.js bone transforms](https://threejs.org/docs/pages/SkinnedMesh.html) to temporary copies of positions and normal endpoints on the largest part. Keep the original geometry in the control. Ordinary GPU interval p95 was 37.14 and 40.51 ms, compared with 39.91 and 39.34 ms with those copies. The renderer still submits the same triangles. No repeatable gain from bypassing this skinning work. No CPU, Rust or WASM migration.
- In moving poses, return diffuse color after coverage on that part's six color passes per actor. Control p95 was 42.57 and 42.61 ms, compared with 43.63 and 42.57 ms. Keep full strand lighting and specular filtering.
- Test [opaque sorting](https://threejs.org/docs/pages/WebGLRenderer.html) by earliest shared geometry material ID, preserving group and render order. Alternate first arm within each pose. After 28 warmups, geometry switches across opaque skinned color draws fell from 756 to 126, but all 1,228 draws remained. GPU p95 went from 29.07 to 33.01 ms. Only 55/140 pairs improved. Three of 12 readbacks differed by one level in one channel. Reject this order.

Local diagnostic scripts and receipts are under .artifacts/r13 with parts, slots, frozen, short and sorted prefixes. No art, assets, runtime defaults or performance gates changed. Require full matched qualification for any optimization before adoption.

## Opaque grouping after the portrait order repair

Repeat the [19-part trial](feed-shadows13.md#opaque-part-trial--30-december-2026) with the repaired candidate, shared materials and pose reuse. In an isolated copy, put grouped opaque parts ahead of portraits, preserve original caster draws and alternate the existing batchShadows option within each pose. The ordinary archive still excludes portraits. [Paired measurements](parts13-pairs.csv) cover 168 poses including 28 warmups. Blank image columns indicate untapped frames. GPU p95 fell from 36.75 to 31.67 ms and submit p95 from 41.7 to 32.0 ms. Grouping was faster on GPU in 126/140 measured pairs. Draws fell from 1,228 to 658 at identical 13,278,128 triangles including instances. The short diagnostic fails correctness and cannot qualify performance.

All 30 shadow maps matched. At poses 1, 7, 14, 27, 42 and 50, changing only the order of all 19 ordinary draws produced peak channel differences of 1, 0, 1, 0, 0, 0. Instancing them in that order produced 5, 81, 10, 3, 76, 1. Separate affine bone rows, uniform color and both together retained the large differences at 7 and 42. Moving a single part can break its order relative to neighboring surfaces, so a selective failure alone cannot identify a defective mesh. Discard the trial. Keep individual rendering for these portraits.

### Reproduction

Point MAVERICK_RENDERER_DIST at the installed archive's dist/render3d folder, set MAVERICK_TEST_GPU to hardware and run both commands.

```sh
node packages/render3d/test/browser.mjs --actors --render-suite=combined13
node packages/render3d/test/browser.mjs --actors --render-suite=combined13 --compare-batches
```

The second command alternates batchShadows on and off for frames 0, 1, 7, 14, 27, 42, 50 and 0. Verify camera projection, both live frame markers, pose, expression and protected RGB pixels per actor plus full-frame error. Archive 271f3de8 passed 48/48 protected comparisons. Two full frames varied by one level outside those regions. The rejected variant failed all eight frames, including 12 changed protected pixels at 7 and one at 42. Keep exact replay separate. Local receipts use guard, cohort, rank and probeSlots prefixes.

## Installed small-cast correction · 30 December

Archive 26f3ab72 keeps the full fourth joint column and flat per-instance tint for ordinary casts of two through seven. The fourth component uses the existing translation texture. No extra pass or texture is required. Packed actors and casts of eight or more retain their original math. Roll back by disabling batchActorSkins or by using 271f3de8 for investigation. Do not widen portrait eligibility.

Run the commands above and add a third run with --plain-batches instead of --compare-batches. This removes only the portrait overrides to exercise the public path that actually groups the six actors. The fixture verifies instanced submissions. The original portrait case passed 48/48. The plain case initially matched 47/48 protected regions. One pixel on actor index 3 at frame 14 changed by one level. A second fresh session matched 48/48. Preserve the first miss.

To check repeatability, render frames 0, 1, 7, 14, 27, 42 and 50 three times each with batchShadows on and off in alternating order. Compare every subsequent RGBA buffer to the first available reference for each mode. In the RTX D3D11 diagnostic, 3/14 ordinary and 4/14 grouped same-mode repeats varied, including frame 14. Across modes 19/35 varied. All differences peaked at one level. Submissions fell from 1,228 to 598 in the first pair. This establishes variability even without a mode switch. It cannot attribute the original pixel to a specific driver operation. Exact repeatability remains open. Local evidence is columnB-fixed.json, plain-columnB.log, columnB-plain-retest.log and guard-columnB.log.

For a separate timing comparison use node tools/qa/camera-cost13.mjs BEFORE AFTER RESULTS --plain-batches with the 271f3de8 and 26f3ab72 installs. The original portrait workload and limits remain in force.

### Tint alternatives

30 December 2026. The first two six-actor pairs both moved from about 20 to 30 ms p95 with flat interpolation. Test a bounded alternative using Three.js 0.180.0 [WebGLUniforms](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLUniforms.js) flatten and setValueV3fArray. The installed implementation passes a flat numeric array to uniform3fv directly. The online manual was inaccessible during this check. Use the existing instance color data for at most seven vec3 uniforms and interpolate only a rounded small instance index. This costs one small upload per opaque material and a fragment lookup. Unlike a single shared color, this preserves independent tints. Unlike ordinary interpolated RGB it avoids rounding the color itself. No newer shader language, dependency, buffer allocation, alternate renderer or asset changes required. Keep the original transparent and compact paths. Reject on incorrect tint changes, image regression, package growth beyond budget or slower matched runs. Retain the original pre-trial implementation for rollback.

**Rejected 26f3ab72.** All 20 launches completed. Edge 159, RTX 3060 D3D11, five alternating pairs per cast, at least 60 s each, same plain fixture 42842b9b. Median run p95 and p99 in ms. The one-actor control met both limits in all ten sessions. Neither six-actor version met both limits in any session.

| Actors and archive | Frame p95 / p99 | GPU p95 | Submit p95 | Offline p95 | Draws | Programs |
| --- | --- | --- | --- | --- | --- | --- |
| 1 · 271f3de8 | 10.1 / 10.2 | 6.629 | 7.2 | 21.0 | 238 | 53 |
| 1 · 26f3ab72 | 10.1 / 10.2 | 5.403 | 7.5 | 23.2 | 238 | 53 |
| 6 · 271f3de8 | 20.1 / 20.1 | 13.649 | 16.2 | 27.1 | 598 | 89 |
| 6 · 26f3ab72 | 30.0 / 30.1 | 22.365 | 15.6 | 76.5 | 598 | 89 |

Geometry and RGBA8 texture estimates remained 14,555,868 and 155,451,392 bytes. These are resource estimates, not process memory. The matched session receipts are in .artifacts/r13/columnB-cost. Do not ship the flat variant.

### Studio receiver and crowd control

On RTX 3060 D3D11, the first repeated frame immediately after a mixed cast took 5,200 draws on both 271f3de8 and 26f3ab72. Newly cloned fringe layers still had receiveShadow false at the point where Maverick checks compatibility. Previously rendered layers were true. The mismatch reproduced on two synthetic GLBs before any GPU work. The correction updates each layer from its owning mesh when applying actor flags. Only the original core casts shadows. Do not remove the compatibility check or force all actors to receive shadows.

Run the installed --render-suite=local-poses with the same hardware settings above. 8d202d1f passed both 360-frame casts. Initial, grouped and cached draw counts were 448, 104, 106 for mixed and 424, 52, 53 for repeated. The initial repeated count fell 91.85% after the fix. The per-frame totals stayed at 10,794,800 and 11,355,200 triangles respectively. The test counted 60,000 measured poses per cast. This is a submission comparison, not a frame-time claim.

For the matched control, run 26f3ab72 with the mixed and repeated loops isolated in fresh browsers, since that build fails during the transition. Keep all 360 frame inputs per cast. Compare its two readbacks per cast with the uninterrupted candidate. All four SHA-256 values matched. The older historical diagnostic in evidence-019 used a different package and is not the matched baseline.

| Cast | Frame 59 | Frame 179 |
| --- | --- | --- |
| Mixed | 915571ebbe22cdc287bcd9265eff2e7ee2e3c5fdfdbe6c040a0ee47b5ac02767 | c73b1e70999fb1aa2611826ef0dcecc10788ab120a64aa0ece342500c997577b |
| Repeated | d327a9eaa246f1d96e9f0a56df132d44ec6f4f917ae2e4c455266d65518131a2 | 4b1932ce4e6a6ed93eafce87640ce33d0dd047bd164cf007d4ef5393c75b5f5b |

### Replacement color table · 30 December

Run the three browser comparisons separately with --compare-batches, --plain-batches and --tint-batches. The third rotates six independent bodySkin tints then clears the overrides. Each matched all 48 protected regions and peaked at one level elsewhere. Projection error was below 0.001 px. This does not close long replay.

[All 40 launches](small-cast13.csv) include the rejected trial above. The second series used fixture a4bfe4bc with the additional color test disabled for timing. Both sides of each pair ran identical code in the harness. Five fresh pairs per cast, alternating order, minimum 60,000.3 ms, same RTX and browser. Compare only within a series. Median run values in ms follow.

| Actors and archive | Frame p95 / p99 | GPU p95 | Submit p95 | Offline p95 | Draws | Programs |
| --- | --- | --- | --- | --- | --- | --- |
| 1 · 271f3de8 | 10.1 / 10.1 | 8.397 | 7.0 | 22.7 | 238 | 53 |
| 1 · 8d202d1f | 10.1 / 10.2 | 5.799 | 7.3 | 21.3 | 238 | 53 |
| 6 · 271f3de8 | 20.1 / 20.3 | 14.274 | 17.2 | 32.5 | 598 | 89 |
| 6 · 8d202d1f | 20.1 / 20.2 | 14.141 | 17.2 | 30.3 | 598 | 89 |

No sustained frame speedup. Keep the correctness change. Resource estimates stayed unchanged. Both builds passed the solo targets 5/5. Both six-actor builds passed p99 4/5 and p95 0/5. Preserve the third pair's p99 misses. Median preparation rose from 3,402.7 to 3,693.2 ms solo and from 10,521.8 to 10,672.4 ms for six. Do not infer a startup improvement. The normal portrait path remains separate and R13-04 stays open.

## Full portrait retest with the color table · 30 December

These are isolated experiments on top of 8d202d1f. Neither experiment is enabled in the npm candidate. Reuse the original six-actor scene including portrait overrides, hair filters, shadows, moving feeds, smoke and both lights. No baked frames or reduced settings. Edge 159, RTX 3060, D3D11. [Raw pairs](portrait-pairs13.csv) start at pose 0. Alternate which arm runs first and exclude poses 0–27 only for the timing distribution. Use one TIME_ELAPSED_EXT query per bank render, measure CPU time up to submission, wait for both queries before the next pose. Compare all RGBA bytes at multiples of 14 plus 1, 27 and 50. Empty columns indicate no readback. These are paired diagnostics and cannot stand in for continuous playback.

| Change | Draws | Triangles including instances | GPU p95 ms | Submit p95 ms | Faster pairs GPU / submit |
| --- | --- | --- | --- | --- | --- |
| Group the 19 eligible parts | 1,228 → 658 | 13,278,128 both | 22.119 → 20.353 | 23.3 → 17.7 | 96 / 140 and 140 / 140 |
| Reuse the first feed sun map in the second | 658 → 523 | 13,278,128 → 11,801,168 | 19.940 → 17.705 | 18.0 → 15.7 | 93 / 140 and 130 / 140 |

For the first series, enable material sharing, pose reuse and batchActorSkins. Compare batchShadows off/on. In the trial only, omit transparent and portrait-assigned meshes from the instanced set, submit the remaining compatible parts before portrait variants and restore original casters during the shadow pass. Never omit individual submissions for excluded parts. For the second series keep the grouping active on both sides. Repeat the [feed-only reuse trial](feed-shadows13.md) within a single ordinary presentation. Render the main shadow map independently. In both series, 15 sampled image pairs had at most one level of difference. The separate --compare-batches controls against individual submission matched all 48 protected regions per trial. Full-frame peak was one for grouping and zero for grouping with feed reuse. Receipts under .artifacts/r13 use castTint and castSun.

These trials assume a fixed eligible material set. A global sort override, a cached filter that survives changes to material roles or hiding the entire rig during a partial batch could corrupt other scenes. Preserve the existing portrait fallback. Any production change must honor original depth order, unrelated geometry, attachments, material overrides, pose changes, callbacks, per-view lighting, exclusions, resets and XR. Do not infer general compatibility from this fixture.

### Sustained full-scene decision

[All 20 launches](portrait-timing13.csv) used the all-on combined13 fixture a4bfe4bc, unchanged asset 1b5025406521, portrait overrides, lighting, 1080p, both 320 × 180 live feeds, 24 warmups and at least 60 seconds per launch. Alternate the order each round, five pairs per count. Before is the installed 8d202d1f package. After is an isolated copy configured with the above grouping and shadow reuse, shared actor materials, pose caching and batchShadows. Only the trial had these defaults. The normal correctness control also passed. Per-run p95 and p99 values below use medians over the five sessions, in ms. Preparation is a separate median and excludes first draw.

| Actors | Frame p95 before → after | Frame p99 | GPU p95 | Submit p95 | Preparation | Programs | Both limits passed |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 10.1 → 10.1 | 10.4 → 10.2 | 6.489 → 5.658 | 6.9 → 6.3 | 3,347.9 → 3,180 | 54 → 54 | 5/5 → 5/5 |
| 6 | 30.1 → 20.0 | 30.5 → 20.1 | 25.709 → 15.607 | 27.6 → 14.7 | 3,186 → 6,439.9 | 54 → 82 | 0/5 → 0/5 |

The trial improved all five six-actor frame p95 pairs but missed 16.67 ms in every one. Four of five met p99 ≤25 ms. Round 3 reached 29.6 ms. Median six-actor offline capture p95 decreased from 41.7 to 31.1 ms. Estimates for scene geometry and textures held constant but do not include driver allocations. Reject the combined variant for integration. It doubles preparation cost, lacks general eligibility guarantees and misses the original target. Retain ordinary portrait submission. Local raw records are under .artifacts/r13/castSunTimed-cost.

## Combined refraction diagnostic · R13-04

Start with the isolated portrait grouping and matching feed sun map above. To localize the remaining cost, rotate four arms in each pose and wait for all queries before advancing. After 28 warmups compare 140 matched poses. Each omission below is diagnostic only and produced a different image. Median savings compare the same pose, not the difference of p95 values.

| Arm | Draws | GPU p95 ms | CPU submit p95 ms | Median GPU saving ms | Faster GPU pairs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Complete isolated control | 523 | 17.411 | 13.2 | — | — |
| Omit eligible opaque skinned caster draws | 295 | 13.842 | 10.7 | 0.247 | 103/140 |
| Omit all skinned caster draws | 259 | 11.083 | 10.1 | 0.902 | 137/140 |
| Omit skinned draws in mip-generating refraction targets | 430 | 12.001 | 11.0 | 4.977 | 131/140 |

Repeat with two alternating arms and the [earlier framebuffer experiment](refraction13.md#upper-bound-and-rejection) instead of omitting any visible geometry. Retain both feeds, original shadows, mip chains, sorted transparency, full detail and four samples. Draws fell from 523 to 419 and submitted triangles including repeated views from 11,801,168 to 7,399,064. GPU p95 fell from 18.701 to 10.728 ms with 139/140 faster pairs. CPU submit p95 changed from 14.3 to 14.0 ms. Among 15 paired readbacks, poses 1, 56 and 98 differed by one level in one channel each. The separate combined control found zero changed protected pixels on seek, reversal, restoration or reload.

### Sustained retest

[Twenty launches](combined-depth13.csv) compare installed 8fb9550d against the isolated combination on Edge 159 RTX 3060 D3D11. Same a4bfe4bc fixture, asset 1b5025406521, 1920 × 1080, two 320 × 180 feeds, all effects, 24 warmups, five alternating pairs per actor count and at least 60 seconds per arm. Medians of per-run measurements in milliseconds. The trial combines multiple changes. Attribute no sustained gain to a single component.

| Actors | Frame p95 | Frame p99 | GPU p95 | Submit p95 | Capture p95 | Preparation | Timing passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| One | 8.5 → 8.5 | 16.4 → 8.6 | 7.14 → 2.99 | 9.1 → 7.5 | 22.6 → 21.3 | 4051.8 → 3299.3 | 5/5 → 5/5 |
| Six | 41.7 → 16.8 | 49.9 → 24.8 | 33.23 → 10.32 | 39.8 → 16.3 | 46.4 → 39.5 | 4410 → 8548.9 | 0/5 → 1/5 |

Reject for shipment. Six-actor p95 was 25.0, 16.8, 8.6, 16.8 and 25.3 ms against 16.67 ms. Programs rose from 54 to 82 and preparation nearly doubled. Reported geometry and texture bytes were unchanged but do not include all attachment and driver storage. The private renderer field and restricted material assumptions remain incompatible with general use. No evidence of a CPU language bottleneck justifying a Rust or WASM migration. Preserve all existing ordinary and offline paths. Artist and physical presentation review remain separate.

### Residual shader state changes · 30 December 2026

Diagnostic only. Reuse the rejected 419-draw combination above in Edge on RTX 3060 D3D11. Keep all six actors, 7,399,064 submitted triangles, both feeds and the same moving poses. The local cpuTogether-cost.mjs trace covered startup and 360 frames with GPU timer drains between frames. Direct CPU samples in Three.js getParameters totaled about 761 ms, including about 336 ms in the two largest shadow call paths. Do not divide startup waits into a steady-state estimate. Timer drains, profiling and asynchronous scheduling preclude using this trace for acceptance.

Independently instrument renderBufferDirect for 32 frames. Before each draw compare the current geometry's morph count and skinned flag with those of the last program on the material. Compare its lighting version before and after each draw. Use the [r180 program checks](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) for interpretation. All 31 frames after the first had identical counts.

| Pass | Draws | Observed state changes per frame |
| --- | ---: | --- |
| Directional depth | 270 | 82 morph count alone, 2 skinning alone, 2 both |
| Refraction | 104 | 70 lighting version |
| Other color and finishing | 45 | 24 lighting version |

Local receipts are cpuTogether-profile.json, cpuTogether-results.json and variantCause-results.json under .artifacts/r13. These are program selection conditions, not counts of newly compiled shaders. The next isolated check can distinguish depth material reuse across different morph counts from lighting changes across cameras. Keep the original material order, authored morphs, alpha tests, map bytes and all shadow draws as controls. No runtime change or claim of a speedup.

### Separate shadow layouts · 30 December 2026

Use the [public depth override](https://threejs.org/docs/pages/Object3D.html#customDepthMaterial) already used in Maverick. Both [r180](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLShadowMap.js) and [upstream](https://github.com/mrdoob/three.js/blob/dev/src/renderers/webgl/WebGLShadowMap.js) retain this hook. No renderer upgrade or change to caster order. With Three.js 0.180.0 on Edge RTX 3060 D3D11, alternate ordinary and isolated overrides per pose in the same six-actor fixture. Assign RGBA depth only to visible skinned casters without custom depth, material arrays, alpha testing, alpha-to-coverage, displacement or clipped shadows. Restore after each light pass and release the temporary materials. Compare exact shadow maps and full RGBA on 15 poses. Exclude readback poses and the first 28 poses from timing, leaving 129 matched pairs of 168 per run. Values are nearest-rank p95 milliseconds. [Per-pose measurements](depth-layouts13.csv) keep untimed cells empty.

| Run | Depth materials | Shadow submission | Total submission | GPU | Exact shadow maps | Exact final images |
| --- | ---: | --- | --- | --- | --- | --- |
| depthLayouts · archive 40fafc54, per geometry | 20 | 9.6 → 6.4 | 37.0 → 34.9 | 35.52 → 33.66 | 45/45 | 9/15 |
| depthKeys · same archive, by side, map channels and morph counts | 9 | 10.9 → 7.0 | 41.9 → 44.4 | 40.02 → 40.69 | 45/45 | 11/15 |
| depthStack · rejected combination above, per geometry | 20 | 7.0 → 4.8 | 19.3 → 18.8 | 16.56 → 15.51 | 45/45 | 13/15 |

All final differences were one level. The three runs had different controls and must be compared only within rows. Shadow submission includes the light render call but excludes assignment and restoration, which are included in total submission. The combined trial remains dependent on a private field. No test establishes an end-to-end pass. Keep the original path. Raw receipts and disposable scripts use the run names under .artifacts/r13. No assets or package files changed.

## Shadow traversal order · 30 December 2026

The [installed r180 shadow renderer](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLShadowMap.js) recursively draws visible casters. [r188](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLShadowMap.js) still traverses the scene for shadows. Sorting the opaque color list does not isolate this cost. Reuse the existing material, matrix, layer and culling paths. Compare with the per-geometry depth materials above. No new dependency, changed shader, engine upgrade, pose cache migration or change to color draw order.

For this diagnostic only, during the directional pass collect visible mesh, line and point casters from the current scene. Reject nested casters to prevent duplicate submissions. The initial leaf-only assertion rejected a mesh with non-casting children. Order by increasing morph count then geometry ID, keeping ties stable. Present this list to the existing recursive shadow traversal using a temporary root with the scene layers. Leave parent links unchanged. Count direct submissions in both arms. This assumes ordinary directional depth rendering, no VSM receivers, no callbacks that rely on order and no external tree edits. It is not a general renderer contract.

[Paired observations](caster-order13.csv) on Edge, RTX 3060 D3D11. Alternate the first arm each pose, exclude 28 warmups and readback poses, giving 129 timing pairs per row. Blank cells exclude measurements. Each row compares only the traversal change within its own launch. Shadow times include gathering and sorting. All 135 directional maps matched. Full frames differed by at most one byte level. No final image counted as exact if any channel differed.

| Configuration | Caster calls per frame | Shadow p95 ms | Submit p95 ms | GPU p95 ms | Faster shadow / GPU | Exact final frames |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| casterOrder · ordinary 40fafc54 | 407 | 13.4 → 8.2 | 55.5 → 44.2 | 51.22 → 43.86 | 126 / 98 | 12/15 |
| casterGroup · feed reuse only | 272 | 7.7 → 5.3 | 40.3 → 40.9 | 40.32 → 34.11 | 125 / 70 | 8/15 |
| casterBatch · feed reuse and grouped portraits | 272 | 3.3 → 2.0 | 11.7 → 9.9 | 16.03 → 14.61 | 127 / 59 | 11/15 |

The two feed reuse rows use the earlier isolated castSun trial, without framebuffer aliasing. The first launch with the incomplete scratch import root failed before drawing. Both completed trials use the same isolated module resolution as the original castSun comparison. Preserve the ordinary renderer until full timing, image and compatibility gates pass.

### Sustained shadow traversal comparison

[Ten isolated runs](caster-timing13.csv), six actors, both arms using the castSun grouped portrait and feed reuse experiment. Only traversal order changes. Alternate the first arm each round. Include 24 warmups before at least 60 seconds of playback per launch and 12 offline captures afterward. Both paths submitted 523 draws per frame at p95. The five control launches produced 20,574 frames and the ordered path 23,403. Report GPU sample counts separately because queries can still be pending on the last frame.

Median of five per-run results, in milliseconds. Frame p95 25.0 → 16.9, p99 25.1 → 25.1, submit p95 20.5 → 18.8, GPU p95 18.463 → 16.335. Preparation 6,986.4 → 7,539.5 and capture p95 31.2 → 33.7. Neither arm met both frame limits in any launch. Reject this combination. No changes to package code or acceptance limits.

### Separating camera lighting state · 30 December 2026

Use the same 1920 × 1080 six-actor fixture and RTX 3060 D3D11. Compare ce348348 at 1,228 draws and the isolated [284-draw diagnostic](feed-shadows13.md#additive-display-casters--30-december-2026) separately. Three 0.180.0 [tracks changes in light counts](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLLights.js#L418-L469) and [selects a program when the light version changes](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js#L2210-L2239). The main view has two additional spot lights. On the packed control a CPU sampling trace beginning after 42 warmup draws measured 3.446 ms per frame directly in getParameters across 480 callbacks. The separate-state trace measured 1.037 ms. Sampling and system load affect these values. No language migration was tested.

Try two black lights in the feeds with the same spotlight parameters as the primary view. The first scratch wrapper did not install the hook. Retain those two launches as unchanged controls, labelled light. In the corrected slots trials verify 336 feed activations per launch. Next preserve each view's authored lights and isolate the two feeds' [render state](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLRenderStates.js#L67-L98) from the primary view using a borrowed scene identity with the same graph and separate material instances for the two feeds together. The experiment only mirrors the fixture's animated values. The first grouped trial lost a custom transmission shader definition when cloning a physical material. Repeat with the original definitions preserved.

[Paired records](light-state13.csv). Alternate which arm draws first on each of 168 poses per row. Compare 15 main, 30 feed and 45 shadow images per row. Restore the multisample target after each shadow read. Exclude these poses and 28 initial poses from timing. Each row includes 129 remaining pairs. GPU and submission p95 are in milliseconds, measured separately. Every shadow image matched.

| Trial | GPU p95 | Submit p95 | Feed matches | Main matches | Peak main difference |
| --- | ---: | ---: | ---: | ---: | ---: |
| lightNative | 33.05 → 33.98 | 34.7 → 37.2 | 30 | 11 | 1 |
| light284 | 11.33 → 11.14 | 13.7 → 13.4 | 30 | 11 | 1 |
| slotsNative | 29.12 → 26.64 | 31.6 → 27.5 | 29 | 11 | 3 |
| slots284 | 9.05 → 8.37 | 10.7 → 9.5 | 29 | 12 | 3 |
| separateNative | 21.57 → 17.50 | 21.4 → 17.2 | 30 | 13 | 1 |
| separate284 | 10.80 → 8.82 | 14.6 → 13.1 | 4 | 2 | 44 |
| define284 | 8.56 → 7.38 | 10.5 → 8.8 | 30 | 12 | 1 |

Reject black lights. Both runs changed the right feed on pose 27. The separate approach retained 141 material instances in the packed trial and 46 in the combined test. Retaining shader definitions removed the repeatable feed discrepancy. Program selection became less expensive, but ordinary final-color repeats still need qualification. These in-memory tests do not authorize a shipping scene alias or a cache of arbitrary user materials.

### Sustained six-actor screen and startup diagnosis

30 December 2026. R13-04, same six-actor 1080p workload, RTX 3060, Edge WebGL2. One 60-second launch per arm after 24 warm frames. A is installed ce348348. B combines the 284-draw trial with the separate feed materials and preserved definitions. Both report 14,555,868 geometry bytes and 155,844,608 estimated texture bytes. These exclude targets, program storage and retained material overhead.

| Arm | Frames | Frame p95 / p99 ms | GPU p95 ms | Submit p95 ms | Prepare / first draw ms | Programs | Offline p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A | 3115 | 25.2 / 33.4 | 25.327 | 27.7 | 3178.3 / 30.4 | 54 | 31.8 |
| B | 6782 | 16.5 / 16.8 | 7.694 | 11.7 | 6574.9 / 33.3 | 84 | 17.8 |

B crosses the live timing threshold in one screen but fails the startup comparison. Retain A. One launch cannot establish repeatability, image parity or peak memory. An earlier harness exited before awaiting playback. Discard that aborted sample.

[Three r180](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) compiles hidden descendants too. [r188](https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js) still traverses the compile input. Trial C passes a temporary list of visible, layer-matched draws during batching and retains the original scene for lighting. This isolates the effect without changing dependencies, ownership or shipped defaults. B linked 36 programs before rendering and reached 84. C linked 44 and reached 64. Separate cold probes measured 9512.7 and 5333.4 ms respectively. The first A instrumentation lacked a renderer reference and produced no sample. With program use tracked, A took 4891.3 ms and used 53 of 54 programs. C took 7182.6 ms and used 61 of 64. Two unused C programs correspond to replaced refractive materials. Filtering alone cannot eliminate the startup regression. Do not adopt the test interception or skip hidden objects in general preparation.

Program keys in initA/C-6-3 identify six additional programs from three pairs of weight layouts per lighting configuration. Small morph sets specialize reads by their starting component within a four-value texel. The existing general loop uses a uniform offset. Compare C unchanged (E) to C using that loop for every nonempty set (D), including the corresponding generic cache key. E/D reached 64/58 programs and prepared in 7394.0/6280.1 ms. First screen hashes differed. An independent E/D/E raw RGBA comparison found zero changed channels on both comparisons, with 6246.6/6551.2/5535.2 ms preparation. A concurrent external rendering job was observed during the follow-up window. No reliable startup win or exact repeat verdict. No adoption. The browser remaining at cleanup belonged to a separate production job and was left untouched.

### Pose layout and preparation probes

Keep E as the original 64-program filtered preparation trial. Use the same six actors, specialized reader and memory type. An RGBA texel stores four floats. Segment lengths in mesh order are 0, 1, 9, 6, 13, 13, 3, 3, 3, 3 followed by nine zeros. Each pose begins with 92 joint matrices at 12 floats per joint. Capture the first main frame after preparation and compare raw RGBA in memory against the first E launch. Run a second E as a repeat control. Values below are single launches in ms. More work is required before adoption.

| Change between E controls | E before | Trial | E after | Programs | Row width in texels | Changed channels trial / second E | Maximum error trial / second E |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| F align all segments | 4224.1 | 3945.9 | 4671.7 | 58 | 294 | 1 / 0 | 1 / 0 |
| G pair complementary remainders | 5625.8 | 5502.1 | 6425.1 | 58 | 290 | 0 / 0 | 0 / 0 |
| H pair and prepare substituted refraction | 6632.9 | 5314.8 | 5803.9 | 56 | 290 | 0 / 1 | 0 / 1 |

Reject F. It requires 32,768 extra bytes for the pose texture alone across 512 rows and missed exactness. G packs a segment with length 1 modulo 4 next to one with length 3 modulo 4 and addresses the original mesh through its own offset. No material, mesh or draw reordering. The same shader handles both equal-count segments at the same starting component. H also uses the same substitution for compilation as for drawing so the two unused refraction programs disappear. These are disposable experiments. A single exact frame does not establish repeatability or production compatibility.

Compare H against the installed ce348348 A in fresh browsers, A/H/A, after preparation. Full-frame readbacks at pose indices 0, 1, 14, 27, 28, 42, 50, 56, 70, 84, 98, 112, 126, 140 and 154. A took 4874.4 ms to prepare, H 5654.1 ms, second A 5152.0 ms. Against first A, H differed at 0/1/14/50/98 by 2/1/4/2/2 channels respectively. Second A differed at 0/1 by 2/1. Peak 1 in all cases. Thus even the maximum channel error bounds the mean below 2 and no pixel exceeds 12. That passes the spatial tolerance on every crop but does not prove exact replay.

Two further independent comparisons use H as the control.

- I uses all four skin-weight lanes for opaque parts, keeping original weights, to share shader code between rigid and flexible parts. H/I/H took 4501.4/4703.0/5019.8 ms and reached 56/54/56 programs. Both first images matched. The additional vertex work has no demonstrated payoff. Retain specialized skinning.
- J changes only the lighting state used by H during preparation. [Three r180](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js#L1606-L1619) renders shadows before setting up the current lights. Compiling with the feed's own scene identity avoids eight depth variants with empty light counts at startup. H/J/H took 4833.4/5136.6/5147.4 ms and reached 56/48/56 programs. Both first images matched. A lower program count alone does not demonstrate faster startup.

### Reverse-order sustained screen

Run J then A, six actors, 24 warm frames and at least 60 seconds each, same Edge RTX 3060 profile and 12 offline captures. A separate playtest process was observed during A. Neither load nor application settings were changed. Do not attribute a difference to that process or compare this pair directly with the earlier A/B session.

| Arm | Frames | Frame p95 / p99 ms | GPU p95 ms (samples) | Submit p95 ms | Prepare / first draw ms | Programs | Draws | Offline p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| J | 2649 | 33.3 / 33.4 | 9.361 (2647) | 18.2 | 4840.5 / 33.0 | 48 | 284 | 41.0 |
| A | 1486 | 50.1 / 58.4 | 41.052 (1485) | 49.0 | 4552.5 / 54.2 | 54 | 1228 | 76.5 |

Both miss 16.67/25 ms. J still regresses preparation and is not eligible for adoption. The experimental path relies on fixture assumptions including known light layouts and materials. No shipped renderer or public API change. The next useful comparison is a CPU profile of submission in J to separate draw cost from waits. Do not repeat sustained qualification of this unchanged version.

[Combined report validation](../../tools/qa/camera-samples13.mjs) checks the asset, profile, raw row structure, duration and reported percentiles, including missing GPU samples. The [comparison command](../../tools/qa/camera-cost13.mjs) writes combined.json before returning a failure on any all-on candidate frame miss. This is a timing check only. Spatial matching, exact replay, peak memory and external approval remain separate.

### Repeated camera poses

Trace with Edge's CPU sampler, 42 warm frames then 480 callbacks each. Mean directly sampled time for getParameters fell from 5.326 ms in A to 0.594 ms in J. Repeated updateMatrixWorld in J accounted for 1.294 ms and skin.update for 0.898 ms. Three.js [updates skeletons by render frame](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLObjects.js). A panel bank can render the same pose several times per game tick.

K lets the fixed test rig reuse a resolved world transform and checked palette between views of a single submission. It still checks for pending animation, a replaced texture or a replaced palette. It assumes immutable inputs within each submission. This scratch assumption is unsafe for callbacks that mutate a pose or inverse bind between panels. Never use a global tick for live actors, especially when two viewports or a restored context can reuse a frame number. Preserve normal evaluation for mutable state. In the traced test including setup and captures this avoided 6,450 actor traversals and 10,122 palette checks. In a J/K/J camera sweep using the same 15 poses, K changed two channels at 14 and one at 56. Repeated J changed one channel each at 1, 42, 56 and 98. Peak 1 in both comparisons. Spatial tolerance passes. No exact repeat claim.

One sustained J/K pair with unchanged settings and 284 draws, 48 programs. Both failed the frame limits. GPU time is asynchronous and cannot be summed with submission. K had 587 intervals over 17 ms with both measures under 12 ms out of 1065 intervals over 17 ms. Check callback scheduling separately.

| Arm | Frames | Frame p95 / p99 ms | GPU p95 ms (samples) | Submit p95 ms | Prepare / first draw ms | Offline p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| J | 3102 | 33.3 / 33.5 | 8.882 (3100) | 18.2 | 5108.5 / 25.8 | 31.0 |
| K | 3246 | 25.1 / 33.4 | 8.329 (3244) | 14.6 | 3905.4 / 17.1 | 41.8 |

### Browser callback timing and refraction checks

K on the same RTX host. Use 120 idle animation callbacks, repeat the 24-frame warmup, then preserve the full 60-second test with timestamps at callback entry, draw entry, draw exit, profiler exit and the next callback. Record both browser timestamps and actual wall intervals. Percentiles are per column. Do not add percentiles or replace the agreed browser frame metric.

| Population | Samples | Browser interval p50 / p95 | Wall interval p50 / p95 | Entry lag p50 / p95 | Draw p50 / p95 | Wait after profiler p50 / p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Idle | 120 | 8.3 / 8.4 | — | 0.3 / 0.4 | — | — |
| All frames | 3113 | 16.7 / 25.1 | 18.7 / 26.4 | 3.1 / 7.0 | 9.0 / 13.4 | 9.7 / 14.7 |
| Over 17 ms | 1130 | 25.0 / 33.3 | 23.2 / 28.4 | 4.7 / 7.1 | 10.8 / 14.4 | 12.2 / 16.3 |
| At most 17 ms | 1983 | 16.7 / 16.8 | 16.7 / 21.6 | 2.1 / 6.8 | 8.1 / 11.5 | 8.5 / 12.1 |

The split at 17 ms is diagnostic only. Overall browser p99 was 33.4 ms. Profiler entry and exit p95 were 0.2 and 0.1 ms. A separate 480-frame probe bracketed framebuffer queries, target setup, framebuffer blit, texture query, mip generation and state restoration for the three refraction copies. Of 1554 observations omit 26 startup and 12 offline triplets. The total synchronous cost across three copies was 0.2 ms p95 and 0.3 ms maximum at the browser clock precision. This argues against a dominant CPU stall there. It does not isolate asynchronous GPU execution or prove which browser component delayed presentation. Keep the unchanged image and timing gates.

Follow-up L uses the same K test, adding a nonblocking WebGL flush after each shadow submission. Use the existing early-submission technique from the large-crowd path without introducing fences or waiting for GPU completion. No draw or resource change. One launch per arm, same 8.4 ms idle p95, 120 idle callbacks, 24 warm frames and 60 seconds each. The count of intervals over 17 ms fell from 1130/3113 to 429/3654. Browser wait after submission fell from 14.7 to 10.6 ms p95. Frame p95/p99 went from 25.1/33.4 to 25.0/25.1 ms. CPU submission p95 was 13.4/12.6 ms, GPU p95 7.850/8.693 ms, preparation 3425.8/4207.6 ms and offline p95 36.6/30.5 ms respectively. Reject L. Both timing gates still fail, GPU time increased and startup regressed. Keep all captures and qualification separate from this timing screen.

### Bone-only branches · 30 December 2026

Recheck the K profile above. The 480-callback CPU trace attributed 0.431 ms per callback directly to projectObject, 0.312 to traverseVisible and 0.254 to the shadow renderObject. These values include non-skeleton objects. The six copies of the control actor each have 92 bones and 22 mesh nodes. [Three.js visibility traversal](https://threejs.org/docs/pages/Object3D.html) can stop descending at an invisible root while updateMatrixWorld still updates the hierarchy. The clip mixer and the skin palette must continue to run.

On the isolated K setup only, identify an initially visible bone whose parent is not a bone and whose descendants are all visible bones. Set its visible flag to false for the test. Do not remove or detach bones. This assumes an immutable hierarchy. A later prop attachment, visibility animation or user query can invalidate the assumption. An invisible descendant also changes eligibility for compact cast batching. Do not make this the default.

For the 15 [moving views](feed-shadows13.md#moving-camera-visibility--30-december) alternate ordinary, skipped and ordinary draws at each identical pose. Compare all 16 world matrix entries of all 552 bones and every main RGBA byte. Six roots qualified. Every matrix matched, and all 14 transitions changed pose. Across 15 images each comparison against the first draw changed four channels by up to one level. No claim of exact repeats or separate feed pixel equality.

Run one six-actor 1080p screen per arm, unchanged feeds, settings, lights and idle clip. The first scratch wrapper inserted the pose check into an unused benchmark function. Its active benchmark provided the timed control only. The corrected wrapper collected the separate pose results above. Both timed arms kept 284 draws, 48 programs, 14,555,868 geometry bytes and estimated 155,844,608 texture bytes.

| Arm | Seconds / frames | Frame p95 / p99 ms | Submit p50 / p95 ms | GPU p95 ms (samples) | Prepare ms | Offline p95 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| K | 60.011 / 2,280 | 33.4 / 41.7 | 9.2 / 13.3 | 10.905 (2,278) | 4,614.9 | 55.6 |
| K without bone-only render visits | 60.002 / 2,268 | 33.4 / 41.8 | 7.9 / 12.4 | 10.228 (2,266) | 3,927.3 | 68.9 |

Both miss 16.67 / 25 ms. Reject for adoption. The measured submission reduction did not translate to shorter frame intervals. Keep every draw and the existing animation path. None of these results justify a CPU language migration.

### Zero-weight joint reads · R13-04

Use the unchanged six-actor K experiment above. The control GLB SHA-256 is 1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522. The largest mesh has 192,088 triangles, 97,556 vertices and 19 contributing bones. Counts with one through four nonzero weights were 17,368 / 15,096 / 47,973 / 17,119. Reuse the existing batch shader and [r180 skinning inputs](https://github.com/mrdoob/three.js/blob/r180/src/renderers/shaders/ShaderChunk/skinbase_vertex.glsl.js). For each lane already enabled by weightLanes, test replacing the matrix lookup with a zero matrix when that vertex's weight is exactly zero. Preserve input ordering, geometry, weight precision, animations and all camera outputs. No dependency or asset change.

On RTX 3060 D3D11 capture 180 moving frames after 24 warm frames for each arm. Start an elapsed GPU query before the frame and change query on target width or draw class changes. Drain every 15 frames. Include work between draws in the preceding interval, including refraction copies where applicable. Group two feed draws of the same class within each frame before taking nearest-rank p50 / p95 in ms. Report the total from each frame separately. These intervals include scheduling gaps and instrumentation. They do not isolate individual shader instructions.

| Arm | 1,476,984 shadow triangles | 2,934,720 feed standard triangles | 1,467,384 main standard triangles | All intervals |
| --- | --- | --- | --- | --- |
| K | 1.905 / 2.950 | 2.211 / 3.627 | 2.990 / 3.577 | 8.206 / 11.109 |
| Conditional reads | 0.674 / 2.356 | 2.044 / 3.894 | 2.584 / 4.665 | 7.439 / 9.520 |
| K again | 1.433 / 3.233 | 2.781 / 4.576 | 3.035 / 4.149 | 8.666 / 12.113 |

One separate matched screen without per-phase queries, 284 draws and 48 programs. Same 1080p and two 320 × 180 feeds. No rounding of the 16.67 ms comparison.

| Arm | Seconds / frames | Frame p95 / p99 ms | Over 16.67 ms | Submit p95 ms | GPU p95 ms (samples) | Prepare ms | Offline p95 ms |
| --- | --- | --- | ---: | ---: | --- | ---: | ---: |
| K | 60.010 / 6,141 | 16.8 / 16.9 | 601 | 13.4 | 8.055 (6,140) | 4,223.5 | 29.3 |
| Conditional reads | 60.002 / 6,320 | 16.7 / 16.9 | 492 | 13.7 | 8.205 (6,319) | 4,907.6 | 18.6 |

Reject this branch. The separate sustained run failed p95 and showed higher preparation, submission and GPU costs. No motion or artistic approval. No change to the live engine or qualification of K. Keep the existing per-mesh lane mask. Avatarium supplies the original weights and Maverick owns their runtime evaluation.

### Ordered shared casters · R13-04

On 30 December 2026 combine the existing [shadow traversal comparison](#shadow-traversal-order--30-december-2026) with K's 284-draw fixture. Reuse the 135 common directional casters already gathered on the first feed. Reject nested casters. Before submitting to the r180 shadow renderer order the same objects by ascending morph-target count then geometry ID. Preserve the ordinary second feed, light, transforms, materials, camera culling and the two additional display casters. No changes to object parents, actor rigs, clips, contacts, colors or shadow precision. This experiment depends on K's fixture assumptions.

Compare K, ordered K and K again at the 15 moving poses linked above. For each arm read all three 1024² shadow maps, both 320 × 180 feed outputs and the 1920 × 1080 display. All 45 shadow maps and all 30 feed images matched their first K draw byte for byte in both comparisons. Seven display channels changed across the 15 ordered captures, six in repeated K. Maximum one level in each. Normal-speed and stepped visual approval remain pending.

Separate 60-second screens without comparison readbacks. Both arms kept 284 draws and 48 programs. Trial ran first.

| Arm | Frames | Frame p95 / p99 ms | Submit p95 ms | GPU p95 ms | Prepare ms | Offline p95 ms |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| K | 4,287 | 16.8 / 25.0 | 17.0 | 7.435 | 5,068.9 | 44.6 |
| Ordered K | 4,903 | 16.8 / 25.0 | 15.1 | 5.472 | 4,549.3 | 31.2 |

Keep as a diagnostic control. Both missed 16.67 ms at p95. The single pair does not prove a repeatable improvement. The trials above had different host loads. Compare only within each matched pair.

## Combined caster and material scan · R13-04

30 December 2026. The ordered 480-frame diagnostic attributed 0.832 ms per callback directly to traverseVisible. This includes other callers. Test whether collecting the shadow set inside the existing refraction scan saves time. Limit the experiment to a fixed scene without visibility edits between material selection and shadows. Collect 135 objects on feed one and 137 on display. Leave feed two alone. Keep the ordered control above, full materials, lighting, 284 draws and 48 programs. No new dependencies or live renderer changes.

The same 15 poses in control, trial, control order matched all 45 maps and 30 feeds in both comparisons. The trial changed three display channels, repeated control four, peak one each. Exact repeat and artistic approval remain open.

| 60-second arm in order | Frames | Frame p95 / p99 ms | Submit p95 ms | GPU p95 ms | Prepare ms | Offline p95 ms |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Ordered control | 5,548 | 16.8 / 24.9 | 15.1 | 6.417 | 4,663.8 | 27.6 |
| Combined scan | 5,050 | 16.9 / 25.0 | 15.6 | 5.637 | 5,400.4 | 42.1 |

Reject the trial. Both missed 16.67 ms p95. Preparation and offline capture regressed in this pair. Host contention is possible. No causal GPU improvement or five-pair qualification claimed.

## Joint translations across views · R13-04

30 December 2026. The ordered profile charged 0.640 ms directly to writeJointTranslation per callback. Test only the immutable six-actor case. Leave the first camera update intact. On the next two views of that draw, reuse translations only with the same actor roots and meshes in the same order and existing pose rows. Recompute each camera's model-view terms, normal transforms, tints and all pose-dependent draws. This avoids 6 × 92 × 2 = 1,104 translations per frame in this fixture. Identity alone does not protect a mutable rig from changes between camera callbacks.

Compare ordered control, trial, control on the same 15 poses. All 45 shadow maps and 30 feeds matched in each comparison. Four display channels differed in the trial and three in the control repeat, peak one in both. Exact replay and visual acceptance remain open.

| 60-second arm in order | Frames | Frame p95 / p99 ms | Submit p95 ms | GPU p95 ms | Prepare ms | Offline p95 ms |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Reused translations | 4,888 | 16.9 / 25.0 | 16.1 | 6.431 | 5,219.0 | 37.4 |
| Ordered control | 5,284 | 16.8 / 17.0 | 15.0 | 5.787 | 4,695.4 | 26.5 |

Reject the trial. Neither met 16.67 ms p95. Both used 284 draws and 48 programs. Reducing arithmetic alone did not yield a measured improvement in this pair. Do not add a global frame cache or migrate the joint calculation to WASM on this evidence.
