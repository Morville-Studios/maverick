# G051 and P16 · 200 full-detail characters at 1080p

**Passed on the reference PC.** [G051 and P16 results](#local-shape-cache) · [Six launches and 72 frame hashes](g051-shape-018.json). The original requirements remain 16.67 ms p95 and 25 ms p99 for each case. The earlier prototype measurements below record the path to this result.

Previous candidate · [First series](full-detail-early-018.csv) · [Repeat](full-detail-earlyRepeat-018.csv) · [Resumed run](full-detail-earlyResume-018.csv) · [Reference frames](expanded-017.csv) · [Candidate integrity and other tests](../engineering/tasks/MAV-150.md)

## Original 1080p results

Three independent launches per material setting. Each measured 300 frames after 60 warmup frames for each cast. Figures in milliseconds use nearest rank across 900 samples per row. GPU timers covered all 3,600 frames. Submission time includes waiting on the graphics driver and overlaps GPU time.

| Materials | Models | Calls | Median | p95 | p99 | Max | Submission p95 | GPU p95 |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| isolated | mixed | 448 | 105.90 | 123.60 | 134.30 | 187.80 | 123.10 | 121.58 |
| isolated | repeated | 424 | 111.60 | 127.70 | 136.80 | 158.70 | 127.00 | 126.25 |
| shared | mixed | 448 | 127.90 | 178.50 | 197.10 | 410.70 | 176.70 | 166.09 |
| shared | repeated | 424 | 131.20 | 182.30 | 206.40 | 298.90 | 181.40 | 157.20 |

Rowan and Amara used independent idle phases. All 72 frozen image checks across cast sizes 1, 2, 12, 50, 100 and 200 matched 0.17.0. The mixed case submitted 10,794,800 triangles per frame and the repeated case 11,355,200. No reduction in geometry, resolution or visible subjects. Synchronous readback was measured separately. Run order was isolated first, shared second. Do not infer the cost of sharing from these differences alone.

With batchActorSkins enabled the engine submitted 424–448 calls instead of 5,200. The default path remains available. Fewer submissions did not make this a faster choice across the four cases. The [0.17.0 record](expanded-017.md) used shorter trials. It remains a historical comparison, not a controlled speedup estimate. Do not enable batching based solely on the lower call count.

## Reproduction

Use the local archive workflow in [MAV-150](../engineering/tasks/MAV-150.md#local-verification). Run `node tools/qa/full-detail018.mjs` on the reference PC with no other graphics tests running. The original check wrote all six raw reports and report.json in .artifacts/full-detail018 before rejecting any timing or image miss. Use a new MAVERICK_MEASUREMENT_DIR for a subsequent series. Retain original runs.

- AMD Ryzen 7 5700G with Radeon Graphics, ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)
- Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0, 1920 × 1080, DPR 1, normal pacing. Median idle callback interval 8.30 ms. Driver revision and power mode were not captured.
- rowan SHA256 34f2d285638af10a3776d51e6de5f43156d603222d86e63d2bcfef96eff5de66
- amara SHA256 daa5819fe5dc3f5e4af326bf44b06a4957115f311d105729841a0210125a6e92

## Separate gameplay result

P07 retained all 12 detailed characters and 200 crowd rigs with distance-based detail. Across 900 frames p95 was 8.50 ms and p99 was 8.70 ms. That workload passed its budget and cannot satisfy P16.

## Diagnostic only

Run [the geometry diagnostic](../../packages/render3d/test/render-geometry-cost.mjs) with the installed renderer directory and `node packages/render3d/test/browser.mjs --render-suite=geometry-cost`. Freeze each actor at its own idle phase, evaluate positions once, and keep all triangles. Compare one unlit mesh per actor to the original per-part material programs and maps with fixed positions and rest normals. These tests change the workload and cannot pass G051. They vary both the surface shader and submission count, so they cannot isolate the cost of shading alone.

| Frozen scene | Calls | GPU p95 in three launches (ms) |
|---|---:|---|
| Mixed, unlit | 200 | 8.07, 8.36, 8.24 |
| Mixed, original surfaces | 5,200 | 50.93, 53.29, 49.51 |
| Repeated, unlit | 200 | 8.51, 8.62, 8.42 |
| Repeated, original surfaces | 5,200 | 50.04, 71.66, 49.03 |

Each launch had 60 warmup frames followed by 300 measured frames per variant, with 299–300 GPU samples. See shading180.log and surface180–181.log in .artifacts/review18. Even with no animation updates the existing per-part material path exceeded the entire budget. This does not prove a hardware limit for every rendering technique.

The owner approved identifying visible surfaces before shading them. See [ADR-0061](../adr/0061-actor-visibility.md). Keep one Three.js renderer, no new dependencies, original forward rendering as the default, the same independent animation phases and all image hashes. First measure a static, fully shaded scene. Reject any approach that changes cutouts, transparent ordering or the pixel result. Only a successful full replay of all four animated cases can close the requirement.

## Approved Three.js depth pass

**Historical experiment.** The [follow-up](../engineering/tasks/MAV-150.md#g051-follow-up) used the earlier --actor-depth option, which was removed before release. The experiment kept the original thresholds and checks every color triangle separately from the additional depth work. The six raw files and report.json are under .artifacts/depth018. See the [per-run results](full-detail-depth-018.csv).

| Materials | Models | Color triangles | Depth triangles | Total draws | p95 ms | p99 ms | GPU p95 ms |
|---|---|---:|---:|---:|---:|---:|---:|
| Isolated | Mixed | 10,794,800 | 9,610,800 | 492 | 196.1 | 208.1 | 189.33 |
| Isolated | Repeated | 11,355,200 | 9,940,800 | 446 | 200.0 | 217.9 | 193.39 |
| Shared | Mixed | 10,794,800 | 9,610,800 | 492 | 170.8 | 194.7 | 165.32 |
| Shared | Repeated | 11,355,200 | 9,940,800 | 446 | 174.0 | 195.0 | 168.50 |

All 72 reference hashes matched. Each case included three launches and 900 measured frames. GPU timing covered all 3,600 frames. Every measured interval exceeded 16.67 ms. The isolated cases were slower than the earlier series and the shared cases were slightly faster. The tests ran at different times, so the differences alone do not establish a benefit from enabling this option. Leave it disabled for this workload.

The added pass transforms and rasterizes opaque geometry before lighting. It can reject hidden fragments during the color draw, but still has to skin the opaque vertices for both passes. This is particularly costly for many detailed actors covering small areas of the screen.

### Cost before shading

A separate diagnostic timed only the opaque depth submission with a GPU query while the renderer still drew all 200 independently animated Rowan models in color. The diagnostic was retired with the experiment. One diagnostic launch, 60 warmup frames, 300 valid GPU samples. Minimum 24.00 ms, median 26.17 ms, p95 28.02 ms, maximum 33.36 ms. See depthOnly0.log. The first pass alone exceeded 16.67 ms on every sample. Eliminating the remaining shading work could not rescue this implementation on the reference machine. This is a constraint on this implementation, not a proof about other algorithms or devices. A further attempt would need to reduce the cost of transforming vertices and avoid processing the same geometry twice.

## Single-pass results

[Cel material package rerun](#cel-material-package-rerun) follows the first single-pass measurements.

The candidate now draws the geometry once. It shares per-actor transforms between opaque parts, aligns translation reads and eliminates skinning inputs only where the entire geometry has zero weights for those inputs. The earlier depth option was removed before release.

| Materials | Cast | Triangles per frame | p95 ms | p99 ms | GPU p95 ms |
| --- | --- | ---: | ---: | ---: | ---: |
| Isolated | Mixed | 10,794,800 | 138.8 | 155.7 | 129.66 |
| Isolated | Repeated | 11,355,200 | 134.0 | 146.8 | 126.51 |
| Shared | Mixed | 10,794,800 | 165.9 | 180.4 | 154.22 |
| Shared | Repeated | 11,355,200 | 151.8 | 168.0 | 143.24 |

[Three trials per case](full-detail-single-018.csv) on the same Ryzen 7 5700G integrated Radeon at 1920 × 1080. All 72 frame hashes matched. All 3,600 measured intervals exceeded 16.67 ms, with 3,600 valid GPU samples. All four cases improved over the depth experiment. Even the fastest case took eight times the p95 budget. G051 remains open. The separate tiered gameplay run and the Celia demo changes have no bearing on this result.

### Cel material package rerun

After the opt-in cel material correction, we repeated the [six launches](full-detail-final-018.csv) on the installed archive. The profile still uses the original Rowan and Amara fixtures. It does not load Celia. All 72 image hashes and triangle counts matched. GPU timers covered all 3,600 frames. Every interval exceeded 16.67 ms.

| Materials | Cast | p95 ms | p99 ms | GPU p95 ms |
| --- | --- | ---: | ---: | ---: |
| Isolated | Mixed | 169.0 | 194.7 | 156.10 |
| Isolated | Repeated | 193.1 | 206.8 | 175.73 |
| Shared | Mixed | 195.9 | 213.0 | 173.54 |
| Shared | Repeated | 189.3 | 216.3 | 173.24 |

The final measurements were slower than the first single-pass series. Removing the duplicated opaque draws is verified. These runs do not establish a consistent speedup. GPU time alone exceeds the whole frame budget in all four cases. G051 remains open.

### Frozen geometry with matching draw counts

The expanded [diagnostic](../../packages/render3d/test/render-geometry-cost.mjs) groups opaque parts by asset and original part index, leaving the transparent meshes separate. Each row in the [raw results](geometry-cost-018.csv) includes 60 warmup frames followed by 300 measured frames with 298–300 valid GPU samples. All 200 poses are frozen. This experiment compares different programs on the same geometry. It does not qualify for G051.

| Cast | Draws | Position only p95 ms | Normals and UV p95 ms | Original surface programs p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Mixed | 5,200 | 22.19 | 26.40 | 31.13 |
| Mixed | 448 | 9.04 | 12.10 | 12.61 |
| Repeated | 5,200 | 22.02 | 28.76 | 32.83 |
| Repeated | 424 | 9.77 | 13.15 | 12.61 |

The grouped draws retain 10,794,800 mixed or 11,355,200 repeated triangles. Their positions were evaluated once on the CPU. Normals stayed at rest. The merged geometry uses different buffers from the production instanced path, and grouping changes material switches and ordering. Timings are diagnostic only. The ~12.6 ms result shows why caching transformed geometry is worth checking. It excludes all recurring deformation, buffer generation and animation work.

### Reusing the same animation time at another position

Run `node packages/render3d/test/browser.mjs --render-suite=pose-reuse` with MAVERICK_RENDERER_DIST set to the installed package's dist/render3d directory. The [probe](../../packages/render3d/test/render-pose-reuse.mjs) executes batch preparation for 60 warmup and 300 measured steps. It skips GPU draws only during key counting, then draws full-resolution control and replay images. [Raw counts](pose-reuse-018.json) include both casts.

| Cast | Requests after warmup | Prior matching model and time | Exact skin input matches | Different replay pixels | Maximum channel difference |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mixed | 60,000 | 59,400 | 0 | 98 | 42 |
| Repeated | 60,000 | 59,700 | 0 | 93 | 23 |

The exact key covers the asset, Float32 bone matrices, inverse bind transform and morph weights. Retaining all 72,000 unique inputs as uncompressed transformed positions and normals for every mesh occurrence would require about 60–61 GB per cast. This is a naive storage estimate, not measured memory or a minimum.

For a direct image check the probe reused the earlier bone palette and inverse bind transform at the same animation time for 198 mixed or 199 repeated actors. It kept the destination actor's world transform. Finite precision makes that substitution unsafe for the required hashes. Both restored control frames matched byte for byte. No such substitution is enabled in the engine. Reuse of already shared rotation and morph data remains distinct from reuse of final transformed positions.

### Grouped morph weights

A relative morph weight takes one Float32 component of a four-component texel. The original shader issued one fetch per weight. The new shader explicitly loads each covered texel once for parts with up to 16 targets. Longer arrays keep the original loop. Rowan’s ten body weights start at the first component, so their lookup now uses three fetches. The arithmetic for applying a morph, skinning and shading stays unchanged.

Run [the short comparison](../../packages/render3d/test/render-morph-cost.mjs) with `node packages/render3d/test/browser.mjs --render-suite=morph-cost` and set MAVERICK_RENDERER_DIST to each of the two renderer directories in turn. The [four launches](morph-reads-018.csv) used the previously installed package, local build, local build and previously installed package. Each cast ran 60 warmup and 120 measured frames. Each sample below is GPU p95 in milliseconds, excluding CPU pacing.

| Cast | Original first | Grouped second | Grouped third | Original fourth |
| --- | ---: | ---: | ---: | ---: |
| Mixed | 112.08 | 106.43 | 105.60 | 112.18 |
| Repeated | 111.54 | 106.82 | 106.01 | 108.90 |

Both captures per cast matched across all four launches. The new build also matched all 30 visibility checks and 840 two-camera comparisons. These are diagnostics. Only the complete six-launch pacing test can pass G051.

### Grouped weight package rerun

The [six-launch test](full-detail-morph-018.csv) ran on the installed package with grouped morph reads. All 72 hash comparisons and triangle counts matched the original references. All 3,600 frames had GPU samples. Every measured interval exceeded 16.67 ms.

| Materials | Cast | p95 ms | p99 ms | GPU p95 ms |
| --- | --- | ---: | ---: | ---: |
| Isolated | Mixed | 178.5 | 190.8 | 165.08 |
| Isolated | Repeated | 155.6 | 177.6 | 147.40 |
| Shared | Mixed | 156.5 | 171.2 | 144.82 |
| Shared | Repeated | 175.4 | 193.4 | 155.55 |

The short controlled comparison showed lower GPU time, but full-run p95 improved in only three of four cases versus the cel material package. Even the lowest GPU p95 is 8.7 times the entire 16.67 ms frame budget. G051 is open. The reference PC, animation, source geometry, output hashes and timing thresholds are unchanged.

### Three reads per bone

The [four-launch diagnostic](affine-018.csv) used [the same rendering fixture](../../packages/render3d/test/render-morph-cost.mjs) and installed 0.18.0 candidate. Each launch measured 120 frames per cast after 60 warmup frames. Launches 1 and 4 used the installed shader. Launches 2 and 3 tested a temporary variant. It packed each bone's three rotation columns and translation into three RGBA texels in the actor table. Each column stored one translation component in its fourth channel. The shader restored the homogeneous matrix before skinning. This replaced four reads split between shared poses and individual actor data with three per-actor reads, increasing per-actor upload size.

| Cast | Installed first | Trial second | Trial third | Installed fourth |
|---|---:|---:|---:|---:|
| Mixed GPU p95 ms | 112.25 | 143.19 | 160.25 | 117.02 |
| Repeated GPU p95 ms | 122.63 | 163.09 | 144.13 | 123.11 |

Both captured images per cast matched throughout. The trial was slower in both orders, so the candidate retains the shared layout. This diagnostic cannot substitute for the six-launch frame pacing run.

### Browser comparison candidate rerun

The [per-launch results](full-detail-rival-018.csv) cover the 731833-byte archive in [MAV-150](../engineering/tasks/MAV-150.md#additional-browser-parity-work). Six independent launches produced 900 measured frames per case at 1920 × 1080 on the reference PC. All 72 reference hashes and triangle counts matched. All 3,600 measured intervals exceeded 16.67 ms and every frame had a GPU sample.

| Materials | Cast | p95 ms | p99 ms | GPU p95 ms |
|---|---|---:|---:|---:|
| Isolated | Mixed | 148.8 | 169.7 | 137.81 |
| Isolated | Repeated | 146.6 | 169.6 | 139.19 |
| Shared | Mixed | 163.2 | 176.1 | 151.25 |
| Shared | Repeated | 141.3 | 165.2 | 133.36 |

G051 fails all four timing cases. Even the lowest measured GPU p95 takes eight times the entire frame budget. This rerun used the same actor path as the grouped-weight package. Timing differences between these runs cannot be attributed to a shader improvement. Keep the original 16.67 ms p95 and 25 ms p99 thresholds.

### Instance tint and sparse shape changes

The [focused timings](actor-tint-018.csv) used the same [1080p probe](../../packages/render3d/test/render-morph-cost.mjs), with 60 warmup frames, 120 measured frames per cast and two image checks per cast. Set MAVERICK_RENDERER_DIST to the installed package's dist/render3d directory. Run `node packages/render3d/test/browser.mjs --render-suite=morph-cost`. To investigate CPU stalls separately set MAVERICK_CPU_PROFILE to a new output file ending in .cpuprofile. Omit it during timing measurements.

In the original build, a browser CPU profile sampled Three.js texture updates most often. Instrumentation located much of this time inside WebGL state queries. Full palette uploads avoided that wait during submission but increased traffic without consistently reducing GPU time. A query waiting for earlier draws can make a texture update look expensive.

Changing one shader qualifier on the constant per-instance tint reduced the focused GPU p95 to 25.19 ms mixed and 26.40 ms repeated. The three original launches measured 119.72–155.30 ms mixed and 118.67–151.92 ms repeated. Every vertex in a triangle receives the same color. Ordinary interpolation maintained both reference hashes per cast. Reordering indices changed all four images, so the original order is retained.

The integrated shader also skips relative morph additions at vertices with exactly zero deltas in every channel. The mask requires a free attribute and preserves RGB morphs that supply an implicit alpha value. Cached rows reuse the joint linear transform and recompute the position column with the original matrix operation order. The two-camera test compares changing colors, transparent surfaces, attachments and capture passes. The focused measurements are diagnostic only.

### Instance tint package rerun

The [six launches](full-detail-tint-018.csv) tested the 732421-byte [candidate archive](../engineering/tasks/MAV-150.md#g051-vertex-locality). Each of the four 1080p cases contributed 900 measured intervals. All 72 frozen hashes and triangle counts matched. All 3,600 measured intervals had GPU samples. All exceeded 16.67 ms.

| Materials | Cast | Prior p95 ms | New p95 ms | New p99 ms | Submit p95 ms | GPU p95 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 148.8 | 47.1 | 53.7 | 46.8 | 21.56 |
| Isolated | Repeated | 146.6 | 59.0 | 74.2 | 58.3 | 22.16 |
| Shared | Mixed | 163.2 | 36.8 | 43.4 | 36.5 | 21.34 |
| Shared | Repeated | 141.3 | 50.8 | 58.3 | 50.3 | 22.10 |

Frame p95 improved by 60–77% over the [previous candidate](#browser-comparison-candidate-rerun). G051 still misses both thresholds in all four cases. Submission includes browser waits and overlaps GPU work, so the two measurements cannot be added. The CPU profile shows recurring scene traversal, skeleton updates, matrix comparisons and joint translation work. Any future change must preserve per-actor translations, materials, channel weights, capture order and on-demand joint and geometry reads.

### Fixed skin weights and identity binding

[Nine diagnostic launches](actor-binding-018.csv) used the installed instance tint archive and the 1080p morph-cost fixture. Each launch tested 200 mixed actors followed by 200 repeated actors, with 60 warmup and 120 measured frames per cast. Sample columns are GPU time. Each capture at frames 59 and 179 matched its corresponding first-launch image. The changes were confined to temporary shader variants.

- oneWeight replaced the four skinning weights with constants only when every vertex in an opaque part had weights [1,0,0,0]. This covered 12,503 of 33,140 Rowan vertices and 11,004 of 31,982 Amara vertices across the source parts. Mixed GPU p95 was 20.89 ms versus 20.40 and 20.27 ms in the surrounding baseline runs.
- identityBind skipped multiplication by an exact identity bind matrix for positions and normals. It kept the inverse and all other transforms. The initial mixed GPU p95 was 17.80 ms. Two additional trials measured 21.11 and 20.59 ms against adjacent baseline times of 20.67 and 20.56 ms. Repeated GPU p95 reached 23.72 ms in the last trial versus 18.70 ms in its control.
- oneIdentity enabled both conditions and measured 21.33 ms mixed and 20.98 ms repeated.

No variant reliably improved both casts. Keep the installed implementation and the six-launch G051 result above. This evidence rules out relying on these simplifications alone to close the remaining gap.

### Compact crowd

[ADR-0062](../adr/0062-compact-crowd.md) keeps the ordinary Three.js viewport. Compatible batches reuse exact clip samples. Each instance retains its own world translation and transparent draw order. Any rig query resolves the current animation. The pose texture updates only changed layers. For translation-only placement and identity binding, two vectors replace the nine affine attributes. No animation time rounding, detail reduction or visibility changes are used.

The [first six launches](full-detail-compact-018.csv) retained all 72 image hashes and triangle counts. The 200-character rows contain 3,600 measured intervals. A separate FFmpeg process was observed using about ten logical cores during the run. All samples are retained. GPU time alone cannot establish a pass.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 73.1 | 91.5 | 11.7 | 15.11 | 682 |
| Isolated | Repeated | 39.8 | 47.0 | 13.8 | 15.96 | 833 |
| Shared | Mixed | 18.9 | 20.1 | 8.8 | 15.11 | 552 |
| Shared | Repeated | 18.3 | 19.4 | 7.7 | 15.37 | 538 |

The [direct viewport test](../../packages/render3d/test/render-compact.mjs) matched all pixels, joints, pose and geometry samples in 22 comparisons. The [two-camera test](../../packages/render3d/test/render-skins.mjs) passed 840 capture comparisons. For 200 actors at the third sample, texture traffic fell from 1,638,400 to 389,664 bytes and draw calls from 10,400 to 848. Both views together still submitted 22,710,400 triangles.

#### Repeated package measurements

The [second run](full-detail-compactRepeat-018.csv) recorded p95 of 55.0, 46.7, 20.0 and 18.2 ms respectively. The [third run](full-detail-compactIdle-018.csv) started with lower CPU load. In each run all 72 hashes and all triangle counts matched. No run passed P16. Each table row below pools all 900 frames for the third run, without dropping outliers.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 18.0 | 19.0 | 6.5 | 14.96 | 429 |
| Isolated | Repeated | 17.9 | 18.4 | 5.2 | 15.56 | 425 |
| Shared | Mixed | 20.2 | 22.9 | 11.0 | 15.57 | 305 |
| Shared | Repeated | 18.2 | 19.2 | 6.1 | 15.61 | 498 |

#### Alternatives checked after the full run

Short hardware diagnostics used the same two 200-character casts and compared snapshots at frames 59 and 179. These checks cannot replace P16. The following changes stayed outside the package.

| Experiment | Mixed GPU p95 ms | Repeated GPU p95 ms | Images matched |
|---|---:|---:|---|
| Reference before index changes | 15.83 | 13.58 | Yes |
| Instance attributes for parts with one or two rigid joints | 16.03 | 16.70 | Yes |
| Reordered indices for vertex reuse | 12.66 | 12.50 | No |
| Branch around zero joint weights | 16.63 | 17.91 | Yes |
| Reuse common material coordinates and samples | 15.65 | 15.74 | Yes |
| Interleaved vertex attributes | 16.79 | 14.70 | Yes |

The index experiment preserved triangle count and changed pixels. Restricting it to rigid or weighted parts also failed image comparison. Keep the authored order. The other variants did not consistently improve both casts. Logs use the vtx-joint*, vtx-order*, vtx-branch*, vtx-uv* and vtx-stream* prefixes under .artifacts/review18.

### Early GPU submission

The first opaque mesh of a direct compact group of 64 or more actors issues a WebGL flush. The GPU can start while Three prepares subsequent draws. This keeps the original index order, materials, animation phases, geometry counts and antialiasing. It never waits for GPU completion.

[All six launches](full-detail-early-018.csv) passed the 72 reference image and geometry checks. Every p99 met 25 ms. Only the shared mixed case met the 16.67 ms p95 limit.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 16.7 | 17.4 | 8.8 | 15.69 | 63 |
| Isolated | Repeated | 17.0 | 18.2 | 9.1 | 15.95 | 130 |
| Shared | Mixed | 16.5 | 18.6 | 9.8 | 15.14 | 40 |
| Shared | Repeated | 17.1 | 18.8 | 9.1 | 16.06 | 143 |

Compare two installed engine directories with the [full sequence check](../../tools/qa/crowd-pixels018.mjs). Run separately from timing because each frame reads 1920 × 1080 RGBA bytes from WebGL.

```sh
node tools/qa/crowd-pixels018.mjs <reference-package-directory> <candidate-package-directory>
```

All 720 frames matched the compact archive, with combined digest e56908ab9490d103b093c2865cb2bd310ce92de8b236663b1d402d6cff9b53e7. A separate diagnostic kept neighboring triangles in order. It matched 44 sampled images, but the full sequence detected 15 frames with changed pixels. Extending the ordering constraints to a second neighborhood still changed 11 frames. Both variants were rejected.

The [second six-launch series](full-detail-earlyRepeat-018.csv) used the same archive with the integrated GPU identity check enabled. Another application used 28% of the Radeon 3D engine before starting and 17% just after completion. These are snapshots, not a continuous load trace. No timing row was excluded. All 72 hashes and triangle counts matched again.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 25.1 | 28.0 | 15.0 | 20.14 | 750 |
| Isolated | Repeated | 23.6 | 25.7 | 9.1 | 18.97 | 804 |
| Shared | Mixed | 19.2 | 21.4 | 9.5 | 17.52 | 501 |
| Shared | Repeated | 20.1 | 21.5 | 7.9 | 17.53 | 649 |

Restricting index changes to meshes using at most 24 distinct joint indices matched all 720 diagnostic frames. Its isolated p95 was 16.8 and 16.7 ms. Shared p95 was 22.3 and 25.4 ms. The extra processing did not meet the target and remains outside the package. No reordered indices shipped in either candidate.

#### Resumed hardware run

The [third series](full-detail-earlyResume-018.csv) used the same archive and integrated Radeon. All 72 reference images matched and the frame checker verified 3,600 complete measured frames. All four cases missed both timing targets. The editor GPU process showed no measurable 3D load immediately before the test and 40% immediately after it. Four subsequent one-second counter samples ranged from 37.9% to 40.3%. The load during each measured frame is unknown.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 45.1 | 59.6 | 15.7 | 34.60 | 881 |
| Isolated | Repeated | 42.6 | 52.1 | 11.3 | 30.83 | 867 |
| Shared | Mixed | 45.5 | 65.6 | 12.4 | 36.04 | 626 |
| Shared | Repeated | 41.2 | 55.3 | 10.6 | 30.68 | 718 |

#### Quiet reference machine

[Six more launches](full-detail-earlyQuiet-018.csv) used the same 736035-byte archive after the editor activity cleared. The preflight snapshot showed only 3% 3D use. All 72 hashes and source triangle counts matched. All 3,600 measured frame records passed the completeness checks. All four cases met p99 and missed p95. Competing workloads made earlier timings worse, but removing them did not close G051.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 17.1 | 19.9 | 9.2 | 15.71 | 89 |
| Isolated | Repeated | 17.4 | 18.2 | 6.9 | 16.17 | 216 |
| Shared | Mixed | 16.9 | 18.6 | 8.2 | 15.54 | 72 |
| Shared | Repeated | 18.3 | 20.5 | 9.4 | 16.51 | 200 |

### Sorted transparent instances

The 737683-byte archive batches only consecutive transparent instances of the same part in camera depth order. A tie keeps object ID order. The shared geometry is drawn in groups of up to 64. Ordinary rendering handles other objects, incompatible transforms, color overrides and two-pass transparency. Mixed submissions fell from 448 to 104, repeated submissions from 424 to 52. The 10,794,800 mixed and 11,355,200 repeated triangles, original materials and 1080p render settings stayed fixed.

The [first six launches](full-detail-layers-018.csv) matched all 72 reference hashes. A separate comparison with the installed compact archive matched all 720 frames including animation between the reference samples. Idle callback medians were 17.6–17.7 ms. A separate browser probe measured 17.8 ms median before importing Maverick and 17.7 ms after drawing an empty scene. The display reported 120 Hz. No pacing correction was subtracted. All four rows failed p95.

| Materials | Cast | p95 ms | p99 ms | Submit p95 ms | GPU p95 ms | Over 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 18.2 | 18.5 | 5.5 | 15.30 | 900 |
| Isolated | Repeated | 18.1 | 18.6 | 4.5 | 15.77 | 896 |
| Shared | Mixed | 18.2 | 18.7 | 5.3 | 15.24 | 895 |
| Shared | Repeated | 18.2 | 18.6 | 5.1 | 15.90 | 894 |

The [empty-page control](../../packages/render3d/test/render-idle.mjs) samples 120 successive animation intervals before importing Maverick and again after drawing an empty scene once. Run `node packages/render3d/test/browser.mjs --render-suite=idle` with the same installed renderer directory. It reports timing only and cannot replace P16.

### Local shape cache

**Local pass.** The [final archive measurements](g051-shape-018.json) use @morvillestudios/maverick 0.18.0 (741,656 bytes), Edge 159, Ryzen 7 5700G, integrated AMD Radeon 0x1638, Three.js WebGL2, 1920 × 1080. Three independent launches per material mode, both casts per launch, 60 warmup and 300 measured frames per cast. Apply nearest rank to all 900 intervals per row. No callback correction, filtering, LOD, frame substitution or geometry reduction.

| Materials | Cast | Draws | p95 ms | p99 ms | GPU p95 ms | Above 16.67 ms |
|---|---|---:|---:|---:|---:|---:|
| Isolated | Mixed | 106 | 15.3 | 17.2 | 14.10 | 12 |
| Isolated | Repeated | 53 | 16.0 | 17.0 | 14.69 | 21 |
| Shared | Mixed | 106 | 15.7 | 18.5 | 14.30 | 18 |
| Shared | Repeated | 53 | 16.0 | 16.7 | 14.63 | 13 |

All 3,600 measured frames retained 10,794,800 mixed or 11,355,200 repeated triangles. All 72 checks matched [the original images](expanded-017.csv). 64 intervals exceeded 16.67 ms. These results establish the specified percentiles on this PC. They do not guarantee every frame takes under 16.67 ms or establish matched competitor performance.

The [approved cache](../adr/0064-local-pose-cache.md) adds one point draw per batch with new local poses. These calls are included in both submission counts and GPU times. The [earlier sparse trial](g051-sparse-018.json) passed three cases but missed isolated mixed with 34.2 ms p95 and 49.4 ms p99. A denser layout for broadly moving parts removes the extra per-vertex lookup. Limit caching to the three largest sets of moving vertices per batch. Reservation estimates include packed source data, output, metadata, lookup and job attributes. The fixture reserves 43,951,304 bytes mixed or 21,805,744 repeated, below 50,331,648 bytes per renderer. These are resource payloads, excluding driver overhead.

To reproduce, build the renderer and use `node tools/qa/frozen-crowd018.mjs --shape-candidate` with the retained local 0.18 archive, frozen test inputs and offline npm cache. It packs the six compiled crowd modules with the unchanged 0.18 package, installs that tarball independently and runs the original launcher. The original `--measure` mode still measures the frozen baseline. The recorded candidate used the same isolated procedure in `.artifacts/frozen-p16-QXFSfd`. Use `node tools/qa/crowd-pixels018.mjs REFERENCE CANDIDATE` with the installed package directories for the separate 720-frame check. The expected SHA-256 of the frame hash list is `e56908ab9490d103b093c2865cb2bd310ce92de8b236663b1d402d6cff9b53e7`.
