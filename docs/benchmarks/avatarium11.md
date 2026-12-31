# Avatarium rendering and recovery · Maverick 1.1.0

These four cases came from Avatarium’s assessment of 1.0.0. Use the public Maverick package. No Avatarium or Cinemo checkout is needed to run the engine. Private study files stay outside the package. See [MAV-157](../engineering/tasks/MAV-157.md).

## AV11-01 · Focus sunlight for an extreme close-up

An ordinary ten-metre-wide shadow map at 2048 gives roughly 4.88 mm per texel. The studio normal bias alone is 6 mm. Raising resolution alone can still miss a small occluder. Use a tight shadow volume around both receiver and occluder for a detail shot.

```js
const sun = {
  position: [3.3, 4.2, 5.4], intensity: 2, shadows: true, shadowSize: 2048,
  shadowFocus: {center: [0.03, 1.61, 0.09], size: 0.05}
}
view.render({...frame, sun})
```

Replace the example centre with the world position of the moving detail. Size is the side of a cube aligned to the light. The optional normalBias is in world units and defaults to three shadow texels. Bias is a normalized depth offset and defaults to zero with focus active. Enlarge the cube if a moving caster leaves it. Omit shadowFocus for an ordinary scene. A tight map excludes distant casters.

The controlled live fixture uses a 400 px view spanning 38 mm, a blocker 4 mm above the receiver and the reported 22 × 28 pixel window. Default studio settings darkened 0/616 pixels. The 50 mm focus darkened 550/616, with a peak red-channel change of 55. Moving the blocker, reversing the light or removing the blocker cleared the effect. The real eyelid needs its actual geometry and pose checked by Avatarium. Preserve the legacy eye shading option.

## AV11-02 · Keep clip information through recovery

Load through the session. Keep the returned info and use the current view for inspection.

```js
const info = await session.loadGLB('model', bytes)
await session.recover()
session.render(frame)
const pose = session.view.readPose('lead')
// Continue using info for bindLoadedMotion3D and diagnostics.
```

Previously the retired view removed the original animation bindings. Successful replay now refreshes them after the swap. A rejected replacement leaves the previous view intact. Discard the handle after unloading the model or disposing the session. Direct viewport loads do not participate in session replay. Keep the host’s timeline and playback position. A second host-managed session solely to reacquire metadata can be retired after the host verifies its cast leases.

The two-actor test seeks walk at 0.32, 0.67 and 0.32 seconds with a second clock at 0.23. It checks pose repeatability, overlapping head animation, reserved joints, device loss, a rejected switch, recovery and asset ID reuse.

## AV11-03 · Inspect small WebGPU features separately

The real Celia v21 export uses different eye positions from the v86 report. The test compares the same GLB and orthographic 135 mm view on WebGL2 and actual WebGPU at 640 × 420. The 18 × 15 windows start at (224,203) and (398,203). Values below are mean absolute encoded RGB differences out of 255.

| Region | Before | With clear cover correction |
| --- | ---: | ---: |
| Full open-eye frame | 1.139 | 1.000 |
| Left image iris | 23.958 | 0.949 |
| Right image iris | 25.269 | 1.133 |
| Closed lids, left / right | 0.084 / 0.183 | 0.084 / 0.183 |
| Cheek control | 0.166 | 0.166 |

The native idle run samples 0%, 12%, 16%, 24%, 43% and 90% of the supplied clip. The two backends produced identical deformed body positions and blink weights at every sample. At 16% both lids were fully closed. Each eye moved horizontally by up to 37 pixels from the rest window. Projecting the same two eye joints with the orthographic camera keeps the 18 × 15 measurement on the moving eyes. The worst tracked difference fell from 26.936 to 1.033. The open-eye rest test and all 12 tracked readings meet the 2/255 diagnostic threshold.

**Before the presentation fix, four fixed windows missed.** At clip start the two rest windows measured 2.494 and 2.656. The right window measured 2.101 at 24% and 2.080 at 43%. Keeping the cornea transparent in a disposable probe still produced 2.080 at 43%. These windows include surrounding surfaces as the eyes move. That run reported all four in `fixedMisses`. Keep this residual separate from the iris brightness correction. The v21 measurements cannot certify v86 or a different export.

The WebGPU screen path uses level-zero bicubic sampling for refraction and decodes screen colour before lighting for clear, thin transparent covers. This keeps the specular surface and the underlying iris. It applies to transmissive materials with roughness up to 0.0525, local thickness up to 0.01, no roughness or thickness map, no dispersion and infinite attenuation distance. Rough, absorbing or thicker materials keep their existing path. No model name or eye identifier selects the correction. Retain WebGL2 for enhanced portraits and check the original v86 framing before changing a production default.

### Fixed and moving regions

The saved joint coordinates in AV11-03 allow a read-only check of the [measurement windows](../../packages/render3d/test/render-iris11.mjs). Each rectangle covers 270 pixels. For a joint at (x, y), the moving rectangle starts at (x − 9, y − 7). Intersect it with the original fixed rectangle at the same clip fraction. The table uses image left and right.

| Idle fraction | Side | Shared pixels | Fixed error / 255 | Moving error / 255 |
| --- | --- | ---: | ---: | ---: |
| 0% | Left | 22 | 2.494 | 0.851 |
| 0% | Right | 24 | 2.656 | 0.920 |
| 24% | Right | 0 | 2.101 | 0.554 |
| 43% | Right | 0 | 2.080 | 0.893 |

All 12 tracked readings passed in the earlier run. Four fixed windows exceeded 2/255. The original averages alone could not identify the cause.

### Presentation correction

A thin diagonal isolated the difference to the positions of the four edge samples. The [approved WebGPU change](../adr/0068-webgpu-presentation.md) aligns the samples and restores screen orientation before the overlay. The original 196 differing pixels fell to zero. All three edge controls matched. A separate resize check verified nonempty output at 161 by 123. WebGPU uses an additional full-resolution color buffer and one draw. Device cost remains unmeasured.

The installed 1.1.0 candidate passed 12/12 fixed and 12/12 tracked eye readings on the original Celia v21. The worst fixed mean fell from 2.656 to 1.531 out of 255. Across eight 640 by 420 frames including blink and idle motion, the worst whole-frame mean was 0.569/255 and at most 0.220% of pixels exceeded 12/255. Both gates are enforced in [iris11](../../packages/render3d/test/render-iris11.mjs). Keep the original v86 review separate.

## AV11-04 · Preserve transparent covers in authored cel

Enable authoredCel for the camera bank viewport. Keep the original BLEND, transmission, IOR and volume. The authored cel pass now shades the underlying surface and retains a physical transmissive cover. This can add a transmission pass. A zero-transmission layer still uses toon shading. Legacy cel remains unchanged.

The private Keynote idleListen frame at 0.25 seconds used the requested 360 × 360 view. Iris luma standard deviation in the 8 × 5 window rose from 1.60 to 39.72 on both source and master, and 1.59 to 39.73 on preview. The transparent diagnostic stayed at 18.11. Realistic and anime capture hashes were unchanged for all four inputs. These values describe contrast in one region, not approval of an entire appearance.

## Shader preparation and model scalability

The installed candidate ran in Edge 159 on AMD Radeon Graphics, Direct3D 11. Each row uses one actual Avatarium v21 actor with an animated idle clip, Balanced portrait materials, 400 × 400 WebGL2 and a 1024 shadow map. Each model has a fresh view in each traversal. Run both orders in separate browser sessions. Read each pair below as original-first / crowd-first in milliseconds. Preparation excludes asset loading. The hidden priming draw is included in preparation. Warm means a second preparation on the same view. The interval column uses 60 animation frame intervals after preparation.

| Export | First preparation | Hidden priming draw | Warm preparation | Frame interval p95 | Submitted triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 4537 / 605 | 3745 / 278 | 10.5 / 6.1 | 10.5 / 10.6 | 737054 |
| Cinematic | 435 / 430 | 235 / 242 | 9.3 / 10.8 | 10.1 / 10.1 | 328922 |
| Gameplay | 334 / 349 | 219 / 229 | 6.4 / 8.1 | 10.5 / 10.3 | 173750 |
| RTS | 302 / 316 | 219 / 228 | 4.6 / 8.3 | 10.2 / 10.5 | 106898 |
| Crowd | 268 / 4489 | 193 / 3978 | 5.5 / 12.4 | 10.2 / 10.5 | 125138 |

The first tier incurred most of the startup delay in either order. First visible submission after priming, retained preparation and the measured animation samples created no additional programs. All five models used 66 draws including multiple passes. A separate original-first run without shadows still spent 2155 ms priming and used 44 draws. It is a diagnostic control only. Use preparation behind a loading screen and reuse the view. Smaller exports reduce geometry and upload costs. They do not remove the first-use stall or reduce these draw counts by themselves.

The [portrait matrix](portrait11.md) matched all 240 earlier legacy frames and all 960 frame hashes against the immediately preceding candidate. The 60 repeated neutral views and 135 scheduling checks passed. The separate eligible WebGPU scene had 0.1742/255 mean error and 0.626875% of pixels above 12/255. With nine crowd exports at 400 px, Performance, Balanced and Quality submitted 422, 488 and 598 draws with 1, 4 and 9 shadow casters. The worst first shadow submission was 3383 ms. The original 400 px Quality series had median 2.0 ms and p99 190.6 ms submission. These short runs on a shared machine do not qualify sustained frame times, physical phones or PICO 4.

### Where startup waits

Use `--trace-gl` with the two celia-warm11 commands below. The optional test wraps WebGL2 calls on the individual canvas during first preparation and restores them before warm preparation and animation. Timings include browser and driver waits. Instrumentation adds overhead. Each row below is the first asset in a separate browser session on the installed candidate with the same scene and shadows. All times are milliseconds.

| First asset | Preparation | Texture upload | Hidden draw | Program log after successful link check (14) | Program log without prior successful check (20) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 4069.9 | 255 | 3273.6 | 900.0 | 2227.3 |
| Crowd | 4019.0 | 13 | 3606.9 | 896.4 | 2293.1 |

The log columns sum time inside `getProgramInfoLog` across first preparation. They overlap the preparation stages. The test groups the calls by whether the context already returned a successful LINK_STATUS for that program. It found the same 14/20 split on all ten loads. Later assets in each traversal spent under 161 ms total in these calls. The browser can wait for outstanding work here. Disabling diagnostics might shift the wait to the next call and would lose useful errors. Keep diagnostics enabled. A smaller GLB helps upload cost. For startup, prepare the actual first scene behind the loading screen and reuse the prepared view.

Across the ten 60-interval samples, p95 frame intervals ranged from 10.1 to 10.6 ms, p95 CPU submission from 3.4 to 4.4 ms and reported p95 GPU time from 2.39 to 9.02 ms. Each sample used one actor. These are short desktop observations with no headset or sustained performance qualification.

## Reproduce

Use the installed package’s absolute dist/render3d folder for MAVERICK_RENDERER_DIST. The browser harness otherwise uses the staged renderer. Check that the iris test reports compared true. An unavailable WebGPU adapter cannot pass a cross-backend review.

```sh
node packages/render3d/test/browser.mjs --render-suite=iris11 --pictures
node packages/render3d/test/browser.mjs --render-suite=recovery19
node packages/render3d/test/browser.mjs --render-suite=preparation11
node packages/render3d/test/browser.mjs --render-suite=celia-warm11 --reverse
node packages/render3d/test/browser.mjs --render-suite=celia-warm11
node tools/qa/portrait11.mjs
```

The installed consumer suite exercises the shadow receiver. The cel unit test uses public materials. The original Keynote comparison requires authorized local files. The local review is `.artifacts/av157.html` with measurements in `.artifacts/av157-results.json`. Keep private models, captures and study tools out of npm and hosted demos.

## Archived inZOI/AION 2 research handoff (31 December 2026)

The 27-file original research set was preserved byte-for-byte at `D:\adoni\research-archive\inzoi-research`. Historical plan `23-maverick-implementation-plan.md` M0-M6: pin installed package and exact evidence; retest the four prior Avatarium requests; qualify rendering, cold/preparation stalls and playback/device scheduling; consider independent dye transition width only if measured need is not met by existing controls; verify packed package and consumer adoption. These are mapped to this record, [SPEC-1.1.0](../SPEC-1.1.0.md), [HANDOFF-120](../HANDOFF-120.md), [SPEC-1.3.0](../SPEC-1.3.0.md) and the current roadmap/patch evidence. Keep open failures and conditional improvements, not duplicate historic milestones; do not infer completion of consumer acceptance. Avatarium authoring work A1-A6 remains in its `docs/AUTHORING-GAPS.md`. No distinct Cinemo implementation was assigned by the original plans; it benefits through verified shared assets/engine APIs. Historical archive is local evidence and does not authorize distribution or publishing third-party fixtures.
