# R13-02 · Isolating data and shadow capture

30 December 2026, local archive bf08e7eb, Three.js 0.180.0, Edge 159 on RTX 3060 D3D11. Use [the same transition fixture](transitions13.md#matched-controls) and its original camera panels at 1920 × 1080. All experiments below are in-memory diagnostics. Keep the installed renderer and the existing approved export mode unchanged. No Rust, WASM, driver or dependency changes.

## Data passes

The renderer still drew 26 directional casters for each depth, normal and ID image. The replacement materials on this input do not need lighting. Compare the documented [shadow update controls](https://threejs.org/docs/pages/WebGLRenderer.html) with the existing shadow switch. Do not infer safety for custom materials, callbacks, particles, crowds, reflection probes, other light types or motion vectors.

Draw depth, normal, ID and beauty twice each at 36 poses. Alternate first arm by pose. Turn the actor by 0.1 sin(0.4 i) radians and offset the view by 0.08 sin(0.2 i). Cycle realistic, cel and anime. In the first trial suspend autoUpdate and needsUpdate for the three data outputs only. Restore both flags on exit. Twelve of 108 paired data captures changed. Moving ID first moved the mismatch to ID. In 12-pose controls, rendering twice unchanged matched all 36 data pairs. Suspending updates for both draws failed 8/36. Reversing the arm order failed 4/36.

The [Three.js defect](https://github.com/mrdoob/three.js/issues/35099) stamps skinned objects with the next frame during the preceding shadow pass. [r180](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) increments the frame after projection. [r188](https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js) includes the [upstream fix](https://github.com/mrdoob/three.js/pull/35103). Maverick already refreshes palettes when shadows switch off. Suspending updates while leaving shadows enabled bypasses this guard.

Verify the actual public behavior independently. Draw a realistic beauty at −0.24 radians with or without shadows. Turn to +0.18, disable shadows and capture twice. Compare six times per pass. Published 1.2.1 failed all 18 data comparisons after switching off, while candidate bf08e7eb passed all 18. Both matched all 18 when already off. Candidate beauty differed in three of six after switching, peak one level. Retain the existing fix and ordinary repeat gate.

Switching shadowMap.enabled off instead of suspending updates removed the 26 calls and matched all 108 data pairs. Excluding six initial poses, capture p95 in milliseconds changed from 12.2 to 24.5 for depth, 11.6 to 24.9 for normals and 11.4 to 10.9 for ID. Reject the optimization. Timing includes readback. No claim of sustained improvement.

## Shadow mask precision

[Recorded samples](shadow-mask13.csv) use four poses in order, alternating control and trial first. Each pose has a first reference and 15 repeated pairs. Time starts before capture, ends after CPU RGBA8 output and excludes the pixel comparison. Compare each channel against the first same-arm mask for repeatability and against its paired control for fidelity. Verify equal RGB and opaque alpha. Use the [same 64 × 64 inspection windows](transitions13.md#four-position-shadow-diagnostic). The early exploratory double readback is excluded.

Retain sample positions, shadow receivers, blending order, light settings and camera. For this single full panel, draw white instead of black into an R32F multisample target cleared to black. Source-over red then represents accumulated coverage. Check [float targets](https://developer.mozilla.org/en-US/docs/Web/API/EXT_color_buffer_float), [float blending](https://developer.mozilla.org/en-US/docs/Web/API/EXT_float_blend), four samples and framebuffer completeness. Quantized trials round each fragment's coverage to the nearest byte before blending. Resolve and read a single channel, flip rows and expand into the normal opaque grayscale layout. The packed test writes little-endian 32-bit pixels on this host. The GPU test adds a fullscreen conversion before ordinary readback.

| Method | Exact control → trial | p50 ms | p95 ms | Worst window mean | Worst window over 12 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Round only, original target | 0 → 0 of 60 | 18.2 → 18.2 | 21.7 → 25.1 | 0.1321 | 0.04883% |
| Single channel, unrounded | 0 → 60 | 19.9 → 26.7 | 25.0 → 32.1 | 0.5132 | 0.02442% |
| Single channel, rounded | 0 → 60 | 20.5 → 27.4 | 26.5 → 33.8 | 0.4717 | 0.02442% |
| Packed first | 0 → 60 | 18.6 → 21.2 | 22.3 → 25.0 | 0.4708 | 0.07325% |
| Packed second | 0 → 60 | 17.9 → 20.5 | 20.9 → 24.8 | 0.4722 | 0.02442% |
| GPU conversion | 0 → 60 | 18.3 → 23.1 | 19.9 → 27.6 | 0.4676 | 0.02442% |

Both packed launches reproduced all four rounded CPU output hashes. Peak difference versus control reached 18 levels. Four samples plus resolved red require 39.55 MiB at 1080p before depth storage, 7.91 MiB of CPU staging and driver overhead. These short trials do not qualify default use.

## Full camera sequence

[Launch records](shadow-sequence13.csv) cover four modes in both orders with 40 outputs each, at 1080p on the RTX 3060 through Edge D3D11. Compare each launch with the forward hints launch of its own trial. The rounded single-channel shadow path matched all 32 shadow outputs including the returning view. All eight focus resets passed. Among the other seven launches, 278/280 output hashes matched. Forward prepared anime and reverse prepared exposure still varied.

Combining this path with the [lens precision trial](precision13.md) failed focus reset on the first forward ordinary run. Eight fresh diagnostic launches recorded reset status without aborting. All eight then passed reset and 280/280 hashes matched their reference. Peak sampled program count rose from 94 to 107. This does not clear the failed run. Neither experiment ships. No sustained gameplay timing, long replay or memory clearance follows from these image checks.

### Guarded update suspension

On beb2e10d use the same moving input, with both flags restored after draw. Follow [Three r180](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLShadowMap.js) by counting an enabled shadow map as active only if autoUpdate or needsUpdate is set. This triggers the palette refresh when updates pause. All 108 data pairs matched exactly with 26 → 0 shadow submissions each. Beauty controls retained 26 submissions, 11/36 pairs differed by one level. Exclude six initial poses. Median and p95 times in ms include readback.

| Pass | Median | p95 |
| --- | ---: | ---: |
| Depth | 10.0 → 8.7 | 12.0 → 12.5 |
| Normal | 10.1 → 8.8 | 27.1 → 22.6 |
| ID | 9.3 → 8.6 | 11.6 → 11.3 |

Hold this diagnostic out of production. Depth p95 rose. Other lights, custom assets, feedback and effects still need qualification before applying this globally.
