# R13-04 · Opaque work in refractive views

30 December 2026. Installed candidate f4137879, Three.js 0.180.0, ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11). The unmodified six-actor fixture used 1920 × 1080 and both 320 × 180 feeds. After 24 warm frames, [104 instrumented frames](refraction13.csv) measured milliseconds between changes of draw target with WebGL2 timer queries. Intervals include transitions, clears and resolve work up to the first draw on the next target. Driver overlap and query overhead preclude adding individual percentiles or inferring a frame rate. Keep the uninstrumented gates separate.

Main refraction and main image both used four samples, half-float color, 24-bit depth, identical dimensions, solid scene background and no tone mapping. Three submitted 131 draws into the first, followed by 144 in the second. Median times were 6.481 and 2.926 ms. Each feed drew 129 into refraction then 142 into its image. Left medians were 1.957 and 2.809 ms, right 1.940 and 2.296 ms. All three depth sets remain necessary for this trial.

The [installed renderer](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) and [r188 source](https://github.com/mrdoob/three.js/blob/r188/src/renderers/WebGLRenderer.js) each have a separate transmission pass. [RenderTarget](https://threejs.org/docs/pages/RenderTarget.html) exposes depth resolve controls but no supported sharing of this built-in pass. The [installed resolve](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLTextures.js) can discard attachments on some devices. No renderer upgrade, reduced resolution, new dependency or external renderer. Material caches alone preserve both geometry passes.

Isolate the upper bound by borrowing the active multisample surface during the first pass and preserving the separate resolved mip chain. Skip only the duplicate opaque calls. Use identical native shader, order, background, depth, geometry and sample count. Restrict this diagnostic to the controlled non-XR fixture. Require a supported ownership and fallback path before integration. Never ship a dependency on private framebuffer fields. Abort on image mismatch or missing shadow control. Keep the five matched 60-second pairs per profile and original limits. Discard scratch changes on rejection.

## Upper bound and rejection

The isolated copy borrowed the existing four-sample framebuffer for opaque geometry in this fixture. It retained the separate refraction texture and mip chain, then continued with front-facing refractive objects and sorted transparency. It used a private r180 renderer field. Do not ship this code or apply it to arbitrary materials, cameras, callbacks or attachment invalidation policies.

In frames 0, 1, 27 and 50 at six actors, all four main readbacks matched the control exactly. Solo frames 1 and 50 each had one channel differing by one level. All 30 light map checks matched. [Twenty alternating runs](refraction-timing13.csv) used Edge 159 on the same adapter for at least 60 seconds per arm after 24 warmups. Times are medians across five runs in milliseconds.

| Actors | Variant | Preparation | First draw | Draws | Frame p95 / p99 | GPU p95 | Submit p95 | Capture p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Control | 4215.5 | 15.4 | 238 | 25.0 / 25.1 | 5.06 | 10.4 | 41.0 |
| 1 | Trial | 4099.0 | 15.1 | 164 | 16.8 / 25.0 | 5.12 | 8.6 | 29.9 |
| 6 | Control | 4139.3 | 41.0 | 1228 | 41.7 / 50.1 | 35.42 | 41.3 | 45.7 |
| 6 | Trial | 4104.4 | 33.8 | 839 | 33.4 / 41.6 | 24.40 | 30.8 | 47.1 |

All five six-actor pairs reduced GPU p95, but neither count passed 16.67/25 ms in any run. Six-actor capture p95 regressed. The result fails the unchanged adoption gate. No change to the installed renderer. Local receipts in .artifacts/r13 include timer-results.json, opaque1-cost, reuse-capture.mjs and the original proof images.

## Submission breakdown

On the unchanged control, 180 instrumented frames reported a 35.9 ms median synchronous draw. Wrapping the WebGL calls for uploads, binds, parameters, draws and readback found 6.1 ms median in these calls combined and no individual wrapped call over 1 ms. A separate 260-frame CPU trace attributed about 4.01 ms per frame directly to the Three.js program parameter calculation, 1.54 to common uniform refresh and 1.40 to matrix multiplication. Profiling changes timings. These traces diagnose cost and are not performance qualification.

## Material sharing control

Same archive, cameras and installed asset. Separate and combined probes for shareActorMaterials and cacheActorPoses used the existing public switches only. The profiled 260-frame run with both options spent 2.36 ms per frame in getParameters, compared with 4.01 in the profiled ordinary path. These short traces do not qualify a speedup. All 30 directional maps matched per arm. In frame 27, material sharing alone and both settings together changed three channels by up to 14 levels in the solo shot and nine by up to 15 with six actors. Pose caching alone and a fresh ordinary run stayed within one level across the eight images.

The [installed r180 sort](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLRenderLists.js) and [r188 sort](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLRenderLists.js) use material IDs. Ordinary actor binding allocates portrait variants after base materials. The pooled sort put those variants back into the original base slots, verified from actual draw order. Removing the custom portrait rank in isolation reduced the peak delta to one, but raw IDs fail the existing cross-actor ordering contract. Keep each actor's existing slot and place its realistic variants after base surfaces in traversal order. Keep tint and toon ordering and independent capture materials. No new material or dependency. Revert this correction on order regression. Test the public options against the original sequence and repeat the protected controls before recommending any usage change.

### Corrected portrait order · 30 December 2026

The new [unit regression](../../packages/render3d/test/render-order.test.mjs) failed on the previous implementation with the face drawn before the fabric. The fix keeps two half-slots per actor, preserving actor order across private tints, quality switches and disposal. Realistic portrait surfaces now follow base surfaces as in the unshared draw. This is a correctness repair. It does not change cache defaults or provide timing qualification.

[Matched RGBA comparison](material-order13.csv) against f4137879 ordinary. The control2, poseonly, matonly and pool rows use a second ordinary run, pose caching, material sharing and both options on f4137879 respectively. The orderfix rows use both on 271f3de8. The original 1 and 6 actor comparisons now agree exactly at frame 27. Across all eight images the largest difference fell from 15 levels to one. All 30 sun maps matched for each run. Frame zero appears twice in the shadow comparisons and the final return is used for color. No reduction in coverage, resolution or samples.

The unmodified combined controls and the same checks with both options passed against the installed package. All protected actor regions survived pose, face, material, reverse order, seek, restoration and reload. Live MSAA drift outside those regions remains a separate check. The earlier rejected private framebuffer experiment is absent from this archive.

## Attachment-level diagnostic · 30 December 2026

R13-04, 40fafc54, Three.js 0.180.0, RTX 3060 D3D11. Same six-actor combined scene, 1080p, four samples and both feeds. The earlier experiment reached into renderer properties. A disposable alternative uses WebGL [attachment queries](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/getFramebufferAttachmentParameter) and [renderbuffer bindings](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/framebufferRenderbuffer) on bound draw targets. The first probe failed because the previously reported target was not reliably bound at transmission entry. Read each pair only immediately after explicitly binding the target, invalidate cached handles on disposal, restore attachments before switching away and compare duplicate draw order. This avoids private framebuffer fields but still assumes render order, target lifetime and retained multisample data across a Three.js resolve. It is not a supported general renderer contract.

Alternate the two arms over 168 poses. Exclude 28 warmups and all readback poses. In 129 timed pairs, GPU query p95 was 29.51 → 22.56 ms and CPU submission p95 30.8 → 27.2 ms. GPU interval improved in 125 pairs. Draws fell from 1,228 to 839 by skipping 389 repeats across three views. The 45 shadow maps matched. Of 15 main frames, 13 matched and poses 1 and 14 each changed one channel by one level. No sustained frame-time qualification. Reject on fidelity and insufficient timing evidence. Local aliasColor scripts and receipt remain in .artifacts/r13. No renderer integration, dependency change or migration.

## Resolve opaque color before refraction · 30 December 2026

R13-04. A disposable experiment avoided private Three.js framebuffer fields and dependence on retained samples after resolve. Compare the packed beb2e10d renderer with one change in memory. Then independently repeat on the earlier [grouped portrait and feed control](parts13.md#combined-refraction-diagnostic) to measure interaction. No changes to source assets or shipping paths.

Use the same unmodified 1b5025406521 model, six moving actors, two feeds, per-view depth, lighting, hair, particles, fog, four samples, 1080p and the same RTX 3060 D3D11 browser path. With the original opaque draws complete and the multisample target still bound, use [WebGL2 blitFramebuffer](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/blitFramebuffer) to resolve color into an independently owned matching half-float target. Rebuild mipmaps and restore bindings before the first refractive draw. Use the existing [Three.js physical uniforms](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLMaterials.js) and shader via a material variant. Submit these surfaces first in the transparent list in the original back-to-front order. Preserve depth. This narrow control requires transparent front faces, no transmission or thickness maps, fixed material properties, a solid background and compatible linear targets. Both sequential feed resolves use one 320 × 180 allocation. Together with 1920 × 1080, RGBA16F mip chains occupy approximately 21.7 MiB excluding driver overhead and retained material copies. No net memory saving was measured.

[Paired results](owned-resolve13.csv). Alternate first arm on 168 poses per control. Exclude the first 28 and all 15 readback poses from timing. Wait for both queries between poses. This leaves 129 pairs per control. Times in ms use nearest rank. GPU query and CPU submission intervals overlap. Neither measures presentation.

| Control | Draws | Submitted triangles | GPU p95 | Submit p95 | Faster GPU pairs | Exact main RGBA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Packed | 1,228 → 839 | 13,278,128 → 8,876,024 | 28.76 → 21.13 | 29.8 → 25.7 | 124/129 | 13/15 |
| Grouped | 523 → 419 | 11,801,168 → 7,399,064 | 24.38 → 13.37 | 20.6 → 19.3 | 128/129 | 11/15 |

In the packed comparison, poses 28 and 98 each differed in one channel by one level. Grouped poses 0, 14, 50 and 98 differed in two, one, four and one channels respectively, peak one. Replacing the resolved color with magenta in an independent diagnostic changed 874–884 channels across each of four packed scenes, peak 43–44. This confirms the input contributes to the final image.

In the packed trial, one, two and six actors passed the view and feed sequence checks. Maximum projection error was below 0.000001 px. All twelve individual feature and fallback toggles changed the image. The two- and six-actor checks found zero changed RGB pixels across twelve seek, reversal, restoration and reload comparisons. These compare trial output with itself.

Do not adopt. Exact cross-arm images still missed, and even the grouped submit p95 exceeded 16.67 ms. The scratch material cache cannot handle arbitrary live edits or long-lived reloads. No full five-pair playback, startup, driver memory or export qualification follows from this diagnostic. Retain native Three.js behavior.
