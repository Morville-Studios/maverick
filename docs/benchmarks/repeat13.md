# R13-02/04/08/09 · Exact repeat investigation, 29–30 December 2026

## Adapter controls · 30 December

Use the existing WebGL2 test browser and [Chromium ANGLE switch](https://chromium.googlesource.com/chromium/src/+/main/ui/gl/gl_switches.cc) for a process-local comparison. Check [renderer identity](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info) on the test canvas. A switch alone can silently select software. Reject hidden, software or mismatched identities for named hardware trials. Keep ordinary launches unchanged. A Three.js upgrade would change the baseline, and a WebGPU port would change the API under test. Neither isolates the driver path. No runtime changes, new packages or end-user flags. Omit the diagnostic option to restore ordinary selection.

Use the installed archive and hardware environment below. Repeat each command with `--angle=d3d11`. The optional test accepts identifiable NVIDIA, AMD or Intel hardware with four samples. Invalid, conflicting and software combinations failed before launching a browser.

```sh
node packages/render3d/test/browser.mjs --actors --render-suite=replay13 --angle=vulkan --trace-smoke
node packages/render3d/test/browser.mjs --actors --render-suite=replay13 --angle=vulkan
```

Edge 159.0.4402.78, RTX 3060, archive 271f3de8. Out of 96 draws at each of frames 18, 40, 47 and 103, D3D11 changed 0, 15, 0 and 73 resolved images after smoke by one channel level. Vulkan 1.4.357 changed none. All pre-smoke readbacks matched within their own runs. Vulkan passed 9,646 frames and 128 seeks with 4,823 distinct hashes, nine programs, three textures and four geometries in each bank. An independent launch also passed. The ordinary D3D11 failure below stands. These are repeatability checks within each WebGL2 path. They establish neither cross-driver image identity nor frame-rate qualification.

### Fresh portrait sessions

Three paired launches per fixture, same archive, browser, GPU and 1920 × 1080 settings. Run [profile controls](../../packages/render3d/test/profile-controls13.mjs) on the authorized [partial and solid hair inputs](../ROADMAP.md#cinemo-hair-coverage-investigation) and [skin sequence](../ROADMAP.md#cinemo-skin-response). Start a fresh browser for each fixture. Compare within each launch. Retain preflight runs separately.

| Check | Default D3D11 | Vulkan |
| --- | --- | --- |
| R13-08 six 480 × 576 repeats per map and fixed/interleaved filter order | 1/3 complete. Launches 2 and 3 stopped on partial hair. Launch 3 differed by one level in one channel at 0 s. Solid was untested on those two launches. | 3/3 complete |
| R13-09 source, five skin and lighting variants, removal, hair mask and second scene | 1/3 complete. Launches 1 and 2 failed removal at 7.4 s. | 3/3 complete |

Local records use verified-bank and verified-skin13 under .artifacts/r13. Keep ordinary rendering open. These results do not reproduce the historical 141-channel magnitude or establish that the underlying causes are identical. Keep the verified offline export path available. Do not require a browser flag in consumer projects.

## Original baseline

Edge 159 on RTX 3060, ANGLE D3D11 driver 32.0.16.2147. Installed Three.js 0.180.0. The [registry](https://registry.npmjs.org/three/latest) and [upstream release](https://github.com/mrdoob/three.js/releases/tag/r188) identify 0.188.0. No verified upstream fix for this blend discrepancy. The [reported transparent background issue](https://github.com/mrdoob/three.js/issues/33104) is a different comparison. Keep the current pin. No dependency or security change is proposed.

## Controls

Using the same 960 × 540 split smoke scene, identical time and fresh history, 12 repeated captures differed in RGB by at most one level. Disabling dithering, forcing synchronization, switching off antialiasing only on the canvas or using premultiplied particle color did not resolve the camera target. Disabling blending or turning off multisampling on that target isolated the difference. Both controls change the requested appearance and were rejected.

In an isolated copy, two calls per transparent draw with complementary [sample coverage](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/sampleCoverage) retained all four sample positions. Both 2+2 and 1+3 produced the same initial smoke hash and 12 exact repeats. Atmosphere, density restoration and short preview passed. Replay still drifted at frame 6 or 466. Applying split coverage to all draws and combining with premultiplication also failed. None of these paths shipped. The experimental runs diagnose correctness only and establish no speed claim. Logs under the ignored local r13 directory include isolate, iso2–4, mask, quarter and prem.

## Proposed bounded decision

Prefer an optional deterministic WebGL2 capture mode only for offline or reference images. Use four fixed spatial offsets at the same simulation timestamp, single-sample targets per offset and linear accumulation. Keep optical shutter times separate. Maverick already implements panel jitter and linear accumulation. The [Three.js SSAA pass](https://threejs.org/docs/pages/SSAARenderPass.html) provides the same pattern for one scene, but does not own Maverick's panel history, feeds or exposure retries. Reusing the camera bank avoids a parallel compositor and dependencies. Four scene draws and readbacks can cost much more than interactive rendering. No change to the interactive, WebGPU or XR defaults.

Require matching motion, protected crops, unchanged temporal order, repeat equality, clean recovery and disposal. Measure against current mode in five matched pairs per profile of at least 60 seconds, including readback and peak memory. Reject quality regression. Roll back by omitting the mode. Preserve default-path misses independently. Approval required before changing target allocation or the public capture contract.

## Owner-approved isolated offline trial

The browser trial used an isolated single-sample canvas and camera targets from the installed candidate. No runtime file was changed. The four spatial offsets in pixels were (−⅛,⅜), (⅜,⅛), (−⅜,−⅛), (⅛,−⅜). Each panel and feed receives the same offset within a given draw. Each shutter instant is independent. Existing linear-light accumulation combines the four results.

On 960 × 540 split smoke, five alternating pairs per experiment ran at least 60 s per arm. The [record](offline13.csv) includes frame counts and startup, p50, p95, p99 and worst capture times including readback. The first comparison went from median p95 5.6 ms for native four-sample MSAA to 162.6 ms for four offline draws. Exact repeats improved from 0/60 to 60/60. All 40 images and both half-width crops per image passed, with maximum mean channel error 0.059/255 and worst fraction above 12/255 of 0.078%.

A second matched comparison reused a 256-entry double precision decoding table and 16,384 exact-key output slots. Cache collisions recompute the existing transfer function. The 149,504-byte table space is additional to the 8,294,400-byte linear accumulator at 960 × 540, source pixels, output and GPU buffers. Scene geometry stayed at 3,744 bytes. Target and driver residency remain unmeasured. Median p95 dropped from 161.6 to 66.9 ms. All 40 images matched byte for byte including alpha. Neither trial qualifies as a real-time improvement.

In a separate 320 × 180 offline test, 9,646 frames and 128 seeks across two takes matched exactly on RTX 3060 in 159.49 s. 4,823 unique images, nine programs, three textures and four geometries each take. An initial harness incorrectly expected four pose evaluations per frame. Reinstating the original one per frame plus preparation passed because the bank reuses the same scene object. The ordinary replay failure is still tracked separately.

## Approved integration and packed verification

The [dedicated offline option](../HANDOFF-130.md#repeating-an-export-frame) is available under the cinematic subpath. It resets history per output. It makes no one-evaluation guarantee for frames containing overlays or dynamic screens. Existing capture and ordinary GPU failures remain separate.

An initial local prefix install linked to the checkout and failed the archive guard. Discard its timing as package evidence. A fresh offline npm ci using the local tarball with pinned SHA-512 passed the non-link, package-lock and manifest checks. All 450 distribution files matched. The [starter report](../engineering/tasks/MAV-164-starters.md) identifies this archive.

Run the renderer browser harness with MAVERICK_RENDERER_DIST set to the installed dist/render3d. Use --render-suite=offline13 for repeat, overlap, error recovery, context loss and disposal, then --render-suite=replay13 --offline-capture for two complete takes. Packed RTX replay matched 9,646 frames and 128 seeks with 4,823 distinct images. Both takes reported nine programs, three textures and four geometries. Elapsed time was 198.66 s with other validation work active. Do not use this duration for performance qualification.

The six offline receiver cases retained all 144 expected contact pixels and zero residual on removal or disablement. The offline density control restored the original fallback exactly. Soft smoke, GPU smoke and revisited frames repeated exactly with zero protected foreground changes. The first auxiliary script tried to call the ordinary resetHistory method on the exporter. Removing that redundant call and retaining all image assertions passed. See [coverage](coverage13.md) for both original inputs.

The five packed pairs in [offline13.csv](offline13.csv) alternate order, 60 seconds or more per arm, same RTX and 960 × 540 split smoke scene. Variant 0 is ordinary camera capture and variant 1 is the exported offline API. Median p95 was 5.2 ms ordinary and 52.8 ms offline. Repeat checks matched exactly 0/60 and 60/60 respectively. All 120 whole-image and half-image checks passed. Worst mean error was 0.05887/255 and at most 0.07717% of pixels exceeded 12/255. All 40 offline images matched the optimized isolated trial byte for byte including alpha. The extra cost makes this an export option only. No live timing qualification or cross-driver determinism follows.

## Live isolation · 30 December 2026

Edge on RTX 3060, archive 82bb5150. Two fresh camera banks drew the first 128 replay frames each. Four pairs changed by at most one channel level, ten values total. Without actors two pairs changed. With no particles all matched. With smoke alone one changed. Separate before/after readbacks of each main particle draw found a first difference after smoke at frame 103 (full) and 40 (smoke only). The final read matched the post-smoke read. This rules out a subsequent transfer for those two observations. Bayer dithering, frame time and device-wide variance cannot be inferred from this probe.

The installed Three.js r180 color chunks interpolate instance colors. [Upstream r188](https://raw.githubusercontent.com/mrdoob/three.js/r188/src/renderers/shaders/ShaderChunk/color_pars_vertex.glsl.js) also uses a varying. An isolated [material hook](https://threejs.org/docs/pages/Material.html) tested flat interpolation for constant per-instance RGB. The 256-pair control differed on five frames, flat on three. Both failed exact replay. No change adopted, no speed claim.

## R13-02 queued seek events

The [HTML seeking algorithm](https://html.spec.whatwg.org/multipage/media.html#seeking) clears seeking then queues timeupdate and seeked separately. The installed player cancels the previous listener, but a new listener can receive the old completion. On the verified archive, requesting 0.35 s from the timeupdate of a 0.85 s request failed to deliver the new numbered frame 8 in 24/24 trials. This is a different reproduction from the original intermittent sequential failure.

Use the native [seeking flag](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/seeking) to ignore old completion events while a new seek is pending. Preserve cancellation and disposal. A delay or a new playback dependency cannot associate completion events with a request. No change to decoding, clock, sampling, renderer or public API. Repeat the same browser interleaving and existing paired screen checks with the installed candidate. Revert the guard on regression.

The new installed archive f4137879059032d4702ffbd28eb9ab8d19d1c6cc15696bbd681f8b860017389f returned frame 8 in 24/24 attempts and cancelled the superseded request in each. The old archive returned no successful replacements in 24 attempts. The [numbered screen regression](../../packages/render3d/test/render-video11.mjs) now includes this event ordering. It passed on Edge and installed Chromium. Six paired displays, 20 sequential cycles, cancellation and retry passed. Both capture recovery cases and the live video control also passed. This is an event ordering fix. No throughput claim or explanation of the original lone sequential decode miss follows.

## Frozen smoke draw · 30 December 2026

Use a clean install of 1.3.0 archive 271f3de8. Point MAVERICK_RENDERER_DIST at its dist/render3d directory. Run the following with MAVERICK_TEST_GPU set first to hardware and then to software.

~~~sh
node packages/render3d/test/browser.mjs --actors --render-suite=replay13 --trace-smoke
node packages/render3d/test/browser.mjs --actors --render-suite=replay13
~~~

The [diagnostic](../../packages/render3d/test/smoke-repeat13.mjs) samples each pose once, resets history before every draw, verifies unchanged camera matrices, smoke transforms, instance colors, count, opacity, blending and background, and compares every RGBA byte before smoke, after smoke and after final submission. Each row counts differences from the first draw. A mismatch exits with failure. The first four poses below used 96 draws each. The extended test uses 128 per pose. The readbacks can perturb scheduling. This is neither a timing test nor a substitute for full replay.

| RTX 3060, Edge | Before | After | Final | Maximum channel difference |
| --- | ---: | ---: | ---: | ---: |
| 18 | 0 | 0 | 0 | 0 |
| 40 | 0 | 88 | 88 | 1 |
| 47 | 0 | 0 | 0 | 0 |
| 103 | 0 | 5 | 5 | 1 |

Frame 40 first changed red at (145,109) from 47 to 48. Frame 103 changed red at (150,156) from 85 to 86. Coordinates start at the lower left. A prior independent run differed on 20 and 26 draws respectively. The visible pre-smoke bytes matched. A resolved readback cannot establish identical individual multisample color or depth values.

Drawing instances separately with the original sort center preserved the discrepancy. Changing the sort center changed the reference and was rejected. Rounding alpha or reversing triangle submission survived four short controls, then failed full replay at frames 47 and 5 respectively. Reject both. No trial changed the engine.

With tracing disabled the normal hardware run failed at seek 1132. Isolated frozen repeats at 1132, 1890, 466 and 6 did not reproduce drift. Do not attribute every seek miss to smoke. SwiftShader passed all frozen controls and the full ordinary replay. The RTX offline path passed the full run with --offline-capture. Each passing full run covered 9,646 frames, 128 seeks and 4,823 unique outputs. Keep live hardware repeatability open. Local logs under .artifacts/r13/freeze-*.

## Color buffer precision · 30 December

On archive 271f3de8 and the same Edge D3D11 adapter, compare the 320 × 180 replay with a separate four-sample [WebGL2 renderbuffer](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/renderbufferStorageMultisample), 24-bit depth and a same-format [resolve](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/blitFramebuffer). The first redirection incorrectly selected BACK while preparing a feed on a non-default framebuffer. Discard that launch. Select COLOR_ATTACHMENT0 for that framebuffer and check WebGL errors. The following probes are local diagnostics only.

- Over 96 draws each of 18, 40, 47, 103 the canvas changed 0/16/0/13 times and separate RGBA8 changed 0/1/0/0 times. RGBA16F repeated exactly at those poses. Separating the canvas alone is insufficient.
- Frozen frame 3084 varied once in 128 draws on the ordinary canvas and once in resolved RGBA16F before 8-bit conversion. The converted bytes matched. The float comparison uses raw bytes and its byte differences are not 8-bit color errors.
- Two independent RGBA16F to RGBA8 runs passed 9,646 images and 128 seeks each. This diagnostic redirects WebGL bindings and bypasses normal presentation. Its elapsed times of 42.9 and 50.6 seconds include instrumentation. No speed claim follows.
- Test the actual [Three.js target](https://threejs.org/docs/pages/RenderTarget.html) with four samples and nearest output. Compare 42 frames (18, 40, 47, 103, 3084, 1132 and 36 multiples of 137 modulo 4823), full and each half. Ordinary linear rendering with [output conversion](https://threejs.org/docs/pages/OutputPass.html) failed with mean error up to 3.60/255 and 10.875% above 12/255. Keeping display-space blending in an isolated Three.js diagnostic brought those maxima down to 0.040/255 and 0.025% but failed exact replay at 3701. Reject both. Do not impersonate an XR surface or intercept WebGL bindings in production.

The extra four-sample half-float color plus resolve alone would require 40 bytes per pixel, about 79 MiB at 1080p before depth and presentation. No renderer or package changes. Local probes are under .artifacts/r13/{resolve,to8,native,display}-*.

The extended checked-in diagnostic ran 128 draws each of 18, 40, 47, 103, 3084 and 3701. All pre-smoke reads matched. Post-smoke and final D3D11 differences were 0/13/0/2/1/0. Vulkan and SwiftShader matched throughout. The frozen 3701 check does not reproduce its sequence failure.

## Constant smoke output · 30 December 2026

Clean archive b1a1959d, Three.js 0.180.0, Edge RTX 3060 D3D11, four samples. Reuse --render-suite=replay13 --trace-smoke --angle=d3d11 with 128 draws per frozen pose. In a disposable browser context, append the test expression after the smoke material's dithering_fragment chunk using onBeforeCompile. Verify compilation occurred and hold all other materials, motion, sort order, clocks and camera passes fixed. Keep all controls out of production. In particular zero and one alpha remove the intended appearance.

| Smoke output | 18 | 40 | 47 | 103 | 3084 | 3701 |
| --- | --- | --- | --- | --- | --- | --- |
| Unchanged | 0 | 19 | 0 | 93 | 0 | 0 |
| Round RGB to 1/255 | 0 | 1 | 1 | 0 | 0 | 0 |
| Round RGBA to 1/255 | 0 | 3 | 0 | 2 | 1 | 0 |
| Literal (0.31, 0.54, 0.67, 0.23) | 0 | 2 | 1 | 0 | 1 | 0 |
| Literal (80, 138, 171, 59) / 255 | 0 | 9 | 0 | 0 | 0 | 0 |
| Force alpha 0.5 | 0 | 1 | 0 | 0 | 0 | 0 |
| Force alpha 0 or 1, separately | 0 | 0 | 0 | 0 | 0 | 0 |

Cells count draws differing from the first after smoke. Pre-smoke readbacks matched. A constant fragment output can still reproduce the symptom. This narrows the search but does not determine per-sample coverage or driver internals.

The installed [Three.js blending code](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLState.js) uses source alpha and its complement for RGB, one and the complement for alpha. [Material](https://threejs.org/docs/pages/Material.html) exposes custom [blend factors](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/blendFuncSeparate). On this uniform-opacity fixture only, compare fixed blend alpha and RGB factors with the regular source-alpha path. Other particles or soft depth intersections can vary opacity and are excluded. This exercises the existing renderer without new dependencies or GPU storage. Preserve the fixed input colors and original opacity. Reject any repeat, frame or cost regression. No engine change authorized by the control itself.

The custom source-alpha control changed 18 and 105 repeats at poses 40 and 103. Setting both RGB factors from constant alpha changed three at 40. Also using constant alpha for destination alpha changed two there. Using a constant RGB blend color equal to opacity in each channel instead matched all six frozen poses. The full two-take replay with that variant then failed at index 18. Reject every alternative. No performance comparison is appropriate for a color diagnostic that fails correctness.

## Browser-only repeatability control

30 December 2026. Open [msaa-repeat13.html](../../tools/qa/msaa-repeat13.html) locally in an isolated WebGL2 browser and press **Run comparison**. No npm install, server, partner asset, external script, network request, animation or timeline is required. Save the output with the browser build, graphics driver and adapter. If four samples or WebGL2 are unavailable, record an unsupported run. Do not substitute another sample count. This page is a QA fixture only.

The fixture uploads 800 overlapping triangles in a static Float32 buffer per phase. It clears the same 320 × 180 canvas, draws once with a constant shader color and reads the same RGBA8 rectangle 128 times. No vertices, uniforms, transforms or render states change between draws of a phase. Each phase has one reference and 127 comparisons, or 1,016 comparisons over eight phases. Compare exact bytes inside each phase and backend. Different controls are expected to look different.

| Edge 159, RTX 3060 | Alpha 0.23, four samples | Alpha 1, four samples | Alpha 0.23, no MSAA |
| --- | --- | --- | --- |
| ANGLE D3D11 | 15 changed reads | 0 | 0 |
| ANGLE Vulkan | 0 | 0 | 0 |

Fresh browser per backend, no OS changes. The first D3D11 difference was phase 0, repeat 82, blue 168 → 169 at (192, 108) from the lower left. Maximum deviation one level. The number of affected reads can vary. Earlier simplified probes with 12 triangles did not reproduce this symptom. A Three.js-only control with 12 overlapping instanced spheres and no game assets had 194 changed reads on D3D11 and zero on Vulkan. A single successful run cannot qualify the renderer.

This reproduces a repeatability failure below the engine on this browser and adapter. It does not establish a particular driver bug or explain all portrait discrepancies. Keep the original replay, coverage, skin, shadow and removal checks. Do not disable transparency or antialiasing, change the player's backend or claim exact ordinary playback from an offline pass. Retain this fixture for browser and driver updates. For escalation include its output plus the corresponding installed package scene and first mismatching frame. QA records are msaa-page-d3d11.json and msaa-page-vulkan.json under the ignored r13 directory.

### Matched engine checks on b1a1959d

The ordinary replay commands above used the replacement installed archive on the same RTX with four samples. D3D11 failed at seek 1,132. Vulkan passed 9,646 frames, 128 seeks and 4,823 unique outputs. Both Vulkan takes retained nine programs, three textures and four geometries. These are controlled browser selections. They do not provide a portable game API for selecting an ANGLE backend.

In a separate D3D11 diagnostic, keep the same sequence and camera resets. For each of the 64 indices (3,089 × i + 317) modulo 4,823, record the first sequential occurrence, each seek and the second sequential occurrence. Compare the camera and instance arrays, count, opacity, blend mode and background plus RGBA immediately before smoke, after smoke and after the frame. Preserve mismatches and continue to the end. Additional reads affect scheduling.

Both seeks to 1,132 from 2,866 matched the sequential reference under instrumentation. Across all 4,823 second-take hashes there were 51 differences. Of 128 seeks, two differed, both at 213 after 1,947. At 213, both seeks and the second sequential draw matched all recorded inputs and pre-smoke bytes. Seven channels changed by one level immediately after smoke and remained different at the end. The first was red at (144,109), 47 → 48. No other monitored index differed. The other sequential mismatches lack intermediate reads. This does not establish that a particular timestamp or simulation step is defective. Keep ordinary exact replay open. Local evidence is probe-anchors-d3d11.json and receiverB-replay-{d3d11,vulkan}.log.

## Paused video presentation

30 December 2026 · SDLC-027, R13-02. The first Chromium 161 packed browser run with 9cb837c1 failed the [live video control](../../packages/render3d/test/render-video11.mjs). Use the existing 24 fps numbered WebM. On each of eight fresh pages, load 24 fresh players, create a 320 × 96 viewport and bank, retain the live canvas, await seek(0.5) and decode the five bars immediately and at the next two animation callbacks. Close the bank, view and player each time. Expect the same canvas and number 12 at all three observations.

Twice in 192 trials the first read was frame 0 despite currentTime 0.5, readyState 4 and a completed seek. Both later reads returned 12. This differs from the older queued event case above. A separate 192 trials waiting for the first animation or video callback matched 192 times. The animation callback arrived first 190 times. A [video frame callback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback) depends on a new frame reaching the compositor. A paused player may have already presented its target. Keep the [native seeking checks](https://html.spec.whatwg.org/multipage/media.html#seeking) and allow a [browser paint opportunity](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) on paused seeks. No browser or decoding dependency change. Three.js 0.180.0 consumes the resulting canvas. Replacing the renderer would not address the stale canvas observation.

The extra wait adds up to a refresh interval under normal scheduling. A 100 ms fallback avoids depending exclusively on animation callbacks in background documents. Timers can also be throttled. This is neither a hard timeout nor proof of hidden-tab delivery. The previous completed canvas remains available while waiting. Abort, disposal and replacement cancel the outstanding callback and timer. Preserve exact live playback time, frame-center sampling for snapshots and supersession errors. Rollback removes the paused wait and restores the observed stale-frame risk.

Packed 40fafc54 passed all 192 immediate and later reads. The installed Chromium test also passed six paired panels, 20 sequential cycles, queued replacement, cancellation, retry and independent frame ownership. The Edge video19 test passed live play, pause, replacement, rewind and disposal. The [lifecycle regression](../../packages/render3d/test/video-presentation.test.mjs) controls both scheduling branches and tests release. These are numbered pixel and lifecycle checks. Operator playback, hidden-tab timing and artistic approval remain separate.

## Asset-free multisample control · 30 December 2026

Run the [standalone probe](../../packages/render3d/test/render-blend13.mjs) with the existing browser harness.

```sh
node packages/render3d/test/browser.mjs --render-suite=blend13
```

This diagnostic reports measurements. A successful exit means the measurement completed. Read changed and peak for the exact repeat verdict. Require the named hardware path in gpu before attributing results. Eight sets of 800 overlapping triangles use constant color, 0.23 opacity, fixed geometry per set and source-over blending. Each set compares 127 draws against its first draw at 320 × 180 after an explicit same-format resolve. No assets, particles, motion, textures, Three.js rendering or game runtime participate. This isolates a failure outside character playback without attributing all engine discrepancies to the same cause.

| RTX 3060 ANGLE D3D11 | Samples | Changed / comparisons | Peak absolute channel difference |
| --- | ---: | ---: | ---: |
| RGBA8 | 4 | 18 / 1,016 | 1 byte value |
| RGBA16F | 4 | 54 / 1,016 | 0.001953125 in linear units |
| RGBA16F | Single | 0 / 1,016 | 0 |
| RGBA8 | Single | 0 / 1,016 | 0 |

Earlier isolated controls retained four samples. Replacing clear with a full-screen opaque triangle still changed 7 byte and 32 half-float images per 1,016. Dividing the 800 triangles into draws of 800, 100, 10 and 1 changed 80, 46, 43 and 994 half-float images respectively. Each arm used identical geometry and order. The isolated control used a uniform alpha. The checked-in probe uses a constant. Counts vary across runs. Local receipts use formatRaw, paintRaw and splitRaw under .artifacts/r13.

Retain four samples, blending and original exact checks. No workaround shipped. Recheck the probe on a changed driver or browser alongside the ordinary smoke, hair, skin and shadow fixtures. A clean synthetic result alone cannot close those checks.

### Resolve and stencil isolation · 30 December 2026

The expanded blend13 command also repeats the resolve and CPU read without redrawing the source (resolveOnly). On RTX 3060 D3D11, 0/1,016 images changed in each four-sample format on repeated resolves. Redrawing before each resolve changed 14/1,016 RGBA8 images and 47/1,016 RGBA16F images. Both single-sample controls stayed exact. This narrows the reproduction to work before the final resolve. It does not identify a driver instruction.

A disposable test on archive 40fafc54 allocated a stencil attachment and wrote four sample labels using descending coverage on a full-screen triangle. Preserve sample positions, depth tests, blend factors and object order. Split each blended main canvas draw by either the low bit of the labels or all four labels. The latter requires four submissions per blended draw and extra stencil initialization. No assets changed.

- Two groups still missed one smoke repeat at frame 18. Four groups matched the six original short checks and a first 9,646-frame replay with 128 seeks, 4,823 unique hashes. Against ordinary rendering at the six indices and 64 seek destinations, 25/70 images changed, peak one level and worst mean absolute RGBA difference 0.000057 byte levels.
- A fresh four-group launch failed at 1,192. In 512 fixed draws at that index three post-smoke images varied. The first changed blue at (144,64) from 48 to 47. No pre-smoke change. The ordinary control varied at 213 and 1,132 instead.
- With stencil also enabled on the optics target, splitting blended draws missed the original partial hair crop at 1.3 s and skin removal at 7.4 s. Splitting all qualifying draws missed partial hair at 7.4 s and skin removal at 7.4 s. Each failure was one channel by one level. Both hair tests stopped before the solid variant.

Reject the trial on correctness. No speed or adoption claim. Local diagnostic scripts use stencilProbe, stencilEngine, stencilDiff and stencil1192 under .artifacts/r13. Retain ordinary playback and the separate verified offline mode.

The [smoke trace](../../packages/render3d/test/smoke-repeat13.mjs) now retains the six original indices at 128 draws each and adds 512 draws each at 1,192, 213 and 1,132. Repeat the two --trace-smoke commands above on the unmodified packed renderer. Per backend, nine initial references leave 2,295 comparisons. D3D11 failed with 24 changed images after smoke, respectively 5, 3, 15 and 1 at 40, 103, 213 and 1,132. Peak difference one level. Vulkan 1.4.357 passed all 2,295 comparisons. Neither run changed any pre-smoke read. Both used four samples on the same RTX 3060. Local receipts are trace-expanded-d3d11.log and trace-expanded-vulkan.log.

[Matched precision and cost trials](precision13.md) preserve the ordinary renderer after measuring extra GPU and preparation costs.

### Fragment controls and screen regions · 30 December 2026

Edge 159, RTX 3060 D3D11. Keep the asset-free blend13 triangle inputs, source-over composition, resolution and full comparison count. Each cell counts changed redraws out of 1,016, with a new isolated page per row. The [Direct3D rasterization rules](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules) distinguish per-sample coverage from shading. Compare [sample counts](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/renderbufferStorageMultisample), shader outputs and [write masks](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/colorMask) independently. Each arm compares with its own first draw. No cross-arm fidelity claim.

| Change from four samples | RGBA8 | RGBA16F |
| --- | ---: | ---: |
| None | 19 | 280 |
| Disable DITHER | 11 | 165 |
| Mask alpha writes after clear | 12 | 71 |
| Premultiply source RGB in shader, ONE source factor | 129 | 157 |
| Explicit fragment depth from fragment coordinate | 14 | 62 |
| Eight samples | 31 | 383 |
| Four non-overlapping scissor rectangles | 0 | 1 |

Repeat the original draw in each scissor rectangle after one full clear. Preserve geometry, vertex coordinates, sample count, pixel shader and blend order at every pixel. Resolve once. In a second set, use the following column and row counts in order.

| Regions | RGBA8 | RGBA16F |
| --- | ---: | ---: |
| 2 × 1 | 1 | 15 |
| 1 × 2 | 0 | 18 |
| 4 × 1 | 1 | 145 |
| 2 × 2 | 0 | 2 |
| 4 × 2 | 0 | 5 |
| 4 × 4 | 0 | 13 |
| 1 × 1 | 10 | 80 |

No variant made both formats exact. More regions multiply vertex work and did not monotonically improve repeats. Keep ordinary rendering unchanged. The experiment cannot identify the underlying driver mechanism.

The first scratch wrapper failed before collecting data due to a missing statement terminator. On a fresh pair of launches with installed beb2e10d, repeat the nine smoke probes in smoke-repeat13.mjs. Four samples, main canvas only, split each blended draw into two columns and two rows within the previous scissor. Restore scissor and enable state after each draw. The control had 137/2,295 post-smoke mismatches (18 at frame 40, ten at 103, 108 at 213 and one at 1,132). The split had 1/2,295 at 213 and used 18,440 submissions for 4,610 blended draws. Both had zero pre-smoke mismatches. The final images retained the same mismatches. Reject on exactness before throughput testing. No new engine option.

## Second color attachment · 30 December 2026

Repeat the asset-free control above in one Edge session on the RTX 3060 D3D11 path, fresh WebGL2 context per row. Keep the four-sample primary, clear, blend factors, geometry and single-output resolve unchanged. Attach a second four-sample renderbuffer to COLOR_ATTACHMENT1 on the source only. Disable its output with NONE or write a constant zero vec4 at location 1 alongside the original color at location 0. Each cell counts inexact redraws out of 1,016.

| Second output | RGBA8 primary | RGBA16F primary |
| --- | ---: | ---: |
| Absent | 15 | 275 |
| R8 disabled | 12 | 35 |
| R8 active | 12 | 20 |
| RGBA16F active | 7 | 151 |
| Absent again | 10 | 81 |

All five runs failed exact repeat. Peak error reached one byte level or 0.001953125 linear units. Reject before timing or actor trials. Adding storage would cost at least 7.91 MiB per 1080p view for four R8 samples and did not solve the issue. The spread between controls prevents attributing smaller counts to the extra attachment.

### Independent coverage on the second attachment · 30 December 2026

Test whether the second attachment needs different values at individual samples. In the preceding four-sample control, after each clear use [drawBuffers](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/drawBuffers) to disable primary writes. With blending off, draw a full-screen triangle at half [sample coverage](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/sampleCoverage) into the auxiliary attachment only, writing red one and alpha zero. Restore geometry, full coverage and source-over blending. Enable primary writes and either suppress the second output or emit red one with zero source alpha there. Leave primary alpha, color and depth untouched during initialization. The unmarked R8 control uses the same secondary shader output. Each column counts changed images out of 1,016 on RTX 3060 ANGLE D3D11.

| Second output | RGBA8 primary | RGBA16F primary |
| --- | ---: | ---: |
| Absent | 18 | 280 |
| R8 unmarked | 14 | 149 |
| R8 marked | 12 | 20 |
| R8 marked then disabled | 12 | 54 |
| RGBA16F marked | 5 | 45 |
| Absent again | 13 | 168 |

Reject before integration. Every row missed exactness with peak one byte or 0.0009765625 linear units. No advantage over the existing offline path established. No player or renderer settings changed.

### Normalized versus floating-point preview storage · 30 December 2026

[EXT_texture_norm16](https://registry.khronos.org/webgl/extensions/EXT_texture_norm16/) supplies normalized RGBA16 renderbuffer storage. This is distinct from RGBA16F. Limit comparisons to the final standard-range display. The format cannot represent an HDR lighting buffer. Three.js r180 WebGLTextures selects named internal formats through the context, while the extension exposes RGBA16_EXT on the extension object. This experiment redirects framebuffer binds only in the isolated harness. No Three.js patch, environment override, dependency or public API change.

Repeat the 800-triangle diagnostic at four samples on RTX 3060 D3D11. With unsigned short reads, normalized RGBA16 changed 407 of 1,016 times by up to two units. Repeated resolve without redrawing and single-sample redraws both changed zero. RGBA8 controls changed 13 and 14 times. In a second launch resolve at source precision, blit once to an RGBA8 renderbuffer and read unsigned bytes. Counts in order were 15 (RGBA8), 0 (RGBA16), 0 (RGBA32F), 0 (RGBA16) and 14 (RGBA8), each of 1,016. This distinction matters for exported pixels. Do not promise exact intermediate values.

Use the [four preview controls](camera13.md#r13-02--432--432-character-previews), installed 1.3.0 candidate ce348348, same clip, camera, canvas, four samples and unmodified geometry. Check the archived input digests against the 160-run series. The matching contrast file is from review10. Berry, Celia and LuNYX are from review11. The later review24 files have different digests. Avoid substituting newer assets for these tests.

1. With preparation off, compare canvas → RGBA16F → RGBA32F → canvas. Only RGBA32F restored all four actors. The other three missed contrast.
2. For each actor compare canvas → RGBA16 → RGBA32F with preparation off, then reverse that order with preparation on. Capture all seven poses, compare geometry hashes and repeat the restored close-up 32 times per arm against the first 0.25 second frame. All geometry hashes matched. No alpha changed. Results below use the initial canvas for each actor as the comparison reference.

| Storage | Restored | Exact additional draws | Matching on/off hashes | Maximum mean RGB error | Peak channel error | Most pixels above 12 in one image |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Canvas | 6/8 | 192/256 | 22/28 | 0.00008 | 1 | 0 |
| RGBA16 | 8/8 | 256/256 | 28/28 | 0.07032 | 2 | 0 |
| RGBA32F | 8/8 | 256/256 | 28/28 | 0.06989 | 29 | 4 |

Only the full-body frame for Berry and LuNYX exceeded 12 levels with the float target. Normalized storage kept all errors within two levels. These are short measurements of final pixels. Each replacement allocates four samples plus a resolve, depth and a separate byte target. At 432 square the normalized color attachments alone use 7.83 MiB, float 14.95 MiB including byte conversion. Excludes depth, underlying canvas and driver overhead. Sustained cost, independent visual review and ordinary playback remain separate gates. No switch of defaults.
