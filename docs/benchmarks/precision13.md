# R13-02, R13-08 and R13-09 · Precision controls

30 December 2026. These are isolated experiments on candidate 40fafc54, Three.js 0.180.0, Edge, RTX 3060 and ANGLE D3D11. No change to the shipped renderer. Use the [hair controls](coverage13.md), [binding fixtures](../engineering/tasks/MAV-164-binding.md) and [adapter investigation](repeat13.md). Retain the existing offline path and all earlier failures.

## Matched image comparisons

Give two independently loaded views the same scene and panels at 1920 × 1080. In each CSV, baseMs and trialMs include readback and can include first-use compilation. Do not use those times to qualify throughput. Mean is absolute RGB byte error, Above12 the fraction of pixels with any RGB error over 12, Peak the largest byte difference. Require mean ≤2 and fraction ≤0.01 per image and protected crop, in addition to the separate exact replay and motion checks.

* Partial and solid hair use (1210,118), 480 × 576 at 0, 1/24, 1.3, 7.4, 1.3, 7.4, 1.3, 1.3, 0 and 1/24 seconds.
* Skin uses (970,80), 880 × 1000. Rows 0 and every seventh row through 49 are scene controls. Each group uses 1.3, 7.4, 17.71, 7.4, 1.3 and 17.71 seconds. Groups cover source, initial, gloss, roughness, scattering, relighting and removal.

| Trial | Finding | Disposition |
| --- | --- | --- |
| [Double both dimensions](grid13.csv), single sample then linear resolve | Motion outliers fell from 11,251/10,777 to 7,143/6,571. All 62 protected crops missed. Both sets of ten hair frames and 30/42 skin frames missed full-frame limits. | Reject |
| [Double optics only](optical-grid13.csv) | All 20 hair frames passed full size but all 20 crops missed. First skin check changed 57 protected hair channels by up to 35. | Stop at first protected hair failure |
| [RGBA32F optics](float32-13.csv), same four sample positions | Repeats and image limits passed. Motion increased by four outliers per map. Rounding only at lens input still gave 11,253/10,778. | Reject both |
| [Round both ends](floatBoth-13.csv) | Round shader output and lens input to half precision. Keep blend and resolve at full precision. Motion 11,250/10,776. | Diagnostic shader interception only |
| [Three.js material hooks](precision13.csv) | Same hashes and motion counts. All 62 full frames, 62 crops and eight controls passed. | Reject for live use on cost |

The last two variants gave 6/6 exact repeats per map, including fixed and interleaved reduced-size comparisons. Switching the filter changed 592 and 274 channels respectively. Skin repeated 21/21 times with hair protection and removal checks intact. A separate launch reproduced the hair hashes. This evidence applies to the controlled inputs only.

## Mechanism and cost

In the triangle redraw control, RGBA32F changed 0/1,016 comparisons versus 16/1,016 in RGBA8. Rounding only source values still changed 62/1,016 at RGBA16F and 13/1,016 at RGBA8. The tested device exposed [float blending](https://developer.mozilla.org/en-US/docs/Web/API/EXT_float_blend) and sample counts 8, 4, 2 and 1. Capability, filtering and framebuffer support need independent checks on other devices.

Use [Three.js material hooks](https://threejs.org/docs/pages/Material.html) on standard and toon draws after material substitution. Include the variant in the program cache key. Round each pair of color components with packHalf2x16 and unpackHalf2x16 before blending and immediately after reading the lens image. Restore previous hooks and descriptors on exit, including failure. This keeps the scene, geometry, filter and sample locations fixed. A four-sample buffer plus resolved image adds 1920 × 1080 × 5 × 8 bytes (79.1 MiB) per view before driver overhead. No dependency, Rust or WASM change.

## Direct smoke control

Keep the two 96 × 54 live feeds. For the 320 × 180 panel, [linear resolve](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/blitFramebuffer) from 640 × 360 passed 73 image checks with worst mean 0.27449 and fraction 0.87674%. There were zero misses in 146 short redraws versus three initially and six on a control rerun. Long replay matched 9,646 frames and 128 seeks, 4,823 unique frames, in 27.698 seconds with nine programs, three textures and four geometries per take. These results do not transfer to the failed character crops above. Forcing the direct panel through neutral optics failed all 73 images with a worst fraction of 5.967%. Keep the direct path separate.

## Sustained cost on Edge 159

[All 30 measurements](precision13-cost.csv). Run five pairs per input with control first on odd pairs, trial first on even pairs. Arm 0 uses the installed candidate unchanged. Arm 1 uses the material hooks and 32-bit buffer above in memory. Prepare the first panel, render, finish, warm 24 draws, then draw for at least 60 seconds, advancing one pose per browser frame across a repeating 24-pose sequence spaced 1/24 second apart. Start at 0 for hair and 1.3 seconds for skin. Capture 12 beauty outputs separately after each run. All 61,505 frames had GPU timings. Both arms used 178 draws and two passes.

Median of five runs in milliseconds. Frame intervals include host pose preparation and browser scheduling. GPU timings isolate draw cost. Capture p95 is the slowest of 12 reads per run. Load is first scene evaluation after loading the asset. The memory counters exclude render target storage.

| Input | Preparation | Frame p95 | Frame p99 | GPU p95 | Capture p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Partial | 509.1 → 1332.5 | 33.5 → 33.4 | 41.8 → 41.5 | 3.076 → 3.411 | 18.5 → 17.0 |
| Solid | 440.3 → 1383.2 | 33.3 → 33.4 | 33.5 → 41.7 | 3.059 → 3.394 | 16.6 → 17.3 |
| Skin | 455.4 → 1380.2 | 75.0 → 75.2 | 83.4 → 91.7 | 5.410 → 6.509 | 34.2 → 35.9 |

GPU p95 increased in 13/15 pairs. Programs rose from 56 to 70 for hair and 55 to 68 for skin. The trial repeats exactly against itself. Against the original, up to six pixels per skin crop exceeded 12 levels, with peak 54. Keep the current renderer and offline fallback. No production integration or full transition or six-actor qualification follows from this test.

## Complementary sample pairs · 30 December 2026

Follow the [asset-free test](repeat13.md#asset-free-multisample-control) on Edge and RTX 3060 D3D11, holding the primary at four RGBA16F samples. Negative source RGB with reverse subtraction changed 150/1,016 redraws. Storing complementary opacity with swapped blend factors changed 36/1,016. Combining those two changes still changed 44/1,016. Reject all three.

For a separate diagnostic use two complementary half-coverage masks on full-screen triangles before the blended draws. Use the same color attachment and write only alpha in the two extra draws. No depth changes. This tests whether distinct sample values affect repeatability. It does not identify an underlying driver mechanism.

1. Replace sample alpha with 1 ± d, suppressing later alpha writes. A zero-offset control changed 49/1,016 redraws. Seven trials with d of 1, 2, 4, 32, 256, 1 and 2 divided by 1,024 changed 0/7,112. Resolved alpha stayed one on this opaque control. Reject on the actual partial map. Despite exact internal repeats, 148–166 alpha bytes changed per image against the unmodified renderer. Distinct four-value patterns also failed the raw opacity check.
2. Add ± d to existing sample alpha with additive blending, then restore ordinary writes and source-over blending. Zero offset changed 77/1,016. Powers of two from 1 to 128 divided by 1,024 changed 0/8,128. These are same-arm checks. No assumption of identical opacity or color across arms.

[Character comparison](sample-pairs13.csv) uses d = 1/1,024, candidate ce348348 and the same host inputs as above. On the trial canvas only, mark the four-sample half-float target before the first blended draw following a clear. Disable depth, culling and alpha-to-coverage for the two triangles, then restore state. Compare independent viewports with alternating capture order. Timings include scratch interception and first-use shader work. They cannot qualify performance.

- Partial and solid each passed six returns and kept the original 11,251 and 10,777 motion outliers. Skin matched 21/21 repeats.
- All 70 alpha planes matched the ordinary output. Hair RGB changed by at most one byte level. Skin still had peak 54, at most six pixels above 12 in the 880 × 1,000 crop. All full images and crops met the mean and outlier limits.

### Transparency guard

Using the same 800 triangles, one geometry phase per input, clear and redraw once per arm. Read the resolved float output and compare alpha rounded to the nearest 8-bit level. Use ordinary writing with two zero offsets as the control for the two additive draws. Record the number of settings with any changed alpha and the worst number of changed pixels in a setting.

| Background | Source opacity | Two zero offsets repeated | Alternate ±1/1,024 | Peak changed pixels, control / trial |
| --- | --- | ---: | ---: | ---: |
| k/255 for k = 0…255 | 0.23 | 6/256 | 255/256 | 3 / 156 |
| Opaque | k/255 for k = 1…255 | 0/255 | 0/255 | 0 / 0 |

The first source sweep attempted zero opacity. Its empty image failed the nonempty reference guard. The table excludes that input. Transparent backgrounds fail even when the character comparison passes. Sample subsets can receive different contributions before resolve. Opposite initial values do not guarantee cancellation. Reject the general change. These controls cannot guarantee safety for alpha used by post-processing, intermediate layers, refraction or materials with custom blending. No RGBA8 or XR adoption.

### Opaque timing screen

On the same device run one 60-second pair on partial coverage using the procedure above, stock first. Use a cached blend enable flag to avoid querying every draw. The trial still intercepts draw calls and reads graphics state for the first eligible blend. Include that work. Profiler counters track 178 Three.js draws, two passes and 56 programs in each arm. The trial also issued two raw triangles per marker, 1,124 markers including preparation, warmup and capture. These extra submissions are outside the Three.js counters.

| Arm | Seconds / frames | Prepare ms | Frame p95 / p99 ms | Host pose p95 ms | Submit p95 ms | GPU p95 ms | Capture p95 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 60.002 / 1,484 | 533.7 | 50.1 / 58.4 | 42.3 | 7.7 | 3.651 | 29.5 |
| Additive | 60.027 / 1,086 | 638.1 | 75.0 / 100.0 | 61.4 | 12.8 | 5.486 | 48.0 |

No performance acceptance. Other browser work was present at cleanup and the host pose cost moved substantially. This pair cannot isolate the overhead or support a speed claim. No production changes. A viable follow-up must avoid draw interception and synchronous WebGL state queries, establish the precise eligible target and alpha semantics, repeat independent image checks and pass all five matched pairs per profile. Never change the exported alpha plane to obtain repeatability.

### Three.js draw order control

30 December 2026. Keep the installed ce348348 renderer, WebGL2, r180 and the matched views above. Instead of intercepting WebGL draws and querying state, use the [Three.js object callbacks and render order](https://threejs.org/docs/pages/Object3D.html) with [custom blending](https://threejs.org/docs/pages/Material.html). The installed WebGLRenderer draws opaque, transmissive and then transparent lists. A transparent group with early order can precede ordinary transparent objects. It cannot precede transmissive draws or guarantee order against arbitrary user sorting. No upstream changes, renderer replacement or new dependency. This is an isolated comparison.

Insert two uncullable full-screen triangles in a temporary group only around the lighting draw of the four-sample half-float optics buffer. Skip transparent panels and the soft-particle branch. Use depth test and depth writes off, additive ONE/ONE, RGB zero, alpha ±1/1,024. Assert the active target is the expected buffer. Set complementary half coverage in the two pre-draw callbacks and restore the default in each post-draw callback and on exit. Remove the group even on failure. Dispose geometry and both materials with the optics resources. Compare against a second unmodified viewport. No sampling change on the single-sample offline path.

[70 paired images](three-pairs13.csv) passed the protected and full image thresholds. All returned alpha bytes matched. Both maps reproduced the earlier trial hashes, the 12 exact returns and the motion counts above. Skin passed 21 repeats. The eight additional scene controls remain in the file. The trial recorded 36 extra draws per hair map and 84 for skin including the repeated and reduced-size captures. A stale diagnostic cleanup callback failed the initial wrapper. Discard that run. The rerun removed the obsolete callback and closed the resources.

Run the same 24-pose partial profile with the trial first, then the unmodified build. All 3,375 live frames supplied GPU measurements. Record startup and readback outside the 60-second loop. The engine counts both extra draws this time.

| Arm | Seconds / frames | Prepare ms | Frame p95 / p99 ms | Host pose p95 ms | Submit p95 ms | GPU p95 ms | Capture p95 ms | Draws / programs |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 60.019 / 1,706 | 399.7 | 50.0 / 58.3 | 39.8 | 7.1 | 3.417 | 21.0 | 178 / 56 |
| Three.js | 60.010 / 1,669 | 569.5 | 49.9 / 58.2 | 38.4 | 7.1 | 3.910 | 28.6 | 180 / 57 |

Reject this implementation for live use. The single screen does not establish a speed difference. Submission p95 matched but GPU, preparation and readback all measured higher. The existing image samples do not override the transparency guard. Do not extend to general panels or ship the scratch code. Further tests should separate the cost of two full-screen writes from shader preparation, and require a correct result on nonuniform alpha before any general use.

### Sparse coverage controls

Keep the previous half-float draw control and all 1,016 comparisons per row. Apply the two complementary adjustments only when (floor(x) + 3 × floor(y)) mod N is zero. No actual change in the control. These are redraw counts, independent of the separate opacity comparisons.

| N | Control | 1 | 2 | 4 | 8 | 16 | 32 | 64 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Changed images | 78 | 0 | 0 | 0 | 0 | 81 | 68 | 51 |

At N = 8, adding and removing the offset on the same samples still changed 68 images. A single positive adjustment changed 70. Moving the complementary or positive adjustment to blue changed 34 or 70 respectively. Negative offsets of 1/2,048, 1/1,024, 1/512 and 1/256 on half the samples individually gave zero misses at N = 1 and N = 8. The sign matters in this fixture. The test does not show why.

- [Sparse complementary pair](sparse-pairs13.csv) at N = 8 with the same Three.js comparison. All 70 images passed, no alpha byte changed, 12 hair and 21 skin repeats matched. Motion counts stayed at 11,251 and 10,777. The hair hashes differ from the all-pixel trial. Fragment discard still executes a shader across both full triangles.
- [Single negative draw](single13.csv) at N = 8 and 1/2,048 passed the raw redraw check and kept the hair motion counts. One alpha byte changed in **every** partial hair image. Reject. Do not use the favorable repeat numbers alone.

A third control splits each selected row or column into adjacent half-pixel strips, draws both signs in one submission and uses raster coverage at their shared edge. No change to the original triangle test coordinates. With no strips 150 images differed. Selecting every second, fourth or eighth row changed 0, 0 and 54 images respectively. The corresponding columns changed 0, 40 and 37. Use every fourth row for the next comparison. This device-specific observation cannot establish portable sample locations or guarantee coverage on other adapters.

The fourth-row character trial failed the partial hair return at 0 seconds, one channel by one level. Every second row missed the same check. Both stopped before solid and skin. Reject the single-submission variants before timing.

One matched partial-profile screen of the sparse complementary pair, original first, using the 24-pose protocol. All 4,115 live frames had GPU measurements. The extra two draws were counted in the profiler.

| Arm | Seconds / frames | Prepare ms | Frame p95 / p99 ms | Host pose p95 ms | Submit p95 ms | GPU p95 ms | Capture p95 ms | Draws / programs |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 60.019 / 2,089 | 496.7 | 33.4 / 41.6 | 28.5 | 5.0 | 2.945 | 18.8 | 178 / 56 |
| Every eighth pixel | 60.002 / 2,026 | 432.9 | 41.7 / 50.0 | 33.4 | 5.6 | 3.617 | 19.1 | 180 / 57 |

Reject the sparse pair. Across the 256 background alpha levels in the transparency guard, four zero-offset controls and 249 sparse trials had an alpha discrepancy. Worst affected pixel counts were 3 and 20 respectively. Opaque backgrounds matched in this sweep. The timing screen shows no overall benefit and host cost varied. No qualification follows. These results rule out relying on small changes to the existing alpha channel as a portable fix.
