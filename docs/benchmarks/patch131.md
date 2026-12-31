# 1.3.1 rendering follow-up

30 December 2026 · [MAV-164](../engineering/tasks/MAV-164.md) · [Original limits](../SPEC-1.3.0.md). Base 718fa46, source version 1.3.0. The existing first-parent release counter gives 1.3.1 on the next direct commit. Do not bump the anchor. Keep all previous misses and external checks.

**31 December release scope.** The staged patch preserves the 2a4d3e05 runtime. Its opt-in camera precision setting passed the [hair and skin numerical checks](#extended-reverse-and-shuffled-playback). Keep [capture cost](#matched-precision-cost), artist review and device qualification separate. [Camera and scene results](#performance-and-preview-exceptions) retain the original limits. R13-02 and R13-04 remain open. The live camera grouping and Studio display trials below are excluded from 1.3.1.

| ID | Original requirement | Control |
| --- | --- | --- |
| R13-02 | Both load orders, transition, capture, warm cost, four previews and interrupted replay | [Transitions](transitions13.md), [previews](camera13.md) |
| R13-04 | 1080p one and six actors, all effects and both feeds. Keep the 16.67/25 ms p95/p99 limits, toggles, protected images and fallback. | [Combined draws](parts13.md) |
| R13-08 | Six exact repeats per map at full and reduced resolutions, motion outliers, tips and filter order | [Recovered coverage](coverage13.md) |
| R13-09 | Source, gloss, layer, scatter, relight, shadow, reverse, controls and removal | [Precision controls](precision13.md) |

## Input and ownership

Reuse the installed camera bank and portrait material path. Avatarium supplies the unmodified GLBs, surface roles and color attributes. Cinemo supplies the recorded panels, lighting and animation times. Maverick owns interpolation and compositing. The IDE consumes the same published APIs. Keep all downstream pins and production fallbacks. No changes to an asset, camera or authoring application.

## R13-02 display trial

On Edge 159, RTX 3060 ANGLE D3D11, compare the ordinary 432 × 432 preview with [normalized storage](repeat13.md#normalized-versus-floating-point-preview-storage--30-december-2026). Resolve four samples and convert to the actual display. Both modes use the same seven poses. Draw 96 poses at 24 Hz, return in reverse and then sample index 19i modulo 96. Use all four original actors with preparation off and on. The ordinary contrast control missed 188 and 184 returns. No other control missed. All 1,536 normalized returns matched. All 768 forward hashes also matched the prior direct readback experiment. No alpha changes. Worst channel difference against ordinary capture was two levels.

Two 60-second pairs, contrast, preparation off, 7,199 callbacks per arm. Include presentation in each draw. Opposite arm order in the second pair. Frame p95 was 8.5 ms throughout. Warm draw p95 rose from 1.1 to 1.4 ms and 1.3 to 1.5 ms. GPU p95 rose from 0.755 to 2.341 ms and 1.807 to 2.302 ms. Separate 480-frame traces measured 0.096–0.099 ms for resolve and 0.038–0.039 ms for conversion at p95. Reject for live use. This screen is insufficient for a five-pair win. In 24 static draws the first changed pixels appeared on the transparent fringe after 12 unchanged opaque draws. The contrast file itself has no blended materials.

### Direct preview draw partitioning

Use the 2a4d3e05 archive and original contrast preview. The first differing draw traced above uses the Studio fringe on the hair, followed by the brow fringe. Test three alternatives without changing color storage or including another renderer. Each arm checks the seven poses, then 96 poses at 24 Hz, 96 reverse returns and 96 returns at index 19i modulo 96. Read back the displayed 432 × 432 four-sample canvas and verify the GPU, geometry hashes and GL state. The counts below are mismatched returns out of 192. Reject on any miss before timing.

- Split 12,402 fringe indices into consecutive [draw ranges](https://threejs.org/docs/pages/BufferGeometry.html) on triangle boundaries. Preserve order, restore the shared geometry immediately after the draw. Two, eight, 32 and 128 requested partitions missed 184, 187, 187 and 180. Unmodified controls missed 189 and 179.
- Replay the fringe with complementary [sample coverage](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/sampleCoverage) masks. At 25%, 50% and 75% initial coverage, hair alone missed 38, 59 and 78. Applying the same strategy to both fringes missed 48, 43 and 78.
- Draw each fringe with non-overlapping scissor rectangles. Twelve horizontal strips initially matched, but three preparation-enabled repeats missed 2, 2 and 4. Sixteen strips matched those three repeats but missed twice without preparation. Two to 16 vertical strips missed 73–121. A short seven-pose pass alone would have missed these failures.

No partitioning change ships. Local traces use sliceSeek-a and fringeSeek-a, b, c and col under .artifacts/r13. The use of actual GLB labels to locate draws is confined to diagnostics. The engine never selects this path by model or material name.

Edge on this adapter also exposes [OES_sample_variables](https://registry.khronos.org/webgl/extensions/OES_sample_variables/). In a disposable WebGL2 test, apply the extension only to the two fringe programs and keep geometry intact. Selecting the current sample via gl_SampleID missed 186 returns, forwarding gl_SampleMaskIn missed 189, and referencing gl_SampleID in a range guard missed 184. The two unmodified controls missed 187 and 189. Reject before timing. Browser [drawing buffer storage](https://registry.khronos.org/webgl/specs/latest/1.0/) does not guarantee the normalized 16-bit attachment used for the separate display trial. The device exposed EXT_texture_norm16 but no multisampled-render-to-texture extension. Local receipt sampleSeek-first.

### 31 December · Separate sample masks on transparent edges

Use the 432 × 432 contrast case above on installed 2a4d3e05. Retain all four samples, poses, alpha and blend factors. Split each transparent fringe into complementary [fragment coverage masks](https://registry.khronos.org/OpenGL/extensions/OES/OES_sample_variables.txt) in the isolated test. With bitmasks 3/12, 5/10 and 9/6 the two-draw alternatives missed 22, 55 and 21 of 192 returns respectively, despite restoring both short checks. Ordinary controls missed 169 and 178.

Assign one bit per submission using 1, 2, 4 and 8. Repeat with a single instanced submission passing one bit per instance as a flat integer from the vertex shader. All seven separate-draw runs and four instanced runs matched all 96 forward hashes across runs and all 2,112 reverse and shuffled returns. The instanced controls missed 182 and 172. Against the first direct image sequence, the seven instanced probe poses had peak error one level and unchanged alpha. This is a numerical result for one model. It does not qualify the other three, a production renderer or artist acceptance.

Two opposite-order pairs, fresh Edge processes, preparation off, 60 seconds per arm. Include all presentation work. All four receipts passed verifyPreview. Times in ms.

| Pair and order | Path | Frames | Startup | Frame p95 | Draw p95 | GPU p95 | Restored |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1 first | Direct | 3,442 | 1,229.9 | 18.2 | 1.0 | 1.954 | No |
| 1 second | Instanced | 3,531 | 1,183.6 | 18.2 | 1.0 | 3.268 | Yes |
| 2 first | Instanced | 3,536 | 1,729.4 | 18.1 | 1.4 | 3.380 | Yes |
| 2 second | Direct | 3,597 | 1,846.8 | 16.8 | 1.5 | 1.894 | No |

Reject before integration. The instanced experiment increases GPU time in both orders and misses frame p95 in the second comparison. It also intercepts shader creation in the probe. The [installed Three.js shader builder](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLProgram.js#L734) places precision before material code. A separate trial with the standard material compilation hook and InstancedBufferGeometry failed shader preparation at fragment line 60 because the extension must precede non-preprocessor tokens. Preserve the error check. The stencil alternative, which does not change the material shader, missed 5, 4, 3 and 7 returns with preparation alternating on and off. No renderer interception or new dependency ships.

Local receipts under .artifacts/r13 use maskTrial-a, maskTrial-b, instMask-a, cost-{canvas,mask}-maskPair{1,2} and stMask-a. The first stencil run failed to save due to an existing output name. The numbers above use the separate successful receipt. The original file stayed intact.

## R13-08 and R13-09 edge investigation

Use the [matched hair inputs](coverage13.md) and compare the original four-sample HDR buffer directly after each draw. In the protected 480 × 576 region the first hair draw introduced 255 negative pixels at 0 s and 279 at 1/24 s, with minima −0.802 and −3.148. The original 171,418 RGB triples range from 0.00556 to 0.59738. The exported colors are valid. A normalized buffer clips negative light and loses HDR range. Increasing its upper bound by scaling RGB alone did not address the negative values. Reject that substitution.

The [rasterization rules](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dcl-input) explain how pixel-center interpolation can sample outside a thin triangle. Compare sampling vertex color within covered samples using the GLSL centroid qualifier. Leave UVs, texture derivatives, normals, opacity, blending, geometry and sample count unchanged. Reuse the installed Three.js 0.180.0 [shader chunks](https://github.com/mrdoob/three.js/blob/r180/src/renderers/shaders/ShaderChunk/color_pars_fragment.glsl.js) and the existing [material hook](https://threejs.org/docs/pages/Material.html#onBeforeCompile). The [upstream declaration](https://github.com/mrdoob/three.js/blob/dev/src/renderers/shaders/ShaderChunk/color_pars_fragment.glsl.js) uses a different color vector layout and still defaults to ordinary interpolation. No dependency upgrade or renderer fork. Preserve uncolored materials, RGBA and non-hair surfaces. Revert the paired vertex and fragment changes together if quality or cost regresses.

The isolated centroid control removed the two observed negative regions. Full-size partial-map inspection at 0 and 1.3 seconds showed fewer bright flecks in dark strands. Motion outliers fell from 11,251 to 8,856. The solid crop still missed by one channel at 7.4 s. Keep temporal review, exact replay and installed qualification separate. The experiment combining normalized storage and centroid matched the repeat checks but cannot preserve general HDR. No production recommendation from that combination.

## Packed RGB interpolation check

30 December 2026. Isolated offline npm installation of the preliminary test archive (manifest 1.3.1, unstamped renderer 1.3.0, SHA-256 6a48a51b29bfe3b1658d757f30197fb029128a5a0c795f3691e690429698c82f), Three.js 0.180.0. Run the [portrait controls](../../packages/render3d/test/profile-controls13.mjs) on Edge, RTX 3060, D3D11. Launch fresh for each input. Use the [same fixture and camera sequence](precision13.md#matched-image-comparisons). Entries below give the first rejected assertion in each failed launch. Each difference peaked at one byte level.

| Input | Launch 1 | Launch 2 | Launch 3 |
| --- | --- | --- | --- |
| Partial | 6 exact | 6 exact | 1 channel at 0 s |
| Solid | 6 exact | 2 channels at 7.4 s | 1 channel at 0 s |
| Skin | 21 exact | 2 channels after removal at 7.4 s | 1 channel after removal at 7.4 s |

Launch 1 had 8,856 and 8,385 motion outliers (previously 11,251 and 10,777). All six reduced-size repeats per map matched. Switching filters changed 617 and 297 channels. Interpolation improves the strand edges. It cannot guarantee identical blending across redraws.

### Full precision without shader rounding

In a separate trial change only the optics target on the same candidate to four-sample RGBA32F. Require EXT_float_blend. This preserves HDR and avoids the extra material programs of the [earlier rounding approach](precision13.md). Budget an additional 79.1 MiB per 1080p view. Compare with the unmodified candidate alternating draw order at each pose. Both maps passed six full and six reduced repeats. Filter changes affected 607 and 288 channels. Motion outliers were 8,861 and 8,390, five more per map than the corrected half-float path but below the original control. Skin passed 21 repeats. Across 70 full frames and protected regions the maximum mean error was 0.0141 levels and at most six pixels per region exceeded 12. Peak error was 54 in skin, one in hair. This is diagnostic evidence only.

Two partial-map pairs in opposite orders, 60 seconds per arm at 1920 × 1080. Times are milliseconds. The four launches retained 178 draws and 56 programs.

| Buffer | Frames | Frame p95 / p99 | Submit p95 | GPU p95 | Prepare | Capture p95 |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Half | 2919 | 33.4 / 41.7 | 4.9 | 2.976 | 323.1 | 19.4 |
| Full | 2713 | 33.4 / 41.7 | 4.9 | 3.482 | 377.0 | 18.9 |
| Full | 1694 | 41.9 / 50.1 | 6.6 | 4.372 | 393.6 | 29.9 |
| Half | 1235 | 58.4 / 66.7 | 9.4 | 4.751 | 563.1 | 34.3 |

Host load varied across the run and reached 100% CPU afterward. The two pairs disagree on GPU and preparation cost. Keep this out of the default renderer. No sustained performance verdict.

### Stamped 1.3.1 precision retest

30 December 2026. Run the same partial-map test in ten isolated Edge launches with the stamped archive below. Alternate the first arm each round. The trial changes only the optical target from RGBA16F to RGBA32F in memory. Require a matching RTX 3060 D3D11 identity, four samples, 1080p, at least 60 seconds after 24 warmups, followed by 12 captures. All ten runs retained 178 draws, two passes and 56 programs. CPU is a single system load sample before launch. The host column times scene construction including the supplied animation and pose callbacks. Times in milliseconds.

| Pair | Bits | CPU % | Frames | Frame p95 / p99 | Host p95 | Submit p95 | GPU p95 | Prepare | Capture p95 |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 16 | 94 | 1371 | 58.4 / 66.8 | 48.8 | 9.2 | 4.278 | 555.1 | 31.4 |
| 1 | 32 | 97 | 2107 | 41.7 / 49.8 | 33.0 | 6.5 | 3.413 | 420.7 | 22.3 |
| 2 | 32 | 45 | 1759 | 41.9 / 50.2 | 37.7 | 7.6 | 3.688 | 526.7 | 22.1 |
| 2 | 16 | 77 | 1899 | 41.9 / 58.1 | 38.2 | 7.3 | 3.616 | 527.0 | 24.8 |
| 3 | 16 | 49 | 1668 | 41.9 / 50.1 | 38.1 | 7.2 | 3.518 | 500.7 | 22.1 |
| 3 | 32 | 87 | 1954 | 50.0 / 58.4 | 42.1 | 7.6 | 4.193 | 521.9 | 18.1 |
| 4 | 32 | 45 | 1585 | 50.1 / 58.4 | 42.6 | 8.1 | 4.466 | 484.0 | 23.2 |
| 4 | 16 | 96 | 1980 | 41.8 / 50.1 | 36.3 | 6.7 | 3.105 | 497.1 | 18.4 |
| 5 | 16 | 66 | 2535 | 33.4 / 41.7 | 28.0 | 5.3 | 2.983 | 380.9 | 25.4 |
| 5 | 32 | 57 | 2368 | 41.6 / 50.1 | 32.0 | 5.8 | 3.414 | 404.8 | 28.9 |

Reject the default precision change. Four of five pairs increased GPU p95 and three increased frame p95. Median GPU p95 changed from 3.518 to 3.688 ms. The workload was variable, so this does not isolate a universal hardware cost. The capture-only result does not establish a live solution for R13-02, R13-08 or R13-09.

## R13-04 directional depth grouping

Compare the [ordered control](parts13.md#ordered-shared-casters--r13-04) with an isolated depth submission trial on its original castSun build. Use Three.js 0.180.0 [instanced geometry](https://threejs.org/docs/pages/InstancedBufferGeometry.html) and [custom depth material](https://threejs.org/docs/pages/Object3D.html#customDepthMaterial). [Both shadow implementations](parts13.md#separate-shadow-layouts--30-december-2026) support this hook. Keep the same per-instance bone matrices, bind inverses and shadow camera transforms. Group only the fixture's identical geometry and compatible morph states. No new dependencies. Revert to ordinary submissions for unsupported casters. This prototype assumes one six-actor skeleton order and has no general fallback coverage.

The first probe used the old palette width to index the combined texture. Reject it. Read the width from the sampled texture and repeat the 15 poses, ordered control, trial, ordered control. The 22 groups reduced submissions from 284 to 174. All 45 shadows and 30 feeds matched exactly. Three final display channels differed across the trial and six across the repeated control, maximum one in each. Keep final repeatability open.

In one 60-second pair the ordered control measured 16.5 / 16.8 ms frame p95 / p99, 11.4 ms submission p95, 6.724 ms GPU p95 and 3,693.2 ms preparation. Grouped depth measured 16.8 / 16.9 ms, 13.7 ms, 5.427 ms and 4,577.5 ms respectively. Programs rose from 48 to 50. Capture p95 rose from 23.5 to 32.1 ms. CPU load samples were 79%, 79% and 93%. Fewer draws did not meet the acceptance requirements. Neither prototype is in the archive.

## Version check

For the isolated release rehearsal, run stamp before pack-extensions in a temporary copy. The resulting archive SHA-256 is 326f1cb1b4a0774ab986adb78353f0803f099d1cd99febc998df15dc19b20ed0. In a clean offline npm installation both package.json and rendererVersion3D from the cinematic entry reported 1.3.1. No registry publication.

Set MAVERICK_CAMERA_CANDIDATE to 1.3.1 for [camera-cost13](../../tools/qa/camera-cost13.mjs). Omit it for the original 1.3.0 runs. The comparator checks the installed renderer stamp on both 1.3 builds and excludes only that generated file when deciding whether the builds contain different code. It retains the complete hash for resuming a run. The preliminary archive failed the stamp check as expected. The isolated release rehearsal passed. Existing 1.1.0 and 1.2.1 controls predate the version export.

## Installed retest and open items

This section records the earlier standard-precision run. See the [later installed recovery archive](#recovery-and-installed-retest) for the opt-in path.

- Typecheck, build, 355 root tests, 562 renderer tests and 22 camera and release checks passed. The renderer rerun includes the first-pixel negative control. The 22 include a stale renderer negative control.
- Edge D3D11 on RTX 3060 passed portrait13, shadow13 and joint13. The combined13 browser run failed the protected solo comparison at two actors. Both 1.3.0 control launches and both candidate launches of the same fixture with pixel-difference logging then passed. Retain the failed launch. R13-12 has an intermittent retest anomaly alongside the prior Radeon pass. The initial assertion combines pose and pixel equality. Do not attribute it to either without a captured failure.
- Partial hair passed. Solid failed at 7.4 s with two channels differing by one level. Skin failed the repeat check. Preserve the offline export fallback and original material controls.
- At 1920 × 1080 the installed one-actor run recorded 5,301 frames, p95 / p99 16.8 / 24.9 ms, submission p95 15.6 ms, GPU p95 7.012 ms, 238 draws, capture p95 39.6 ms. Six actors recorded 1,380 frames, 58.4 / 66.9 ms, submission 57.3 ms, GPU 47.667 ms, 1,228 draws and capture 56.1 ms. Both failed. CPU load was 76% and 97% before the launches and 91% after cleanup. These single runs cannot qualify a performance improvement.
- Keep all four requirements open. Repeat the paired performance checks with idle resources. Investigate ordinary MSAA repeatability independently of the timing failures. No owner visual approval or consumer adoption is inferred.

### Additional standalone and browser checks

The stamped archive loaded all 16 package entry points and 312 required functions. Strict TypeScript compilation passed for the standard, mounted and cinematic examples. Playwright 1.66.1 passed the installed Chromium M1–M7 checks, including deliberately incorrect feed order, 600 replay steps and 20 restarts. Tutorial smoke passed. The workspace browser matrix passed in Chromium, Firefox and WebKit for replay, input, recovery, ordinary Play, actor loading and Office. The two 48-frame Chromium moving-shadow sequences measured at most 1.163 px edge error and 0.522 px excess motion, within the 2 px and 1 px limits. Those controls do not replace the failed production repeats. No test browser or harness process was left running. CPU load was still 91% after the matrix.

Do not ship either diagnostic rendering change by default. The supplied optical buffer trial consumes additional memory and does not cover direct-to-canvas previews. A general solution must cover both without changing display precision, timing limits or the approved offline mode. The six-actor trial assumes fixed caster membership and cannot replace the general material and shadow paths.

## First differing channel · R13-08, R13-09 and R13-12

Use the [portrait harness](../../packages/render3d/test/profile-controls13.mjs) with the same 1.3.1 install. A negative control changes only blue at (1223, 127) on the 1.3-second hair return. The harness rejects it and reports the full-frame pixel, channel and values. Coordinates start at the upper left of the returned image. No tolerance changed.

Both hair inputs passed on the next launch. Skin removal reported red 124 → 125 at (1440, 377), 7.4 s. Freeze that same pose with no skin profile and reset history each time. Ten of 48 outputs read 125 rather than 124 without any profile change. Trace the linear color in the camera target before the lens pass. Using the same framebuffer format resolve a five-pixel square centered at (1440, 702) in lower-left WebGL coordinates after each relevant draw. Check WebGL errors and restore the target. Repeat on 48 fresh captures.

| Stage | Red | Count |
| --- | ---: | ---: |
| Opaque skin | 0.5732421875 | 48 |
| After transparent brow, final red 124 | 0.2032470703125 | 47 |
| After transparent brow, final red 125 | 0.203369140625 | 1 |

The first observed difference is a half-float step after a 192-triangle, double-sided, single-pass transparent draw with depth writes off and alpha test 0.05. This isolates the observed pixel from skin profile removal. A resolved readback cannot establish identical individual sample values. Keep the source asset, alpha test, colors and exposure. Do not retune skin or change the asset to conceal the difference.

As a separate control, run [blend13](../../packages/render3d/test/render-blend13.mjs) with the original four samples and 1,016 redraw comparisons per format. Before each draw compare the ordinary full clear, [invalidate](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/invalidateFramebuffer) then full clear, clearBufferfv, two half-width scissored clears, and ordinary clear again. In that order RGBA8 had 18, 13, 9, 13 and 12 mismatches. RGBA16F had 252, 101, 66, 99 and 135. Reject all three alternative clears.

For the combined scene use the same frame 31 in 1.3.0 and 1.3.1. Draw a solo reference, then 24 cycles of solo, six feature toggles and duo. Check the first actor's world matrices, morphs and skin weights independently of the 176 × 480 protected RGB rectangle. Compare each solo and duo against the reference and each other. Run once per version with Playwright Edge and once with the original browser harness flags. All 96 cycles matched. This did not reproduce the first failure. Keep that first result and the independent six-actor timing failures.

### Transparent submission order control

The brow observation prompted a test of draw boundaries. Keep the asset-free blend13 inputs, source-over factors and original 800-triangle order. Change only the number of consecutive triangles submitted per draw. Each row includes 1,016 comparisons per format on the same RTX 3060 D3D11 adapter. No readback between groups.

| Triangles per draw | Draws | Inexact RGBA8 | Inexact RGBA16F |
| ---: | ---: | ---: | ---: |
| 800 | 1 | 13 | 150 |
| 100 | 8 | 8 | 186 |
| 16 | 50 | 15 | 170 |
| 1 | 800 | 209 | 793 |
| 800 | 1 | 13 | 151 |

Even one triangle per draw failed. Reject splitting transparent geometry. No change to the renderer. CPU load measured 100% before and 99% after, so these counts address repeatability only. Keep the five-pair performance qualification pending on idle hardware.

## R13-02 · Motion position sampling

30 December 2026. Trace the motion reference and vector passes in [motion.js](../../packages/render3d/src/cinematic/motion.js). They read every vertex. The engine also samples complete meshes for [geometry inspection](../../packages/render3d/src/pose-output.ts). A panel query may request only three vertices, so keep the existing individual reads there. The existing small-cast drawing path produces GPU inputs and has different precision and ownership requirements.

Three.js 0.180.0 [Mesh](https://github.com/mrdoob/three.js/blob/r180/src/objects/Mesh.js) scans the influence list per vertex. Its [SkinnedMesh](https://github.com/mrdoob/three.js/blob/r180/src/objects/SkinnedMesh.js) multiplies two matrices for each nonzero joint weight. The [0.188.0 implementation](https://github.com/mrdoob/three.js/blob/r188/src/objects/SkinnedMesh.js) applies two individual transforms to a vector instead. That changes the order of arithmetic and the [morph loop](https://github.com/mrdoob/three.js/blob/r188/src/objects/Mesh.js) still scans all weights. Do not change the dependency or use the rounded GPU bone texture as a CPU reference.

Compare the installed implementation with three isolated CPU variants. First, feed only nonzero influences and their matching attributes to the installed Mesh sampler in original order. Second, compute a double-precision transform for each referenced joint once per sampled mesh using Three.js matrices. Third, combine the two. Keep bind transforms, weight order, normalized attributes and the final Float32 conversion. Do not retain transforms between reads. No worker, WASM, asset or consumer change. Reject any differing coordinate, including on reverse seek. Preserve custom vertex readers and ordinary meshes.

The local numerical control uses 127 vertices, five hierarchical joints, 17 targets, relative and absolute positions, mirrored nonuniform scale and both floating weights and normalized interleaved bytes. Compare steps 0, 1, 7, 11, 18, 11 and 0. All three variants matched in 84 comparisons, 32,004 coordinates. This test addresses numerical agreement only. Require the original delivery fixture and matched timing before adoption.

On the [delivery fixture](transitions13.md#matched-controls), each variant matched all 5,584,632 coordinate values over 216 full mesh reads. Aggregate CPU time in a single instrumented launch was 550.3 ms for the installed reader, 521.6 ms skipping zero morphs, 284.0 ms reusing joint transforms and 273.3 ms for both. The installed reader ran first on each mesh. This diagnostic motivates testing joint reuse alone while keeping the original morph reader.

Compare the standalone patch archive with the isolated joint trial (archive SHA-256 `039349640474570f6094bca6440c6725b21b2ddfda5e2f73d0e087b5a52497d5`). Edge 159, RTX 3060 D3D11, ordinary configuration, forward order, 1080p. Alternate archive order for five pairs starting with the control. Report control / trial milliseconds including the first resumed callback. Keep failed launches in place. A failed shadow reset occurs before the warm loop.

| Pair | Cold | Transition | Capture | Warm frame p95 |
| --- | ---: | ---: | ---: | ---: |
| 1 | 9910.7 / 11609.4 | 6251.7 / 7146.2 | 5149.6 / 5757.0 | 16.4 / 13.8 |
| 2 | failed / 10291.4 | — / 6369.8 | — / 5114.9 | — / 14.0 |
| 3 | failed / 11941.7 | — / 7434.5 | — / 5990.5 | — / 17.9 |
| 4 | 13583.8 / 12255.8 | 8900.8 / 7492.3 | 7307.7 / 6254.0 | 15.1 / 17.0 |
| 5 | 13857.7 / 12349.4 | 8572.9 / 7881.8 | 6955.3 / 6362.1 | 14.5 / 15.1 |

Reject the trial. The eight completed launches had identical motion hashes. All three complete pairs differed on the four shadow hashes and the third exposure. Two also differed on the third anime panel. Both failed controls reported a focus reset mismatch. Warm p95 regressed in pairs 4 and 5 and transition time regressed in pair 1. CPU load samples ranged from 29% to 94%. No five-pair verdict or causal claim about the sampler follows. Leave the public readers unchanged.

### Shadow reset isolation

Repeat the delivery setup and collect all changed RGBA bytes before reporting failure. Compare the initial default and restored renders. Then repeat 24 cycles of unchanged lighting, focused lighting and reset. Of 73 comparisons per installation, the control failed only the initial reset (byte 3,905,488, red 56 to 55). The trial failed one focused comparison (five channels by one level). All unchanged draws matched. Both probes failed exactness.

In a fresh control, also disable shadows before each cycle, compare the unlit draw with the first unlit draw, then compare restored default lighting with the preceding reset and an immediate repeat. All 121 comparisons matched. This does not establish a persistent focus state error or exclude intermittent rendering differences. Keep the original failure and the exactness requirement.

The separate combined-scene check now reports pose/weight disagreement and the count of changed protected pixels independently. A fresh installed run passed one, two and six actors, including toggles and replay. This functional result does not supersede the earlier intermittent solo mismatch or qualify frame times.

## R13-04 · Skeleton traversal during drawing

Compare the [ordered control](parts13.md#ordered-shared-casters--r13-04) with the [bone-only branch experiment](parts13.md#bone-only-branches--30-december-2026) limited to renderer calls. Use the same isolated castSun installation. Identify six initially visible roots containing only visible bones. Temporarily exclude these branches from visible traversal during each draw and restore flags in a finally block. Retain matrix updates, animation, pose sampling, all geometry, each shadow map and both moving feeds. The test assumes an immutable hierarchy. A newly attached object or a user visibility change invalidates eligibility.

For each of the 15 moving poses, draw the ordered control, trial and control again. Check all 552 world matrices and the restored flags. Both comparisons matched every matrix, 45 shadow maps and 30 feed outputs. Across the 15 main views five channels differed in the trial and three in the repeated control, peak one in each. Exact main output remains open.

Separate 60-second runs on Edge RTX 3060 D3D11 at 1080p. Both kept 284 draws and 48 programs. The combined verifier checked all 8,256 frame rows. Times in ms.

| Arm | Frames | Frame p95 / p99 | Submit p95 | GPU p95 | Prepare | Capture p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ordered | 4,291 | 16.9 / 25.1 | 15.8 | 5.724 | 5206.0 | 33.7 |
| Draw-only exclusion | 3,965 | 25.0 / 25.1 | 15.6 | 5.905 | 4685.9 | 31.1 |

Reject for integration. Neither met the frame limits. CPU readings before each arm and after cleanup were 91%, 76% and 91%. The pair cannot establish a speed difference under controlled load. No public behavior changed.

On the installed patch with no trial modifications, repeat six actors first and one second on the same RTX. At 53% and 34% CPU before each launch, the 2,328 and 5,210 frame runs gave p95 / p99 of 33.4 / 41.8 and 16.8 / 16.9 ms. Submission p95 was 33.7 and 8.8 ms, GPU p95 29.958 and 3.597 ms. Both missed the original gate. This is a separate retest of the installed package, not a comparison with the prototype.

## Portrait sampling cost

30 December 2026. In the partial-map timing fixture, trace the existing host callbacks before the final camera bank render. Over 2,384 frames in 60.002 s, the pose solver requested five intermediate renders per frame. The 11,920 intermediate renders accounted for 45.680 s of 50.804 s inside the host callback. Pose readback took 2.955 s. This is specific to this rehearsal callback. Do not subtract this cost from recorded results.

The public evaluatePose3D accepts a sampler. The installed view.sample still renders. The [actor reader](../../packages/render3d/src/actors.ts) updates world matrices and [samplePose](../../packages/render3d/src/pose-output.ts) reads the palette. Three.js 0.180.0 separates [animation](https://threejs.org/docs/pages/AnimationMixer.html), [world transforms](https://threejs.org/docs/pages/Object3D.html) and [skeleton updates](https://threejs.org/docs/pages/Skeleton.html) from presentation. An upgrade alone would not remove explicit calls to render. Avoid duplicating the mixer, copying the rig, substituting previous poses or changing constraint iterations.

In an isolated diagnostic, keep setup, validation, pose reads and cleanup. Skip submission only for intermediate solver evaluations. Compare all joint channels, every accepted final weight and the presented image on forward and reverse samples. Keep the original path for all user-visible draws. A diagnostic cannot demonstrate safe reuse with arbitrary callbacks, lighting caches, shadow state or lost contexts.

Reject the initial probe. It intercepted the final bank draw too (174 skipped draws instead of 145). Restrict the intervention to the sampler passed to the solver. At 0 through 23 ticks of 1/24 s then ticks 23, 18, 11, 5 and 0, compare control, trial and control at each pose. All 836,070 joint sample values, final morph reports and 29 full 1080p images matched exactly in each comparison. Every pose still took five solver samples.

Three fresh launches per input passed the existing profile controls with this intervention. Each launch skipped 90 intermediate draws per hair map or 210 for skin. Both maps had six exact repeats at full and reduced resolutions on each launch. Partial and solid outlier counts stayed at 8,856 and 8,385 respectively. Switching filters changed 617 and 297 channels. Each skin run passed 21 repeated comparisons. These results do not supersede ordinary full-draw failures or establish a driver fix.

[Five alternating pairs](pose-sampling131.csv) on the original partial map and installed 326f1cb1 with the trial applied in memory. Use a fresh Edge 159 process for each arm on RTX 3060 D3D11. Keep the 24-frame warmup, 60 seconds per arm and 12 subsequent captures. The control starts rounds 1, 3 and 5. Both arms sample the same 24 absolute times in a loop at 1080p with four samples. Column times in ms. Cold includes setup, preparation and the first completed draw. GPU queries cover only the final render, excluding the five intermediate submissions in the control.

| Median across launches | Control | Evaluate only |
| --- | ---: | ---: |
| Cold | 7714.8 | 2815.6 |
| Browser interval p50 / p95 / p99 | 33.3 / 41.8 / 50.0 | 8.3 / 8.5 / 8.7 |
| Host callback p95 | 35.9 | 4.9 |
| Submission p95 | 6.8 | 5.0 |
| Final GPU p95 | 3.244 | 9.345 |
| Capture p95 | 23.8 | 17.0 |

Every pair improved total startup, frame p95 and capture p95. Shader setup moved to bank preparation, so that phase alone became slower. Final GPU p95 increased in every pair, with 36 missing GPU readings across trial launches. Peak frame interval reached 150.1 ms in the trial and 316.7 ms in the control. CPU readings ranged from 53 to 94%. Both arms retained 178 final draws, two passes, 27,150,052 geometry bytes and 106,233,856 estimated texture bytes. Program count dropped from 56 to 30. Limit adoption to the explicit [pose sampler](../HANDOFF-130.md#sampling-poses-between-visible-frames). Keep all ordinary render and camera behaviors. This measures a single rehearsal workload and does not qualify the six-actor scene or camera transitions.

## Installed evaluation option

Stamp 1.3.1 in a temporary copy after building. Archive SHA-256 `c57a210584879a6b26c28967f67fe10950f0d0a83aab334edb13c67be49103fe`. Offline installation used the existing machine cache after the sandbox cache missed Three.js. Lock integrity, 456 distribution files, 16 entry imports, strict TypeScript examples and the cinematic version check passed.

The [character recovery regression](../../packages/render3d/test/render-character-passes12.mjs) detected a draw on the previous archive. On this archive it validated zero draws and triangles, unchanged canvas, matching joint channels after seeking and matching first depth output, before and after context recovery. All four final beauty captures matched. With the installed API the 29-pose comparison again matched 836,070 values, morph reports and every image byte. A separate 60.002 s run recorded 7,181 frames, p50/p95/p99 8.3/8.5/8.5 ms, maximum 33.3 ms. Host and submit p95 were both 4.7 ms. Final GPU p95 was 9.089 ms with three missing readings.

Use the [recovered partial profile and solid control](coverage13.md#matched-inputs). Keep the original host timeline. Change only the five intermediate solver calls to evaluateOnly. Three fresh launches per input matched every hair hash and skin report. Both maps passed all six full and six reduced repeats per launch with the same outliers and filter responses as the trial. All 21 skin repeats per launch passed. A separate inspection of the partial and solid crops at 1.3 and 7.4 s showed separated tips on the forehead and finer strands near the temple with partial coverage. The solid version had a broader, continuous dark edge. Approval remains with the artist.

Two additional skin inspections failed at 7.4 s. The first differed after removal at (1372,377), green 76 → 77. The next retained diagnostic crops even on failure and found the same class of mismatch on source PBR at (1340,375), blue 88 → 89. At 1.3 s the default profile was visibly darker than source PBR, with highlights on the nose and shoulder. Relighting brightened both the skin and background. Preserve the original lighting and maps for comparisons. Do not infer exact repeatability from a successful launch or blame profile removal alone.

Use the same installed archive and repeat three launches per input with the original full-draw sampler. All three solid launches passed. Partial passed launches 1 and 3. Launch 2 differed at 7.4 s by one blue level at (1461,381), 76 → 77. Skin passed launches 1 and 2. Launch 3 failed removal at 7.4 s at (1340,375), blue 89 → 88. These are full-frame coordinates within the test crops. A crop can include multiple surfaces. Keep R13-08 and R13-09 open. The faster sampler is optional and does not guarantee repeatability. Preserve the solid production fallback and the separate offline capture path.

### Shared transparent surface in the two crops

On c57a2105, inspect (1340,375), (1372,377), (1440,377) and (1461,381) in displayed top-left coordinates at 7.4 s. After each draw resolve a 126 × 11 area of the four-sample HDR target and read the values before applying the lens. Only the skin and transparent brow draws changed these four resolved pixels in 64 consecutive static captures per fixture. Each fixture was stable within those 64 reads. Do not compare absolute colors between the two source scenes.

Repeat the original ten-step partial sequence and six-step source PBR sequence twelve times each. Keep the original full draws for the partial map and evaluateOnly for the source PBR solver. Sample after each of the two identified draws on each return to 7.4 s. The four resolved skin values stayed constant within each fixture across 24 returns. The first visible differences appeared after the transparent brow. These readbacks do not distinguish individual MSAA samples.

| Fixture and coordinate | Channel | Skin | After blending | Final value × observations |
| --- | --- | ---: | --- | --- |
| Partial (1461,381) | B | 0.2178955078125 | 0.0732421875 or 0.07330322265625 | 76 × 21, 77 × 3 |
| Source (1340,375) | B | 0.1212158203125 | 0.0987548828125 or 0.09881591796875 | 88 × 23, 89 × 1 |
| Source (1440,377) | R | 0.5732421875 | 0.2032470703125 or 0.203369140625 | 124 × 23, 125 × 1 |

In this input the hair crop includes both surfaces. Do not tune hair opacity or gloss to hide these errors. Compare the [Three.js material option](https://threejs.org/docs/pages/Material.html) for premultiplied alpha on transparent, non-transmissive standard materials using normal blending. The [r180 state](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLState.js) uses ONE for source RGB when alpha multiplication takes place in the shader. Keep the remaining blend factors, geometry, sample count, draw order and opacity fixed. The earlier synthetic smoke test failed this alternative. Reject it here on any repeat mismatch.

The first probes incorrectly required premultiplication on the opaque core with the same material name and aborted. Check the transparent draw specifically. All 24 observed returns per fixture used premultiplied alpha on that draw. The partial input still produced blue 76 × 22 and 77 × 2 at (1461,381). Source PBR still produced red 124 × 23 and 125 × 1 at (1440,377). Reject before performance testing. No change to the shipped blend state. Local records use spots131, seekspots131 and premCspots131 under .artifacts/r13 and .artifacts/binding130.

## Precision for transparent layers

30 December 2026 · R13-08 and R13-09. Keep the existing Three.js 0.180.0 camera bank. The earlier measurements above reject changing every buffer and reject modifying the asset. For panels explicitly requesting [float32Blend](../HANDOFF-130.md#precision-for-transparent-layers), compare the [r180 resolve path](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLTextures.js#L2150) and [render target controls](https://threejs.org/docs/pages/RenderTarget.html). Keep four samples, HDR, depth testing and existing blend factors. Require [floating-point blending](https://developer.mozilla.org/en-US/docs/Web/API/EXT_float_blend), filtering, attachment and sample support. Skip depth resolve only when no lens operation needs depth. Leave the default, existing effects and XR in place. No dependency change.

Use the [recovered maps](coverage13.md) and [portrait controls](../../packages/render3d/test/profile-controls13.mjs). In the host sample callback use evaluateOnly for the five intermediate pose queries. Return the original panels with float32Blend enabled in every panel's settings. Keep the original times, lenses, lighting, exposure, filters, asset and map bytes. Test each map and skin in a fresh Edge process. Repeat with readbacks for inspection.

Installed 1.3.1 archive SHA-256 `ac6d947e173892d71131b604862ac9b4d14445c82233dfe2315dd5fae573bd23`, RTX 3060 D3D11. Both launches produced identical reports for each input.

| Input | 1080p exact repeats | 960 × 540 filter repeats | Filter response, changed channels | Motion outliers, original → candidate |
| --- | ---: | ---: | ---: | ---: |
| Partial | 6/6 | 6/6 | 607 | 11,251 → 8,861 |
| Solid | 6/6 | 6/6 | 288 | 10,777 → 8,390 |
| Skin, seven states | 21/21 | — | — | — |

Preserved the protected hair, scene and removal checks. Inspected partial 7.4 s and initial skin 1.3 s stills. Fine transparent strands remain visible. Stills cannot establish motion quality or creative acceptance. The separate Chromium shadow control reached 1.163 px edge error and 0.522 px excess movement.

One pre-integration pair on the same adapter, 24 warmups, at least 60 seconds per arm, 12 captures. Both used evaluateOnly, 178 draws, two passes and 30 programs. At 7,194 and 7,197 frames respectively, frame p95/p99 stayed at 8.5/8.6 ms. GPU p95 changed from 9.483 to 9.261 ms, submission from 4.2 to 4.6 ms and capture p95 from 15.4 to 18.4 ms. Extra color storage is 79.1 MiB for the 1080p buffer. Do not infer a five-pair speed improvement or make this the default. The candidate and host diagnostics are recorded under fp131-first, fp131-review and noZ-timing in the local qualification directory.

### Recovery and installed retest

30 December · Final test archive SHA-256 `2a4d3e05df5e1b545a5d5171dfaee78ef26a883e4bb86ddff8f50fca2f0bfdab`. Revalidate extension support on a restored Three.js context. Check the bound framebuffer on first allocation and resize. Simulate missing extensions, reduced sample capacity and incomplete allocation. Repeated unsupported allocations must reject and restore the previous binding. The live camera test switches the focus guide on, off and on again and checks the original two panels after returning to standard precision.

In the first archive, repeating all five intermediate draws instead of evaluating their poses produced identical reports. In the recovery archive all three reports matched the first archive, including all eight hair hashes, 24 hair repeats and 21 skin repeats. The standard-precision control also passed this particular launch. Earlier misses remain in the record.

Compare the same installed build with and without float32Blend. Use the two maps at 1.3 and 7.4 seconds and source, initial, relit and scattering at 1.3 seconds. Across these eight matched crops the largest mean absolute RGB difference was 0.01380/255 and peak was 2/255. No RGB edge differed by more than two levels. On the partial map nine and six alpha values respectively changed by one level, all remaining at least 180. All other alpha values matched. The inspection includes the fine edges of the 1.3 s partial crop. This is a still comparison. Keep the separate sustained timing and motion review open. Local evidence uses fp131-ready, fp131-control and observeReady under .artifacts/r13 and tour-fp131-ready under .artifacts/binding130.

### Extended reverse and shuffled playback

On 2a4d3e05, use the same recovered input, actor, bank, ANGLE D3D11 and crop regions. Run [profile-controls13](../../packages/render3d/test/profile-controls13.mjs) with `temporal: {float32Blend: true}` and the same flag on each camera. Supply partial and solid separately. The optional test operates on live bank beauty captures. The four-sample offline export helper is not involved.

For each input, use six 16-frame windows at 24 Hz starting at 0, 1.3, 7.4, 17.71, 0 and 1.3 s. Hair repeats the first two windows. Skin uses source PBR, then the skin layer, then the same layer with authored lighting for two windows each. Record a SHA-256 digest for every RGBA crop. Compare all 96 reverse returns and 96 returns at index 19i modulo 96. Reset bank history at window boundaries and on each seek. Keep the host's five intermediate pose evaluations and one final draw identical between precision arms.

| Input | Standard precision, exact returns | High precision, exact returns | Standard mismatch times, seconds |
| --- | ---: | ---: | --- |
| Partial hair | 192/192 | 192/192 | None |
| Solid hair | 189/192 | 192/192 | 1.63333 |
| Skin | 187/192 | 192/192 | 1.38333, 1.59167, 1.63333 |

The independent rerun through the checked-in harness matched all 288 forward digests and 270 within-window motion counts from the original precision diagnostic. A negative unit test changes one level at return 232 and must report index 88. The local reports are temporalBase131-first, temporal131-first and seekReady-first. The mismatch counts measure repeatability of these crops, not full-frame identity or artistic approval.

Run the same diagnostic with installed 1.1.0, the same GLB, coverage maps, camera settings, 1080p output and RTX 3060. The older host uses its five intermediate draws because it lacks evaluateOnly. It missed three partial, one solid and six skin returns. Sum the channels changing by more than 32 levels between consecutive samples within each window. Counts changed from 1,178,155 to 998,816 for partial, 1,141,789 to 962,316 for solid and 1,898,488 to 1,614,459 for skin. None of the 270 transitions increased this count against 1.1.0. The two repeated hair windows intentionally contribute twice. This is a motion threshold count, not a measure of perceived smoothness. Against the same patch at standard precision, counts increased slightly from 998,617, 962,123 and 1,613,924 respectively. Keep both baselines. Local 1.1.0 receipts use motion110.

### Whole frame and protected region comparison

On the installed recovery archive, alternate which bank captures first at each matched pose. Toggle only float32Blend. Verify the same model, camera settings, lights, 1080p and four samples. Check every full frame and its protected region separately. All 20 hair and 50 skin/control pairs met mean RGB ≤2 levels and ≤1% above 12. Hair peak was one level. The highest skin mean was 0.013992 levels full and 0.014090 in the protected region. At most six skin pixels exceeded 12 levels in an individual frame, all inside the 880 × 1000 region. The maximum single-channel difference was 54 in the relit 17.71 s frame. This meets the stated limits but differs from pixel identity between settings. Local receipts use compareFinal-first.

Skin region luminance p50/p95/p99 in display levels, with exposure fixed. Only the relit row changes lighting. All 21 repeated crops were exact within their settings.

| State | 1.3 s | 7.4 s | 17.71 s |
| --- | --- | --- | --- |
| Source | 49/179/187 | 49/179/186 | 48/177/185 |
| Skin | 49/136/152 | 49/136/152 | 48/133/149 |
| Gloss | 49/135/150 | 49/135/150 | 48/132/148 |
| Layer roughness | 49/136/147 | 49/136/147 | 48/133/145 |
| Scattering | 49/136/151 | 49/135/152 | 48/132/149 |
| Relit | 66/164/179 | 66/164/178 | 65/161/176 |
| Removed | 49/179/187 | 49/179/186 | 48/177/185 |

### Matched precision cost

[All ten launches](precision131.csv) use the same installed archive, RTX 3060 D3D11, Edge 159 and 1080p partial-map profile. Alternate the first arm across five pairs, start fresh each time, warm 24 frames, loop 24 poses at 24 Hz sample spacing for at least 60 seconds of unrestricted playback, then time 12 captures. Check 178 draws, two passes, 30 programs and five pose queries per measured frame. Medians of per-run p95 values in milliseconds follow. GPU percentiles exclude 35 missing standard and 24 missing precision queries. All 71,209 frame intervals were present.

| Precision | Frames | Frame p95 / p99 | Submit p95 | GPU p95 | Capture p95 | Preparation |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Standard | 35,874 | 8.5 / 8.5 | 4.4 | 9.244 | 16.9 | 2,634.7 |
| High | 35,335 | 8.5 / 8.6 | 4.9 | 8.737 | 18.6 | 2,954.9 |

Both arms met the frame p95/p99 limits in every launch for this profile. Precision raised capture p95 in three pairs. The worst single interval reached 250 ms in round four. CPU samples before launches ranged from 62% to 100%. Keep precision opt-in for repeated captures. No general speedup or uncontended hardware qualification follows. Local raw data uses fpReady131/time{round}-{flag}.json.

### Performance and preview exceptions

The combined scene uses the original standard path. Edge RTX 3060 D3D11, first archive, 1080p, 1024 shadow, two 320 × 180 feeds, 12 samples and the frozen half-resolution atmosphere. Run combined13 with --profile and repeat with --solo. Both failed the original 16.67/25 ms frame limits. No precision change applies to this workload by default.

| Actors | Frames | Draws | Frame p95 / p99 ms | Submit p95 ms | GPU p95 ms | Offline p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 1,802 | 1,228 | 49.9 / 50.1 | 44.7 | 37.230 | 48.4 |
| 1 | 3,948 | 238 | 16.8 / 25.1 | 12.6 | 4.413 | 40.7 |

On the recovery archive run the short [direct preview](../../packages/render3d/test/render-preview13.mjs) with the four original GLBs verified against the previous digests. Forward and reverse actor order, preparation off and on. Berry, Celia and LuNYX passed all 12 cases. Contrast failed pixel restoration in all four after the geometry check passed. The display trial above still fails the cost gate. No change to direct preview. The short runs do not qualify warm timing or both transition orders.

Local records under .artifacts/r13 use fp131/resample-{1,6}-a.json and fpReady131/preview.log. CPU utilization before the two profiles was 85% and 82%. After the test browsers exited it measured 87%, 96%, 90%, 82%, 82% and 87%. This prevents a controlled paired timing decision. It does not explain away the earlier misses. The optical precision checks apply to R13-08 and R13-09 only. Keep R13-02 and R13-04 open.

### Patch regression checks

#### 31 December · R13-04 quiet-window retest

Same installed recovery archive, GLB 1b5025406521, Edge and RTX 3060 D3D11. Measure the combined13 all-on frame, both feeds and no detail changes. The CPU sample before six actors was 20%, then 46% before one actor. Both complete runs missed the 16.67 ms limit. Do not round 16.70 down to a pass.

| Installed actors | Frames in 60.01 s | Frame p95 / p99 ms | Draws | Submit p95 ms | GPU p95 ms | Capture p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 2,772 | 33.4 / 41.6 | 1,228 | 30.7 | 27.312 | 38.3 |
| 1 | 5,921 | 16.7 / 16.8 | 238 | 9.9 | 5.500 | 33.4 |

On the separate 1.3.0 ordered diagnostic only, test a shorter scene traversal. Follow the [Three.js r180 update order](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js#L1536). Update world matrices on the original tree. For each of the three visible cameras retain renderable subtrees and lights and skip bone branches after posing. Restore the root list and update mode on return. This assumes no renderable attachments under bones, unchanged group ordering and immutable transforms during submission. Never use those fixture assumptions in production.

All 15 paired displays, 30 feed outputs and 45 shadow maps matched. The repeat control alone differed by three channels, maximum one level. Before and after the traversal change, 284 draws, 48 programs, 60 seconds each. Control: 5,071 frames, 16.8/16.9 ms p95/p99, submit 13.0 ms p95, GPU 5.544 ms p95, 4,724.9 ms preparation and 24.5 ms capture p95. Trial: 4,431 frames, 16.8/25.0 ms, submit 14.5 ms p95, GPU 7.497 ms p95, 5,587.5 ms preparation and 35.9 ms capture p95. CPU samples were 71% and 97%. Reject before integration. These results cannot establish the cost of traversal alone. The diagnostic is not part of the installed archive. Local receipts use fpReady131/quiet-{6,1}-a, sortTrial-6-quiet131, flatQCheck-6-a and flatQTrial-6-quiet131.

#### 31 December · Depth groups and final display storage

On the isolated 1.3.0 six-actor experiment, repeat depth grouping first and the ordered control second. Local receipts depth131Trial-6-quietB and sortTrial-6-quietB passed verifyCombined. Each ran at least 60 seconds. Keep the earlier misses. One successful pair on an experimental path cannot qualify the installed engine.

| Experiment | Frames | Draws | Frame p95/p99 ms | Submit p95 ms | GPU p95 ms | Preparation ms | Offline p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Grouped | 7,181 | 174 | 8.4 / 8.5 | 6.1 | 5.339 | 3,397.8 | 19.6 |
| Ordered | 7,049 | 284 | 8.5 / 16.7 | 8.3 | 8.497 | 3,144.9 | 18.7 |

For R13-02 use the same installed 2a4d3e05 contrast preview, preparation off, four samples. Compare direct canvas, normalized 16-bit color with [attachment invalidation](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/invalidateFramebuffer) after the last use of each depth and color attachment, then normalized without invalidation. Include both blits in draw time. Frame p95 was 8.4 ms in all three runs. Draw p95 was 1.3, 1.1 and 0.8 ms respectively. GPU p95 was 1.717, 2.474 and 2.312 ms. Only normalized restored the exact pixels in both returns. Against the direct display the two normalized runs had worst mean RGB error 0.022891 levels, peak two levels and unchanged alpha. Retain the simpler normalized variant for the independent launch comparison. This measures the final display, not HDR storage.

In [five alternating pairs](preview-precision131.csv), start a fresh Edge process per arm, check the same GLB digest and seven poses before timing 60 seconds of playback. Run verifyPreview on every receipt and compare geometry across launches. All five normalized launches restored both close-ups and matched all seven pixel hashes across launches. The ordinary canvas failed restoration in all five. Warm draw p95 increased in four pairs, as did GPU p95. Median GPU p95 rose from 1.815 to 2.330 ms. Browser cadence changed during pair three. Do not pool callbacks across launches or infer a frame-rate benefit. Reject live adoption. CSV blank stable_pixels means the ordinary control has no cross-launch reference in this comparison.

#### 31 December · Camera grouping on the patch

Apply the isolated ordered and grouped paths to the installed 2a4d3e05 renderer using browser-only module substitutions. The timings qualify neither the unmodified package nor general scenes. The diagnostic assumes compatible materials, identical feed casters, an unchanged pose within each submission and a single directional shadow. Compare ordered, grouped, ordered in sequence for 15 poses. Group 22 sets of six depth submissions. The 284-draw ordered control and 174-draw grouped experiment matched all 30 feeds and 45 shadow maps. Six display channels differed by one level across the 15 grouped comparisons. Repeating the ordered control also changed six by one. Exact final display repeatability remains open.

| Actors | Frames | Draws | Frame p95/p99 ms | Submit p95 ms | GPU p95 ms | Preparation ms | Offline p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6 | 3,590 | 174 | 16.8 / 16.9 | 14.4 | 16.665 | 6,143.9 | 24.6 |
| 1 | 3,581 | 114 | 16.8 / 16.9 | 7.5 | 16.629 | 3,359.6 | 39.6 |

Both 60-second receipts passed verifyCombined and failed the 16.67 ms p95 target. CPU samples immediately before and after were 94/54% and 66/100% respectively. Local receipts qStageCheck-6-a and qStageTrial-{6,1}-quiet131. Keep the fixture assumptions and diagnostic hooks out of the public renderer.

Immediately afterward, a fresh Edge process on the same desktop recorded 3,568 intervals on a visible blank page without WebGL. Await one requestAnimationFrame, then record successive timestamp differences for at least 60 seconds without drawing. Reject a hidden page. Use the same nearest-rank stats function on column zero. Local receipt idleQ131 had median 16.7 ms, p95 16.8 ms, p99 16.9 ms and maximum 500.3 ms. This exceeds the target before submitting a scene. Do not subtract blank-page time from any frame, discard outliers or use this result to explain the earlier installed six-actor miss. Recheck idle cadence before another qualification run on the same adapter.

After all regression suites exited, repeat the blank-page check from a fresh profile. Local receipt idleQ131B recorded 3,399 intervals, median 17.6 ms, p95 18.2 ms, p99 18.6 ms and maximum 324.6 ms. Neither idle run met the target. A separate render.mjs browser seen during the tests was outside this task and left untouched. No causal attribution to another process.

The 31 December regression run passed typecheck, build, 355 root tests, 565 renderer tests, 27 camera and release checks, tutorial bundle parity and the pre-commit checks. The installed 1.3.1 archive passed M1–M7 and deliberate mismatches. Chromium, Firefox and WebKit passed the workspace matrix. All task-owned test sessions exited. The rejected experiments remain outside this archive. No new visual approval or sustained performance pass.

Third idle check on 31 December, local receipt idleQ131C. Windows reported a 1920 × 1080 display at 120 Hz on the Radeon adapter. The RTX 3060 rendering adapter reported driver 32.0.16.2147 and no attached display mode. Fresh Edge delivered 3,564 intervals in 60 seconds without WebGL. Median 16.7 ms, p95 16.8 ms, p99 16.9 ms, peak 450.4 ms. CPU samples were 62% and 99%. The independent render.mjs job remained active after the test profile exited. Display refresh alone does not establish browser cadence. Resume the matched measurements after competing rendering ends and verify stable browser timing first. This diagnostic does not waive either release requirement.

#### 31 December · Morning retest and integration decision

After the earlier render job exited, a fourth fresh Edge blank page delivered 7,161 callbacks in 60 seconds at 8.5/8.6 ms p95/p99 (idleQ131D). Keep all three prior misses. On installed 2a4d3e05 one detailed actor at 1080p passed one run at 8.6/16.7 ms. CPU load still varied and an unrelated browser test was observed during the first pair. Do not attribute every timing difference to one optimization.

For six actors compare the installed profile to the same package with the isolated substitutions above. Alternate launch order, 24 warm-up callbacks, at least 60 seconds per launch and 12 offline captures. The original profile, GLB, user agent, adapter, frame counts, durations and percentiles were checked against raw samples. The two local module directories had byte-identical Three.js 0.180.0 core and module builds. Use only the candidate's own dependencies for package qualification. Local receipts fpReady131/morning-{1,6}-a, fpReady131/morning-6-{b,c,d,e} and qStageTrial-6-morning{A,B,C,D,E}.

Use two separate browser pages to compare the actual unmodified 1,228-draw package to the 174-draw experiment on frames 0, 1, 14, 27, 28, 42, 50, 56, 70, 84, 98, 112, 126, 140 and 154. Read all RGBA bytes for the 1080p display, both 320 × 180 feeds and all three 1024² directional shadow outputs. All 30 feeds, all 45 shadow outputs and every display alpha matched. Display RGB changed by one level in five channels at frames 1, 14, 50 (two channels) and 98. Two unchanged package pages differed in three channels at frames 1, 14 and 56, peak one. Exact display equality did not pass. Local receipts absolute-a and absolute-direct. This does not establish visual approval.

R13-02 separately tested [RGB10_A2 multisample storage](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/renderbufferStorageMultisample) for an opaque preview only. The format cannot preserve arbitrary eight-bit transparency. In the contrast test, ordinary and ten-bit with preparation off missed 174 and 67 of 192 returns. With preparation on, ten-bit and ordinary missed 49 and 178. The ten-bit pose comparison peaked at one level and alpha matched in this fixture. Reject before timing. The local tenSeek-a receipt uses the earlier diagnostic's norm label for the ten-bit substitution.

[All five alternating pairs](camera-grouping131.csv) met 16.67/25 ms in the experimental arm. None did in the installed six-actor arm. Median per-launch frame p95 decreased from 33.6 to 8.6 ms. GPU p95 decreased from 31.305 to 8.036 ms. The first two preparation times grew by 1,349.3 and 431.3 ms respectively. Keep startup and resource qualification open. These results describe the combined experiment only.

##### Integration boundary

31 December 2026. The lockfile and installation use three 0.180.0 (MIT). The [registry](https://registry.npmjs.org/three/latest) and [upstream release](https://github.com/mrdoob/three.js/releases/tag/r188) identify 0.188.0. The [r188 renderer](https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js#L1706) still submits a transmission pass. [LightShadow](https://threejs.org/docs/pages/LightShadow.html) permits explicit invalidation. Neither establishes that different cameras have equivalent casters or can reuse refraction safely. Review the [migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide) and [advisories](https://github.com/mrdoob/three.js/security/advisories) before a dependency decision. No upgrade, r188 performance claim or new security qualification here.

Retain the existing WebGL2 camera bank. A replacement renderer would require new material, XR and package qualification. A CPU language change would not eliminate the repeated GPU passes. The proposed opt-in path groups compatible opaque parts and directional depth draws, reuses a matching shadow within one submission and samples a resolved opaque color buffer before refraction. Keep the existing path for unsupported materials, differing caster sets, unmanaged callbacks, clipping, changed light matrices, incompatible targets, XR or data passes. Preserve authored transparency, shadow receivers and mixed character controls. Use bounded per-bank resources. Discard on resize, context loss or disposal. No global clock, patched browser methods, assumption of six actors or fixed feed dimensions in production.

The owner approved opt-in integration and packed verification under ADR 0069. Verify different group sizes, independent poses, material replacement, exclusions, fallback, interrupted draws and cleanup, all original toggles, exact protected images, projection and five paired launches on the installed result. Keep previous behavior as the rollback and reject any failing path. Do not retire a consumer workaround on trial evidence.

##### Integrated live path

The first implementation draws fresh main depth and shares a directional map only between matching feeds. On the same RTX 3060, compare each cumulative change using the six-actor 60-second profile with --shared-view-work. These one-run screens include fluctuating CPU load and are insufficient to isolate individual speedups. All times in ms.

| Local receipt and cumulative change | Frames | Frame p95/p99 | Submit p95 | GPU p95 | Preparation | Programs | Draws |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| liveA · grouped depth, opaque parts, resolved color | 5,858 | 16.8 / 24.9 | 16.1 | 7.146 | 4,760.9 | 76 | 209 |
| liveB · one immutable actor evaluation per presentation | 6,301 | 16.7 / 16.9 | 14.4 | 6.872 | 6,084.9 | 76 | 209 |
| liveC · separate material state for feeds | 4,249 | 24.7 / 25.1 | 19.0 | 7.863 | 5,835.7 | 76 | 209 |
| liveD · separate light state and compile visible draws | 5,491 | 16.8 / 16.9 | 15.0 | 7.140 | 7,688.2 | 56 | 209 |
| liveE · pack complementary morph weights into RGBA rows | 6,350 | 16.7 / 16.9 | 13.2 | 6.996 | 4,354.3 | 50 | 209 |
| liveF · retain existing depth for additional display casters | 6,820 | 16.5 / 16.8 | 11.4 | 6.054 | 5,835.0 | 50 | 179 |

For the final change only r180 can add leaf displays to retained directional depth. A changed projection or removed caster requires a full redraw. Compare liveA, liveF and the first staged archive (SHA-256 c04a156ebe3c507a0d9dcd45c474dd5796535a5e5898f07b122753082838cb24) against the original installed package. All 30 feeds and 45 shadow outputs matched per arm. Display differences across 15 views numbered nine, eight and six one-level channels respectively. Local receipts absolute-now1, absolute-nowF and absolute-packed1. On that archive all twelve effect controls changed the intended image. All twelve one-frame return comparisons after seeking, reversing, restoring and reloading two or six actors changed zero pixels. Projection error was below 0.001 px on the inspection path. This does not qualify the subsequent callback guard or independent visual review.

##### First installed screen, 31 December

Archive c04a156e, local screen131. Five alternating pairs per actor count against installed 1.3.0, all effects enabled, same 1080p fixture, 60 seconds per arm. Every candidate met 16.67/25 ms. The original six-actor median p95 was 33.4 ms. Keep this screen separate from the later callback and material guards.

| Actors | Draws | Candidate p95 by launch (ms) | Candidate p99 by launch (ms) |
| --- | ---: | --- | --- |
| 1 | 114 | 8.5, 8.5, 8.5, 8.5, 8.6 | 8.6, 8.6, 8.6, 8.7, 8.7 |
| 6 | 179 | 16.4, 8.5, 8.5, 16.6, 8.6 | 16.8, 8.5, 8.6, 16.9, 16.7 |

Archive 32a8c620 adds fallback for reflective draws and refreshes animated standard material values independently on feeds. Against 2a4d3e05, the 15 sampled presentations had 30 identical feed images and 45 identical shadow comparisons. Seven display channels changed by one level. All protected comparisons and toggles passed. This does not establish bit identity for the whole display.

##### Direct preview with sparse relative morphs, 31 December

In an isolated WebGL2 trial reuse the existing immutable vertex mask on ordinary skinned position morphs. On the contrast body 2,428 of 14,505 vertices need morph texture reads. No reduced geometry, channels or sample count. Combine with four-sample normalized 16-bit display storage from the earlier trial, including both display transfers. The [WebGL extension](https://registry.khronos.org/webgl/extensions/EXT_texture_norm16/) requires local capability and framebuffer checks. Three 0.180.0 [target selection](https://threejs.org/docs/pages/WebGLRenderer.html) alone does not guarantee this format. Do not use normalized display storage for linear HDR.

Local maskedSeek-a. For each of four actors and both preparation settings, all 192 returns matched the 96 forward frames with the combined trial. Peak display error against the original seven poses was two levels, no alpha change. The direct contrast control missed 178 returns. The other three controls restored.

Local maskCost-b1 through b5. Five alternating 60-second pairs on contrast, preparation off. Ordinary draw p95 in ms was 0.9, 0.9, 0.9, 1.0, 0.9 compared with 1.0, 1.1, 0.9, 1.0, 0.9. GPU p95 was 1.805, 1.751, 1.763, 1.762, 1.765 compared with 3.977, 1.591, 1.595, 1.620, 1.606. Both paths had 8.5 ms frame p95 throughout. The combined path restored five times, the control zero. Keep the first GPU miss and two draw regressions. No default change or speed claim.

Bound framebuffer trial bound2 retained exact contrast restoration with no changes to browser methods. The next actor lost the active sample count during preparation. A simple binding across the whole render is unsafe. The installed r180 transmission draw changes targets. Keep this test failure as a negative control.

Proposed scope under ADR 0069. Test an optional, bounded Studio display surface only, preserving the default four-sample canvas and using a single-sample texture solely to present the four-sample result. A separate GPU display transfer costs time and memory. Reuse the vertex mask only on immutable relative position morphs. Exclude XR, banks, HDR, caller-defined draws and incompatible targets. Restore resources on exceptions, resize, loss and disposal. Retain the current fallback. Compare both preparation orders, all four original assets, unchanged image limits, cold, warm and total times before recommending use. Revert by omitting the option. The comparison of Three versions above also applies here. No new dependency, browser patch or rig change.

##### Integrated follow-up, 31 December

R13-04. The first six-actor run of 32a8c620 reached 16.7/16.9 ms. Stop the remaining comparisons for that revision. The managed material check skipped actors without pass preparation. Register shared actor materials independently and reuse each feed variant within one presentation. Then avoid repeated searches for transmissive surfaces and duplicate joint translation calculations.

| Candidate | Six-actor frame p95 across five 60-second trials (ms) | Verdict |
| --- | --- | --- |
| 2cfbde2c · qualifiedC | 16.8, 16.9, 16.8, 16.6, 8.5 | 2/5 passed |
| fd8538b1 · qualifiedD | 16.6, 16.8, 16.8, 8.5, 16.6 | 3/5 passed |
| fd8538b1 · quietD | 16.8, 16.8, 16.9, 25.2, 25.0 | 0/5 passed |

The third batch began after a 12% CPU sample and ended at 100%. Another local application was processing assets. The last one-actor test did not confirm browser shutdown in five seconds. Verified exit separately, removed its isolated profile and extended the bounded shutdown wait. No change to measurement duration. Do not use this incomplete batch to certify performance.

R13-02. The owner approved a Studio trial with a separate four-sample display buffer. Raw sp-1 through sp-5. Contrast restored 5/5 versus 0/5. GPU p95 fell from 1.755–1.775 to 1.606–1.622 ms. Warm draw p95 increased from 0.9–1.0 to 1.1–1.2 ms. Worst startup increased from 1,802 to 2,228 ms. Reject this revision for general use.

Archive 744b47a1 skips bone-only branches during render-list traversal while retaining matrix evaluation. Matched 30 feeds and 45 shadow samples, 179 draws, 11 display channel differences of one level across 15 frames. The first extended Berry replay failed at index 225. Keep both requirements open. Preserve the original limits and keep the earlier verified archive separate from the implementation still under test.

#### Earlier regression batches

The follow-up passed typecheck, 355 root tests, 565 renderer tests including two new capability tests and a replay negative control, 27 camera and release tests, the tutorial bundle parity check and the pre-commit hook. The first archive passed the installed Chromium suite and workspace Chromium, Firefox and WebKit matrix. After the recovery guards changed, rebuilt and repeated the installed M1–M7 suite, deliberate failures, local camera browser test, renderer unit suite and hook. The extended test harness ran against the same second archive and is outside package files. Test-owned browsers and servers exited.

Build, typecheck, 355 root tests, 562 renderer tests and 27 release and camera tests passed. The first bundle check did not run because the local log filename contained a colon. The direct check found stale tutorial JavaScript. After synchronization the direct check and tutorial browser smoke passed. Packed Chromium passed M1–M7 and the deliberate negative controls. The first workspace matrix invocation supplied invalid browser arguments. With individual browser names Chromium, Firefox and WebKit passed replay, input, recovery, ordinary Play, actor loading and Office. The two moving-shadow controls on Chromium peaked at 1.163 px edge error and 0.522 px excess movement. All test-owned browsers and servers exited. Keep performance, exact repeatability, downstream adoption, creative acceptance and hardware qualification separate.
