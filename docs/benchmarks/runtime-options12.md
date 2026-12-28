# Runtime decisions for 1.2.0

These are isolated engineering checks. They do not certify a game on another device. The [ledger](../engineering/tasks/MAV-159.md) tracks acceptance separately.

## CPU storage and scheduling

Run `node --test tools/qa/layout12.test.mjs`. The experiment uses 128 records and 20 releases and reuses per domain. All 12 representations produced equivalent serialized values after writes through the public view. Released views reject reads and writes after recycling or disposal. The object control creates 148 backing records per domain. Both grouped and interleaved buffers use one allocation of 9,216 bytes for transforms, 8,192 for contacts, 10,240 for pose components and 7,168 for particles. All variants still create 148 public views and ticket objects. V8 reported 32 process-wide garbage collections taking 28.37 ms across the test. That total cannot be assigned to a particular layout.

Keep public objects and existing typed payloads. PoseSample3D already exposes typed translations, rotations and matrices. ParticleEmitter3D already stores typed ages and random values. AnimatedContact3D exposes vectors to callers. The synthetic exercise establishes ownership and payload counts only. It cannot justify converting those types or adding accessors to active objects. [Language trial](pose-trial12.md) and [worker evidence](../WORKER-COVERAGE-12.md).

## Rendering

### Original game controls

The [packed 1.1.0 control](baseline-120.json) measured 18.2 ms p95 delivery in the starter and 35.7 ms in a six-walker character view. Six-walker CPU work reached 28.3 ms p95 and GPU samples reached 18.51 ms. The two spans can overlap. Neither their sum nor the frame interval alone identifies the bottleneck.

The [populated Town control](diagnostics12.json) used the unmodified website from 46ba55dd362c196809798fd1ebad3d955c17c808. Run tools/qa/town-baseline12.mjs with the archived docs/tutorial directory and an unused JSON output path. The first readiness check erroneously waited for a custom outfit. The corrected check waits for Celia, three walkers and actual draws. At 1118 × 490 the page reported 1,053 draws. After 120 warmup frames, 398 intervals in 60.12 s measured 139.9/226.4/261.4 ms at p50/p95/p99. The JS heap changed from 184,809,929 to 187,804,326 bytes. This desktop automation run did not establish hardware acceleration, GPU residency, synchronization or shader stall times in Town. Leave attribution unknown. This later capture of the original website cannot establish an optimization gain or headset behavior.

### First interaction

Retain the existing launch schedule. The [installed six-character comparison](launch12.json) used five alternating pairs for each asset request order on Edge, hardware WebGL2, Balanced and Medium. Each fresh launch included both GLBs, first presentation, user input, outfit change and panel preparation, followed by 120 warmup frames and at least 60 seconds of gameplay. Overlap started each decode as soon as its own bytes arrived and let the lead prepare independently. Both files had to be loaded before interaction. All seven image digests matched across all 20 launches.

| Request order | Current cold p95 | Overlap cold p95 | Current worst warm p95 | Overlap worst warm p95 |
| --- | ---: | ---: | ---: | ---: |
| Crowd first | 6867.4 ms | 7942.1 ms | 32.6 ms | 48.6 ms |
| RTS first | 7585.2 ms | 6496.3 ms | 34.8 ms | 34.3 ms |

With five launches per arm the nearest-rank cold p95 is the slowest observation. Overlap failed the predeclared 5% improvement and warm non-regression rule for the first order. These results compare application schedules on the same 1.2.0 archive. They do not establish a release speedup. See the [later installed comparison](#packed-character-preparation) for the final FIX12-02 result.

The initial diagnostic grouped camera-bank teardown with normal gameplay and failed its no-link check. The first frame after disposing the bank linked 14 programs in every measured launch. All subsequent frames reused them. Include that transition when budgeting the return to play. Run `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY` with the tarball alongside node_modules. Preserve the original directory for each attempt.

On the installed candidate, celia-warm11 with --trace-gl measured 4,488 ms preparing the original when first and 5,572 ms preparing the crowd model when first. Twenty program log queries without a prior link check accounted for 2,626 and 3,358 ms respectively. Fourteen queries with a prior check accounted for 978 and 1,227 ms. These durations are inside the preparation times. The calls may synchronize pending driver work. The trace alone does not identify every material or justify dropping validation. See [both load orders](diagnostics12.json).

In the separate shader-type trace, eight of the 20 queries were for depth and twelve were for standard materials. On the crowd-first launch these groups accounted for 547 ms and 1,712 ms respectively. On the original-first launch they accounted for 501 and 1,510 ms. Shadow preparation alone would address only part of the measured wait.

### Isolated early preparation

The [trial](../../packages/render3d/test/depth-prepare12.mjs) prepares linear offscreen and depth variants before drawing. It uses a temporary 1 × 1 color target during compilation only. The viewport size and all gameplay draws stay unchanged. A first diagnostic used display color space and linked 48 programs. Matching the offscreen target removed the late links. Excluding unused transparent and transmissive variants returned the retained count to 37. The resulting trial linked 39 programs and released two temporary variants. Shader diagnostics remained enabled.

Run `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY --early-depth`. The [first 20 launches](early-depth12.json) used the installed 325ed33d archive with the experimental preparation attached by the fixture. The existing path was the control. The seven output hashes agreed. Earlier preparation improved time to interaction in ten of ten pairs. No change to the shipped default follows from this fixture.

| Request order | Cold p95, current → trial | Worst warm p95 | Pooled warm p95 |
| --- | ---: | ---: | ---: |
| Crowd first | 6934.6 → 5285.4 ms | 30.8 → 30.1 ms | 26.2 → 26.6 ms |
| RTS first | 7256.8 → 5310.9 ms | 33.3 → 27.9 ms | 27.1 → 25.0 ms |

Worst-run p95 was the original warm criterion. Computing p95 over every warm frame also revealed a 0.4 ms forward-order increase. The repeat used `--forward-only` for five new pairs with both warm measures. Cold p95 fell from 6034.7 to 4397.9 ms. Worst warm p95 rose from 21.7 to 27.0 ms and pooled p95 rose from 21.1 to 22.0 ms. **Reject the trial.** The first experiment and repeat remain in the same evidence file. This comparison cannot establish whether pressure, driver behavior or the temporary programs caused the warm regression. Keep the current renderer and diagnostics. The experimental code is confined to tests.

### Narrowed character shadows

**Keep the current renderer.** Neither candidate passed both load orders. The [40 launch records](shadow-preparation12.json) include 181,738 warm frame intervals on installed archive 5ea20faf. Each comparison used its own serial control, five alternating pairs per order, six animated characters, Balanced at 80% scale and at least 60 seconds per arm. Read each timing as control → trial in milliseconds. Cold p95 includes download, decode, preparation and interaction. The warm columns measure the worst per-launch p95 and the p95 across all frames in that arm and order.

| Preparation | First request | Cold p95 | Worst warm p95 | Pooled warm p95 | Decision |
| --- | --- | ---: | ---: | ---: | --- |
| Character shadows | Crowd | 5453.2 → 4457.0 | 20.1 → 21.2 | 16.1 → 17.0 | Reject |
| Character shadows | RTS | 4410.7 → 4076.4 | 17.9 → 17.1 | 15.7 → 14.8 | Pass |
| Linear color and character shadows | Crowd | 5908.9 → 4122.8 | 30.9 → 41.7 | 22.0 → 23.9 | Reject |
| Linear color and character shadows | RTS | 6309.0 → 4061.9 | 36.4 → 42.6 | 22.9 → 23.7 | Reject |

The [test fixture](../../packages/render3d/test/depth-prepare12.mjs) restricts depth preparation to visible skinned casters and deduplicates variants for these assets. Eight character depth programs were prepared. The combined path prepared 36 of 37 programs before the first hidden draw. Both paths linked and retained exactly 37 programs, preserved 355 hidden draws on first use and matched seven image hashes on every launch. The interaction, swap, return, repeated views and steady gameplay linked no new programs. The first gameplay draw after the camera bank released its materials still linked 14 programs in all 40 launches. Total time through the camera panels excludes this subsequent transition. Sharing actor materials changed six image hashes in a separate smoke comparison, so that option was excluded.

The two experiments improved cold p95 by more than 5% in both orders. Neither met the complete warm gate. After the browser runs ended, CPU utilization sampled at 100%, 65%, 90% and 65%. These observations cannot attribute a particular slow frame to another process.

#### Quiet-window follow-up

The owner provided a separate window for one follow-up. The combined approach had delivered the largest cold gains. Stop concurrent build and install checks before launching. CPU load sampled at 12%, 34% and 40% before the first pair. The `matched-depth-quiet` series in the same evidence file uses the identical plan, archive and fixture hashes as `matched-depth-d`. All 20 fresh launches matched the original seven hashes and 37 programs, with 78,553 additional warm frame intervals. All 60 launches linked 14 programs on the first return from the camera bank.

| First request | Cold p95 | Worst warm p95 | Pooled warm p95 | Decision |
| --- | ---: | ---: | ---: | --- |
| Crowd | 6616.0 → 4378.0 | 31.5 → 28.4 | 25.0 → 25.0 | Pass |
| RTS | 7802.6 → 4719.6 | 27.8 → 33.5 | 24.7 → 25.0 | Reject |

**This trial failed FIX12-02.** The second order missed both warm limits. The timing data cannot separate browser scheduling, driver and system load effects. Keep the default path. Do not combine the best order from different experiments or rerun the unchanged candidate until it passes.

To reproduce, run `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY --shadow-only` and then use a fresh output directory with `--matched-depth`. The directory must contain the original archive and its installed node_modules. Keep raw logs with each run. Upload calls overlap other phases. Do not add their durations to total time. Presentation measures submission through the renderer, without a physical display timestamp.

### Returning to gameplay after a camera sequence

The 14 links came from standard physical material programs. Comparing program keys before opening the bank, before and after disposal, and after resuming showed all 14 missing **before** disposal. Switching to the next outfit for the camera panels retired the gameplay materials. Returning to either outfit needed the same 14 links.

The [separate transition trial](camera-return12.json) called `await queue.variants([{id:'camera outfit',frame:next}])` before creating the camera bank. This uses the existing CharacterPreparation3D queue after interaction. No shadow trial was enabled. The interval includes this preparation, the four camera views and capture checks, disposal, the first gameplay submission and the following frame callback. Startup finishes before this change and is recorded separately.

| First request | Transition p95, ms | Worst warm p95, ms | Pooled warm p95, ms |
| --- | ---: | ---: | ---: |
| Crowd | 2798.6 → 2297.3 | 30.7 → 31.3 | 23.3 → 23.9 |
| RTS | 5390.5 → 2632.6 | 26.6 → 29.8 | 21.4 → 21.8 |

All ten candidate runs cut return links from 14 to zero. Seven hashes matched across all 20 launches. The extra step cost 355 hidden draws and raised the peak from 39 to 53 programs. Both paths returned to 37 in gameplay. The 81,758 warm intervals showed a regression in both orders. **Do not enable this extra step by default.** This result cannot qualify FIX12-02 startup.

Use `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY --handoff` for this comparison. The runner writes its evidence before returning a nonzero exit code on a failed order. A forward-only diagnostic never qualifies both orders.

### Isolated opaque accessory trial

**Keep the existing renderer.** An isolated browser experiment used the installed 5ea20faf archive and applied the proposed batching changes in memory to the trial arm only. None of these changes are installed by npm. The [40 launch records](accessory-trial12.json) include individual raw log digests. Each comparison used five fresh alternating pairs per load order, at least 60 seconds of gameplay per launch, six Celia actors and the original Balanced 80% fixture. The 102,131 intervals for batching alone and 84,247 intervals for the combination are separate samples.

The first probe grouped nine accessories and cut first-use draws from 355 to 265. It linked 42 programs instead of 37 and linked eight more when returning to the first outfit. Reject this variant before timing. The narrower test retained the original face, hair, transparent surfaces, textured shoes, tint overrides, camera panels and shadow casters. It grouped the untextured waistband, belt loops, saddle stitch, eyelets, buckle, neckwear, soles and fastenings with the existing skinned batch. The trial used one four-weight shader layout, omitted hidden originals during compilation and retained the retiring batch through the replacement draw. These selection rules were specific to the two pinned exports.

All 40 timed launches matched the seven [reference hashes](shadow-preparation12.json). The narrower batch cut first-use draws from 355 to 275 and linked 37 initial programs. No new programs linked on interaction, optional outfit preparation, swap, repeat or return to the original outfit. The first gameplay submission after the camera bank linked 16 programs instead of 14. The combination added the early linear and shadow preparation plus the outfit handoff, bringing those return links to zero.

| Trial | First request | Cold p95, ms | Worst warm p95, ms | Pooled warm p95, ms | Decision |
| --- | --- | ---: | ---: | ---: | --- |
| Batch | Crowd | 5472.4 → 5105.8 | 31.7 → 16.9 | 21.1 → 15.6 | Pass |
| Batch | RTS | 5416.6 → 6090.3 | 22.6 → 21.7 | 19.2 → 17.0 | Reject |
| Combination | Crowd | 5794.0 → 3500.9 | 31.6 → 46.5 | 24.2 → 23.5 | Reject |
| Combination | RTS | 6078.9 → 4115.1 | 31.8 → 29.7 | 25.0 → 21.8 | Pass |

The combination also reduced the p95 panel-through-return interval from 2563.4 to 2068.4 ms and from 2480.4 to 2288.1 ms. In the slowest Crowd-first trial, p95 over successive ten-second windows was 50.6, 52.7, 50.7, 52.2, 45.3 and 17.8 ms. The sustained slowdown remains in the result. Pooled gains cannot override a failed worst-run gate. No single variant passed both orders.

### Outgoing material lifetime

**Rejected for FIX12-02.** Run `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY --lifetime`. [20 alternating launches and log digests](lifetime12.json) compare the same installed 5ea20faf build. The trial combines matched early linear and depth preparation with one retained skinned material per distinct program set. The retention interval starts after returning to gameplay clothes and ends with the first resumed draw after camera panels. Error cleanup runs before view disposal. The startup change precedes the lifetime change, so the startup gain cannot be attributed to retention.

| First request | Cold p95 ms | Panel through return p95 ms | Worst warm p95 ms | Pooled warm p95 ms | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Crowd | 6265.1 → 4464.1 | 2716.7 → 2366.8 | 28.9 → 24.7 | 23.9 → 23.1 | Pass |
| RTS | 6345.5 → 5580.9 | 2555.0 → 2201.4 | 25.6 → 25.8 | 22.6 → 21.5 | Fail |

All seven hashes matched the original reference. Both arms linked 37 programs initially and made 355 hidden first-use draws. Holding 14 materials removed all 14 resume links without another hidden outfit draw. Peak programs increased from 39 to 53 and returned to 37 after resuming. Program counts do not quantify driver memory. Five pairs per order contributed 77,690 gameplay intervals over at least 60 seconds per launch. The RTS-first worst run exceeded the unchanged limit by 0.2 ms. Keep runtime disposal unchanged. Further startup scheduling alone cannot reduce the ongoing gameplay workload.

### Retention with opaque batching

**Rejected for FIX12-02.** [20 additional paired launches](retained-parts12.json) used the preceding isolated batch and lifetime probes together. Instead of a named accessory list, filter out textured, transparent, alpha-tested, morphing, tinted and portrait parts. Capture programs while the batch is still present, charge retention time to the transition and release after resuming. Keep the same cold, transition, warm and hash gates. The temporary test harness changed no installed files.

| First request | Cold p95 ms | Panel through return p95 ms | Worst warm p95 ms | Pooled warm p95 ms | Result |
| --- | ---: | ---: | ---: | ---: | --- |
| Crowd | 6183.7 → 3946.5 | 2399.7 → 2553.4 | 33.0 → 51.7 | 26.5 → 27.1 | Fail |
| RTS | 6303.6 → 4021.0 | 2855.5 → 2544.1 | 31.3 → 28.1 | 27.0 → 24.9 | Pass |

Five pairs per order yielded 70,524 warm intervals. Every trial reduced first draws from 355 to 275, matched seven hashes and resumed without relinking. The Crowd-first failure covers three independent limits. Do not combine this RTS result with the preceding Crowd result. Keep both experimental paths out of the package.

### Warm gameplay diagnosis

Two separate diagnostic launches used the unchanged 5ea20faf install, Crowd first, six Balanced actors at 80%. They establish where to investigate next. They do not qualify a speedup.

1. FrameProfiler3D recorded 4,764 submissions in 60,001.5 ms after camera return. Every frame submitted 355 draws and 666,500 triangles. Frame interval median/p95/p99 was 11.9/18.9/24.2 ms. Submission took 11.5/18.4/23.4 ms. The 4,763 valid GPU samples took 5.060/18.154/23.926 ms. One query was unresolved. For the 235 intervals measuring at least 18.9 ms before rounding, all 235 submissions and 34 corresponding GPU samples exceeded 16.67 ms. Submission includes driver waits. The clocks overlap.
2. Set MAVERICK_CPU_PROFILE to a fresh JSON path and use the package browser runner with `--render-suite=readiness12 --trial12`. In the final 55 s of the Edge profile, weight each sample by its time delta and classify its stack once. Of 35,104 samples, the stacks under Three.js getProgram accounted for 14.99% of measured time through renderTransmissionPass and 14.68% through renderScene. These are program lookups. No new links occurred during steady playback. Investigate repeated selection across the two passes before changing any geometry or shadow work.

### Separate transmission material state

**Both variants rejected for FIX12-02.** [40 launches](dual12.json) against the installed 5ea20faf package. Use `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY --dual` and a separate directory for `--uniforms`. Each includes early depth preparation and outgoing material retention. The fixed fixture reuses separate material instances in the transmission pass. It keeps original meshes, sort order, lighting, transparency and refraction. The test copies are disposed when their originals retire. This diagnostic assumes the fixture's fixed textures and shaders. It cannot safely handle arbitrary mutable materials.

The dual profile reduced getProgram's share of the final 55 seconds from 14.99% to 0.33% in transmission and 14.68% to 0.48% in the main scene. After the first cel panel still showed 11 long program log queries, the second variant also initialized program uniforms after successful link checks and before explicit texture upload. All shader diagnostics remained enabled.

| Trial | First request | Cold p95 ms | Panel through return p95 ms | Worst warm p95 ms | Pooled warm p95 ms | Result |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| Dual | Crowd | 7310.8 → 4415.8 | 2809.2 → 2494.1 | 27.1 → 21.3 | 22.4 → 15.9 | Pass |
| Dual | RTS | 5534.4 → 4175.7 | 2137.0 → 2597.1 | 24.9 → 17.1 | 20.9 → 14.9 | Fail |
| Uniforms | Crowd | 6351.1 → 2292.3 | 2966.9 → 2993.0 | 28.9 → 25.3 | 26.0 → 19.6 | Fail |
| Uniforms | RTS | 7196.9 → 2305.6 | 2575.3 → 2660.2 | 30.7 → 26.9 | 24.9 → 20.5 | Fail |

The trials recorded 103,297 and 85,165 warm intervals respectively. All seven images matched. Initial programs and hidden draws stayed at 37 and 355. Peak programs increased from 39 to 53 before returning to 37 with zero resume links. The uniform trial reduced time inside panel preparation but left 1,025–1,615 ms between measured submissions, including synchronous captures, hashing and the return tick. The serial comparison left 114–521 ms. Preserve the full interval. A faster submission alone does not prove earlier presentation.

### Grouped preparation of known camera looks

**Isolated trial passed both orders.** Run `node tools/qa/launch12.mjs INSTALLED_DIRECTORY NEW_OUTPUT_DIRECTORY --looks`. The [looks-d series](dual12.json) uses the uniform trial settings plus a single synchronous compile queue for the supplied realistic, cel and anime variants at the beginning of the first panel. Presentation still draws only the requested view, with the same four captures in the original order. The full transition includes preparation, readback, hashing and the first resumed game frame.

| First request | Cold p95 ms | Panel through return p95 ms | Worst warm p95 ms | Pooled warm p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Crowd | 6585.9 → 2922.5 | 3325.9 → 2462.0 | 29.8 → 27.2 | 26.7 → 20.8 |
| RTS | 7028.6 → 4794.6 | 3227.8 → 2401.1 | 40.0 → 24.6 | 29.6 → 20.3 |

Five alternating pairs in each order covered 78,142 warm intervals. All seven hashes matched, initial programs stayed at 37 and all 16 panel links moved into first panel preparation. The temporary peak rose from 39 to 53. Resume returned to 37 with no links. These are relative improvements on the tested device and workload. This trial used test-only changes around the unmodified installed 5ea20faf archive. FIX12-02 requires separate verification of a distributable implementation.

### Packed character preparation

**Both orders passed on installed packages.** Compare the unchanged 5ea20faf build with [794c1d0e](distribution12.md) using `node tools/qa/launch12.mjs BASE_DIRECTORY NEW_OUTPUT_DIRECTORY --candidate=CANDIDATE_DIRECTORY`. Each directory holds the archive and its isolated installation. The [20 launch records](packed-character12.json) include archive and raw log digests. The candidate uses the [public opt-ins](../HANDOFF-120.md#preparing-character-scenes). All experimental overrides were off.

| First request | Cold p95 ms | Panel through return p95 ms | Worst warm p95 ms | Pooled warm p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Crowd | 6596.5 → 2278.1 | 2484.0 → 2248.6 | 29.0 → 22.5 | 24.7 → 18.4 |
| RTS | 7057.7 → 2061.2 | 2921.4 → 2219.5 | 32.6 → 23.4 | 25.5 → 18.3 |

Each order used five alternating pairs on Edge WebGL2, six Balanced characters at 80% of 400 × 400. The two orders produced 86,049 intervals over at least 60 seconds per launch. Cold times include fetching, decoding and preparation through the submitted interactive frame and next animation callback. They do not establish display scanout. Both arms linked 37 initial programs and made 355 hidden draws. Links before the first draw increased from 16 to 36. The remaining initial link occurred during preparation. All seven images matched. Camera return links fell from 14 to zero. Peak programs increased from 39 to 53, returning to 37 after resuming. Some individual transitions slowed. The p95 comparison passed. These results do not certify 60 fps, other resolutions or headset performance.

The wider installed matrix covered 1, 6 and 9 characters × three graphics profiles × three scales × preparation on/off × two request orders. All 108 cases matched the corresponding seven 1.1.0 reference hashes, 756 comparisons total. No candidate camera return linked a program. None of the 54 prepared views relinked on interaction or swap. Use `--render-suite=readiness12 --integrated` with and without `--reverse`, then supply both logs and the original 1.1.0 control log to `tools/qa/readiness-summary12.mjs`. The 1.1.0 control has 54 cases. Only its images are reused across orders. The resulting image checks are separate from the paired timing test.

| Local log | SHA-256 |
| --- | --- |
| packed-control-forward.log | 94f6c55982a22ad3251b83bfe5388a259a4f5da991d9f469333900349394b302 |
| packed-f-forward.log | d8a43fada180faf83d7898893ed254a2236b68edaf51ce9746ad943f2139d364 |
| packed-f-reverse.log | 69616238ecce43df3696e7d723f29c3524404b03f4912d90771d50ab038ac7aa |

The installed `character-passes12` test rejected unsupported look hints, respected cancellation, kept the displayed panel unchanged, recovered after forced WebGL context loss and produced four matching captures. Material lifetime tests cover tint updates, disposal, studio fringe, animated sources, missing metadata, cube target and XR exclusions.

### Draw and compute controls

The one-panel `session11 --pair` check uses two independent poses and a two-sample shutter. The local WebGL2 build submitted the pair once. Total calls dropped from 50 to 26 without shadows and 100 to 76 with shadows. Beauty, alpha, depth, normals, IDs, shadows, motion and exposure all matched byte for byte. A private color change affected the image and restoring the original recovered it exactly. This checks an existing opt-in path. Do not infer frame time from call count. Leave batching off for unsupported actors. Passes requiring original mesh identities keep the originals.

Use the existing material and lighting options only for eligible static work. The [five-round comparison](variants12.md) includes the cold regression. An extra retained shader can be a bad trade for a single short view.

The `scenery12` fixture measured 101 → 2 visible draw calls and 1,202 triangles in both cases. The same geometry, ground and lighting produced identical color, packed depth and shadowed color. The shadowed control differed from unshadowed color. All 100 source IDs and hit distances survived instancing. Instance matrices used 6,400 bytes. The six test readbacks are outside gameplay. The renderer resets counters for shadow passes, so those call counts describe visible work only.

| Option | Evidence and decision |
| --- | --- |
| Particle compute | Existing compute19 ran 65,536 elements for 120 steps with 1,835,008 bytes and maximum motion error below 0.000000032. The WebGPU graph submits one command buffer and reads three arrays. Keep CPU fallback and authoritative gameplay separate. No timing benefit is assumed. |
| Animation and skinning | The two-actor proof above retains original meshes for ID and motion passes. A separate device for pose computation would require moving results back into the Three.js view. No migration. |
| Multi-draw and indirect draws | WEBGL_multi_draw was offered on the test device. Both scenery and cast reuse already submit one eligible group each. Neither multi-draw nor an indirect argument buffer can remove another draw from that one group. Keep the existing paths. Unrelated geometry needs separate evidence. |
| Texture arrays | The tested WebGL2 context exposes 2,048 layers. The repeated scenery uses one shared material. An array saves zero binding changes there. Use existing texture pages for streamed detail. |
| Visibility and depth | Keep conservative panel and cell rejection with the current query path. The 100 visible targets leave no safe rejection in this fixture. A full 1080p R32F depth hierarchy would add approximately 10.55 MiB before alignment. That estimate does not establish a GPU win. Never reject one eye based on the other. |
| Clusters | Use MeshClusters3D for authored spatial detail. Preserve the G037 resident, peak and silhouette limits. Repartitioning the 12-triangle repeated box would add scheduling work with no covered geometry to eliminate. |
| Pass resource reuse | [Presentation and resizing](../WEBGPU-COMPATIBILITY-12.md) measure the extra color target and verify release. Keep WebGL2 for XR and unsupported effects. |

The cast batch uses an existing 256-layer pose texture. The two-actor control submitted 106,504 triangles without shadows and 213,008 with shadows, unchanged by batching. Without shadows the profiler reported 3,781,000 geometry bytes on both paths. One actor group reduced draw calls but did not remove any triangles.

The [visibility12 fixture](../../packages/render3d/test/render-visibility12.mjs) tests conventional depth on aligned 2 × 2 tiles. Two passes in one WebGPU submission use 13,312 bytes including one mask readback. Both CPU and GPU classified 64 objects as hidden, 64 left-only, 64 right-only and 64 visible to both eyes. Equal depths remain visible. Either eye keeps the object, so 64 of 256 were eligible for rejection. No geometry is drawn by this compute test. It does not warrant a full-size depth pyramid, per-frame readback or a second rendering path. Retain current picking, shadows and draw submission.

Run `resolution12` with the package browser runner. A moving Celia, translucent foreground and camera cut compare 320 × 180 spatial and temporal reconstruction with 480 × 270 native output. On frame 40 the native path returned without residual color error. This is a diagnostic readback loop. Its intervals include synchronization. The separate quality fixture checks 240 moving-edge frames, disocclusion and a camera cut. Keep native output for final capture and composite text and controls at display resolution. No automatic change to presentation scale.

### Review resolution changes

Run `node packages/render3d/test/browser.mjs --render-suite=resolution12` for
the [installed 794c1d0e measurements](resolution12.json). The original
`temporal` comparison resets history on frame 40. Continuing to blend at
full resolution then produced maximum channel differences of 52–54 out of
255 on frames 41–47. For an explicit return to native, stop applying
reconstruction and reset history when re-entering it. The review now shows
that path under `presented`. All eight restored frames matched native RGB
exactly. Both original comparison series matched the earlier run on all
48 frames. Visual acceptance of the reduced frames remains open.

The separate `timings` sequences each warm up for eight frames and record
48 browser animation intervals without pixel reads. The reduced modes
render at 320 × 180 through frame 39 and switch to 480 × 270 on frame 40.
Native uses 480 × 270 throughout. All three write offscreen targets.

| Mode | Median ms | p95 ms | First native interval after switch, ms |
| --- | ---: | ---: | ---: |
| Native | 8.3 | 8.5 | Already native |
| Spatial | 8.3 | 8.5 | 8.2 |
| Temporal | 8.4 | 8.5 | 8.1 |

These short runs measure callback pacing on this browser. They exclude
display scanout and do not establish GPU completion, a speedup or game FPS.

After building the renderer, run `node packages/render3d/server.mjs` and open [the local comparison](http://127.0.0.1:8123/delivery?resolution12). For an installed candidate, point MAVERICK_RENDERER_DIST to its dist/render3d directory before starting the server. This QA page keeps 48 frames in memory and writes no files.

Compare the three views on a display at 100% browser zoom. Use Play, Pause or the frame slider. Follow the hair silhouette as the translucent box crosses the face. Compare frames 23 and 24 for leftover edges from the previous view. At frame 40 all three views should show native detail again. The health label is a common display-resolution overlay. Check that its text stays stable throughout. Record the screen, browser, frame, affected view and visible difference for review. Playback speed here does not measure game performance.

## Headsets

Use the [original procedure](../../examples/spatial/town/PICO-4.md) for the three-walker and adaptive cases. The report keeps requested hand tracking separate from granted features and observed sources. A null granted list means the runtime did not report it. An empty list means no grants were reported. The synthetic test dispatches ten select, squeeze and pinch cycles per side, including duplicate edges and tracking interruptions. It establishes event handling only. Verify pointer targeting, locomotion, visible hands and recovery on the physical headset before claiming support. Do not infer gaze permission or support from controller or hand tracking.
