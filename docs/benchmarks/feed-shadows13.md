# R13-04 · Repeated directional shadows · 29 December 2026

## Moving camera visibility · 30 December

The installed candidate ce348348 and Three 0.180.0 support a caller-certified world sphere through [AnimatedBounds](../../packages/render3d/src/animated-bounds.ts). A stale revision disables culling. The existing batcher excludes this path. [Three r180](https://github.com/mrdoob/three.js/blob/r180/src/objects/SkinnedMesh.js) and [r188](https://github.com/mrdoob/three.js/blob/r188/src/objects/SkinnedMesh.js) both provide animated boxes through vertex evaluation. [Three's guidance](https://threejs.org/docs/pages/SkinnedMesh.html) calls for refreshing animated bounds. An upgrade alone would not supply a conservative whole-clip envelope. Compare both built-in shapes with unchanged rendering. No library, new public contract or model change.

Repeat the six-actor fixture at 0, 1, 14, 27, 28, 42, 50, 56, 70, 84, 98, 112, 126, 140 and 154 ticks of 1/60 s. Use each feed lens, the main lens and the directional shadow lens during each view. After the shadow submission, compute the current local box for each of 138 skinned parts, transform it to world space and expand by 0.0001 world units. Reuse only for that pose. Test parts, then union by actor and compare the circumscribed sphere. These measurements cover only the named poses.

| Visibility check per pose | Left feed | Right feed | Main and each shadow view |
| --- | ---: | ---: | ---: |
| Triangles outside by part sphere | 252,089 | 254,153–259,113 | 0 |
| Triangles outside by part box | 275,504 | 275,504–277,392 | 0 |
| Triangles outside for every copy of a shared geometry by box | 13,440 | 13,440 | 0 |
| Actors outside by circumscribed sphere | 0 | 0 | 0 |
| Actors outside by union box | 1 | 1 | 0 |

The full vertex box scan alone took 140.3–213.0 ms per pose, median 175.6 ms. Reject it for interactive playback. Only three geometry groups were entirely outside each feed. Most theoretical savings depend on removing individual instances. Never use the color camera to discard shadow casters. Keep refraction and all coverage checks. A reusable envelope would need certified coverage for every supported clip, morph, attachment, change of pose and shader displacement, with ordinary rendering on unknown inputs.

For a cost screen, keep the measured world boxes for just those 15 poses outside the timed loop. Use three fresh launches on RTX 3060 D3D11. All three evaluate the same box tests at submission. Only V discards outside perspective color submissions, including refraction. U submits them as usual. Both process every depth submission. Read the main 1920 × 1080 RGBA output for each pose. Compare to the first U.

| Arm | Submissions | Depth submissions | Skipped triangle submissions | Median submit ms | Median including readback ms | Exact frames |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| U | 1228 | 407 | 0 | 21.9 | 70.1 | reference |
| V | 1140 | 407 | 981,800 | 20.9 | 67.3 | 11/15 |
| U repeat | 1228 | 407 | 0 | 22.0 | 72.2 | 13/15 |

Counts include repeated passes. Each mismatch was a single channel by one level. V differed at 1, 14, 56 and 84, the control at 84 and 98. Main output stayed inside spatial limits. No independent shadow-map equality or repeated export verdict follows from submission counts. Even with free bounds, median CPU submission exceeded the frame limit. This does not justify shipping a new bounds format or replacing the existing sphere test.

Baseline is the [verified 1.3.0 candidate](repeat13.md), Three.js 0.180.0, Edge RTX 3060. A 60 s diagnostic under the existing combined fixture measured frame p95/p99 of 8.6/8.7 ms with one actor and 33.4/41.6 ms with six. GPU p95 was 7.79 and 29.28 ms. Keep the [Radeon qualification](camera13.md) separate.

Read back the directional map directly after each of the three shadow passes at frames 0, 1, 27, 50 and 0, once per actor count. Both feed maps matched byte for byte in all ten cases. Main differed in all ten because display meshes are hidden only in feeds. The repeated work was 25 draws and 246,190 triangles or 135 draws and 1,476,960 triangles per frame. No frame-to-frame cache is safe for these moving actors.

The existing cacheLighting excludes camera banks and animated actors. The installed [WebGLShadowMap](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLShadowMap.js) supports the per-light [autoUpdate switch](https://threejs.org/docs/pages/LightShadow.html) and respects needsUpdate. [Upstream r188](https://github.com/mrdoob/three.js/releases/tag/r188) remains a separate upgrade. No verified upstream automatic equivalence check for application-specific exclusions. No new package, permissions, external data, license or driver change. No claim of an upstream security fix. Changing the engine or applying a global freeze would increase risk and could reuse a wrong shadow. A CPU or WASM rewrite would not remove rasterization.

Test only a reversible same-presentation skip for consecutive basic feed panels with the same visible casters, no callbacks, overrides, alternate lighting or excluded actors. Do not reuse the map for main, across simulation instants, offline export or XR. Restore the light setting in finally. No new resources, persistent state or public API. Compare A and isolated B with five alternating 60 s pairs per actor count on the same adapter at full quality. Record submission, GPU, frame and draw distributions, resource estimates, cold costs, capture and image controls. Retain A on inconclusive timing or changed images. The existing 16.67/25 ms frame targets remain unchanged.

## Verdict

[Five paired runs per actor count](feed-shadows13.csv), Edge 159.0.4402.78 RTX 3060 D3D11, 24 warmup frames per launch and 60 seconds per arm. Base archive 82bb5150, isolated JS change in the existing live feed loop. Both arms used the same asset 1b5025406521 and the unchanged 1080p combined profile with both feeds active. Each pair alternated order. The test skipped only the second sun update with exposure-only feed panels, ordinary beauty, no host callback or exclusions. No change to the main view.

| Median of five | Draws | Frame p95 / p99 ms | GPU p95 ms | Submit p95 ms | Offline p95 ms | Timing passes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| One, current | 238 | 16.5 / 16.8 | 8.15 | 10.6 | 28.4 | 3/5 |
| One, trial | 213 | 8.7 / 16.8 | 7.99 | 10.1 | 30.3 | 5/5 |
| Six, current | 1228 | 41.7 / 49.9 | 34.82 | 41.2 | 51.5 | 0/5 |
| Six, trial | 1093 | 41.7 / 41.9 | 32.50 | 37.9 | 55.5 | 0/5 |

All 30 directional maps matched. Five of eight full RGB frames matched exactly. The other three had one, one and two channels differing by one level. Every image passed the visual threshold. This does not meet exact repeatability. Tracked geometry and texture estimates stayed unchanged. Driver residency and background load are unknown. No six-actor frame p95 benefit, worse median offline cost and no exact image proof. Reject this standalone change. The public package retains ordinary updates. Reproduction files remain under the local r13 directory in feed-results, shadow-pair.mjs, map-review.mjs and pair-capture.mjs.

R13-02 separate video investigation. On the verified package, 250 fresh GameVideo loads and 1,000 independent numbered VP9 snapshots at the four observed offsets returned the correct decoded bars. No reproduction of the stale frame in this diagnostic. [Seek completion](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeked_event) and [frame presentation](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback) describe different events. Do not add a delay or a new decoder without a reproducer. Keep the original integrated failure recorded.

## Next decision · R13-04

The existing renderer excludes portrait materials from actor batches. Its [local shape cache](../adr/0064-local-pose-cache.md) handles eligible relative morph positions before skinning. The installed Three.js 0.180.0 [InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) supports shared geometry and individual morph weights, while [SkinnedMesh](https://threejs.org/docs/pages/SkinnedMesh.html) owns skeletons. Neither establishes compatibility with Maverick's portrait shader, separate per-actor channels, refraction ordering and shadow passes. [BatchedMesh](https://threejs.org/docs/pages/BatchedMesh.html) alone does not verify that contract. No verified drop-in migration from the r188 release notes. Upgrading would also invalidate the existing shader controls. No dependency or license change is needed for the proposed trial.

Request approval for an isolated multi-view extension of existing Three.js character batching. Start with identical opaque material state on compatible parts. Keep distinct bones, weights, motion and authoring per actor, sort transparent surfaces individually, and fall back on ambiguity. No reuse of final world positions. Count all temporary storage against the existing 48 MiB cap. Test first against the unmodified archive, without combining the rejected shadow change. Require five matched pairs per profile, identical pose, protected image and pass controls, no frame, startup or capture regression and sustained benefit on the six-actor profile. Keep the 16.67/25 ms gates and the G051 controls. Dispose on loss or invalidation. Revert by discarding the isolated variant. This needs separate architecture approval before changing eligibility and shader bindings.
Owner confirmed authorization for this isolated trial. Retain the unchanged package as the control and preserve all acceptance limits.

## Opaque part trial · 30 December 2026

The control was the unchanged verified archive above. The isolated variant used the same Three.js implementation and the existing actor palette and camera-bank shadow policy. It kept the original caster meshes in all three light passes. No shadow-skip change. No dependency or shipped code changes.

Of 23 parts in the detailed fixture, the hair alone supplied 192,088 of 246,154 triangles. Excluding both explicitly profiled materials and transparent parts left 19. With those grouped, four six-actor frames (0, 1, 27, 50) differed from the original by up to 15 channel levels. Reject at the image check. Excluding morph-bearing parts as well left 10. In the same frames, 32, 4, 5 and 2 channels respectively differed by one level. All four solo frames and all 30 directional maps matched exactly for both variations. The small differences cannot be attributed entirely to the change given ordinary repeat variation. Neither variant established exact image identity.

[All 20 timing arms](opaque13.csv) for the narrower variant, alternating order, five pairs per count, 60 seconds or more per launch after preparation and warmup. Same 1080p inputs, effects, camera feeds and RTX 3060 as above. Medians across runs, times in ms.

| Actors and variant | Draws | Preparation | First draw | Frame p95 / p99 | GPU p95 | Submit p95 | Capture p95 | Timing passes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| One control | 238 | 4548.0 | 16.5 | 16.7 / 16.8 | 7.65 | 11.3 | 35.5 | 1/5 |
| One trial | 238 | 4540.1 | 21.3 | 16.6 / 16.7 | 6.01 | 8.8 | 25.8 | 3/5 |
| Six control | 1228 | 4302.6 | 50.2 | 33.5 / 41.7 | 30.16 | 34.7 | 43.9 | 0/5 |
| Six trial | 928 | 4957.8 | 38.7 | 41.7 / 41.9 | 32.48 | 38.0 | 43.8 | 0/5 |

The solo control cannot batch. Its timing range demonstrates variability. The six-actor median worsened even with 300 fewer draws. No repeatable passing result at 16.67/25 ms. Geometry and estimated scene texture bytes were unchanged. These counters exclude driver allocations and cannot certify peak temporary storage. Reject before integration. Do not change the 48 MiB budget, fidelity or the shipped paths. Raw observations under .artifacts/r13 include group13, static13, group-capture.mjs and static13-cost. Exact replay continues to use the dedicated export option. Full live qualification remains open.

### Camera visibility diagnostic

On archive 82bb5150 at frame zero, recompute each skinned part's current sphere and test it against the actual feed, main and shadow frusta. The left feed excluded 45 of 138 parts (252,089 triangles), the right 47 (257,225). Main and all three shadow passes excluded zero. Denominator per view was 1,478,076 actor triangles including repeated material passes represented by separate meshes. The two feeds alone could exclude 17.2% by this test. No timing projection follows. Recomputing these spheres scans deformed vertices. Rest-pose spheres would risk clipping. Retain caller-certified animatedBounds for supported scenes. No asset changes or new cache. Local reproduction in cull-review.mjs and cull-sample.mjs.

## Additive display casters · 30 December 2026

Use the isolated [419-draw refraction control](refraction13.md#resolve-opaque-color-before-refraction--30-december-2026) on RTX 3060 D3D11. Both arms keep identical feeds, actor motion, original geometry and the matching feed shadow map. Compare ordinary main shadow reconstruction against retaining the feed map and adding the two newly visible displays. Validate identical directional light, shadow projection, target and caster inclusion in the same frame. Preserve light depth and color. No cross-frame reuse. The diagnostic intercepted a Three.js clear operation and restricted traversal. This cannot ship as a general implementation.

**Measurement correction.** Reading all three directional maps during the draw initially produced final-frame differences of up to 109 levels even though every directional image matched. Repeating the capture without changing shadow policy also changed the image. Three r180 readback left the resolved framebuffer bound in place of the active multisample surface. Instrumentation affected 90/90 reads. Reject those final-image measurements. In the corrected trial explicitly restore the active target after each diagnostic read and assert the actual draw binding before continuing. No instrumentation reads on timed poses. Earlier tests that inspected shadow textures mid-draw without this assertion cannot independently certify multisampled final images.

[Corrected paired measurements](additive-shadow13.csv). Alternate first arm for 168 poses. Exclude 28 warmups and 15 readback poses with four overlapping warmups. Use 129 timing pairs. On the control and trial respectively, draw counts were 419 and 284, submitted triangles 7,399,064 and 5,922,104, GPU query p95 20.61 and 16.12 ms, CPU submission p95 23.8 and 20.7 ms. The GPU interval improved in 103 pairs. All 45 directional maps matched. Eleven of fifteen full RGBA pairs matched. Poses 0, 1, 42 and 140 differed in two, one, one and one channels respectively, peak one level.

Reject integration. The CPU submission p95 alone exceeded the frame target and exact image parity remains open. These are diagnostic queries, not sustained frame times. The separate nested readback correction is a correctness fix, independent of shadow sharing.
