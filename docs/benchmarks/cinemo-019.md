# Cinemo follow-up against published 0.18.1

[Candidate guide](../MAVERICK-019.md) · [Consolidated evidence](evidence-019.md) · [Measurements](cinemo-019.json)

Cinemo's updated handoff confirms that the 0.17.0 defect survived 0.18.1. Reviewed the original clip at 00:06, the full 0.18.1 tour at 05:26 and the 0.18.1 indirect and cel stills. Both videos show the same arcs and bright dots. The authored cel comparison shows brown hair in the right-hand image. Preserve authoredCel as an opt-in for existing scenes. No change to saved looks or production assets. The controls below use Maverick fixtures, without importing the film.

## Current verification

Use the [release report](evidence-019.md) for the current archive and checks. The [expanded candidate](extension-019.json) recorded 18.9/20.8 ms p95/p99 for the combined tabletop run, then passed three isolated runs at 8.7/9.5, 8.5/8.6 and 10.6/13.8 ms. These desktop measurements do not predict a specific film's rendering time.

## Performance follow-up before the ten-engine extension

[Raw measurements](performance-019.json) supersede the historical M02 and M03 timings below. Run `node tools/qa/performance019.mjs <installed-0.18.1> <installed-1.0.0>` from the checkout with the two installed package directories. Each trial opens a fresh browser. Each version gets three samples per lighting configuration, in ABBAAB order. The nearest-rank p95 is the maximum of three. Treat this as a local comparison.

| First viewport | Cold median / p95, ms | Warm median / p95, ms | Programs |
|---|---:|---:|---:|
| 0.18.1 with shadows | 1946.6 / 1961.6 | 21.7 / 27.4 | 17 |
| 0.19.0 with shadows | 876.2 / 931.7 | 13.4 / 20.9 | 6 |
| 0.18.1 without shadows | 959.1 / 1247.0 | 19.1 / 19.7 | 9 |
| 0.19.0 without shadows | 781.5 / 960.3 | 12.0 / 16.4 | 4 |

Both first-image hashes matched the reference with zero channel difference between rendering paths. The CPU resolves small position-only morph sets before skinning. This increased shadowed median setup from 14 to 27 ms and texture upload rose from 246 to 292 ms. Shader linking finishes before upload to avoid driver stalls. The median presentation stage fell from 1141 to 322 ms. Total time includes readback on cold runs. All cameras, materials and shadow settings stayed fixed. See [eligibility and rollback](../engineering/ACTORS-019.md).

| 24 animated actors | CPU median, ms | GPU median, ms | Draw calls |
|---|---:|---:|---:|
| Isolated first | 27.2 → 10.8 | 21.50 → 8.47 | 1152 → 48 |
| Grouped first | 25.0 → 10.3 | 20.03 → 8.81 | 1152 → 48 |

The tiny unshadowed second viewport is a separate tradeoff. With batching explicitly enabled the new path compiled 26 programs and took 1522.4 ms cold versus the previous isolated fallback at 342.1 ms. Warm preparation fell from 15.8 to 8.1 ms. Keep the default for brief appearances. The first viewport results above cover default preparation and include cold readback.

The layered batch reads three full-precision texels per affine joint. Both orders improved across two panels. The driver resolved 47 GPU queries per path. Shadowed panels correctly used the isolated path in both panels. Disable batchActorSkins to return to individual submissions.

The pre-extension archive passed the moving 1080p tabletop at 15.1 ms p95 and 19.0 ms p99 over 120 browser intervals. Limits remain 16.67 and 25 ms. Idle measured 9.3 and 9.5 ms. GPU time measured 10.71 and 11.34 ms. An earlier loaded run missed p95 at 21.2 ms with an idle p95 of 16.6 ms. Both results are retained. Desktop pacing depends on browser scheduling. No idle time was deducted. The original PICO 4 requires its own device run.

The first optimized build changed five distinct Celia reflection images. Explicit probe contributors now keep native deformation across all passes. The six reference frames matched exactly in the final check. The 12 realistic, cel and anime images also matched. Keep human visual review separate.

## M01 · Indirect light, earlier measurements

Matched 1920 × 1080 WebGL2 controls on Edge 159, AMD Ryzen 7 5700G Radeon. The camera, emissive sphere, tabletop and three lights stay fixed. The metric measures local discontinuities in the added red channel on the tabletop. Lower values mean fewer isolated highlights. Requiring a warm red-minus-blue contribution prevents simply turning off the effect.

| Samples and gain | 0.18.1 peak | 0.19 peak | Warm contribution before → after |
|---|---:|---:|---:|
| 48 × 4 | [36.25](bounce-0181-tour.png) | [2.50](bounce-019-tour.png) | 23.17 → 23.05 |
| 128 × 4 | [37.25](bounce-0181-dense.png) | [1.75](bounce-019-dense.png) | 24.28 → 23.01 |
| 128 × 1 | 25.00 | 1.50 | 6.67 → 6.23 |

Direct RGBA hashes matched. The candidate checks moving geometry, camera movement, panel isolation and a repeat after a cut. In the paired run GPU p95 fell from 12.23 to 6.95 ms. Browser interval p95 was 17.0 and 16.8 ms respectively. Both missed 16.67 ms in this run. The earlier 8.7 ms candidate observation remains in the [original evidence](candidate-019.json). The earlier archive reproduced the same images. In a separate 120-sample control the browser without drawing measured 17.1 ms p95, the moving scene 16.8 ms and GPU work 7.41 ms. The idle interval itself exceeded the target. No time was subtracted. Keep the target unchanged. See [lighting behavior](../engineering/LIGHTING-019.md). Cinemo owns review of the combined bloom shot.

## M02 · First complete frame, earlier candidate

[Raw runs](candidate-019.json), shadowPreparation, first viewport in each fresh profile, two cameras and four layered rigs at 640 × 360. Values in ms show median / nearest-rank p95. With three trials per version p95 is the observed maximum. Drivers and browser caches vary. Readback is included only for cold samples. Summaries are per column.

| Stage | 0.18.1 cold | Candidate cold | 0.18.1 warm | Candidate warm |
|---|---:|---:|---:|---:|
| Setup | 14.7 / 21.1 | 14.2 / 22.7 | 0.8 / 0.9 | 1.0 / 1.3 |
| Compile | 23.2 / 38.6 | 24.5 / 36.2 | 3.8 / 4.4 | 4.2 / 4.6 |
| Remaining link wait | 212.6 / 239.4 | 4.9 / 5.8 | 9.0 / 9.4 | 5.1 / 5.4 |
| Texture stage | 237.0 / 273.0 | 381.2 / 395.7 | 0.7 / 0.8 | 0.8 / 1.9 |
| Presentation submission | 984.1 / 984.9 | 975.6 / 1371.0 | 8.8 / 11.1 | 8.5 / 15.1 |
| Readback | 61.2 / 70.0 | 81.6 / 91.3 | — | — |
| Total | 1532.3 / 1613.6 | 1493.1 / 1877.4 | 22.9 / 26.1 | 19.9 / 27.3 |

The earlier candidate overlapped shader linking with texture upload. First images matched. Medians improved but worst observed preparation and texture stage costs rose. This does not establish a reliable cold-start speedup. Keep asynchronous preparation and cancellation. The GPU samples describe subsequent draws, not first-frame scanout. Do not compare these totals to Cinemo's host-inclusive timings.

## M03 · Independent actors, earlier candidate

Use [batch diagnostics](../engineering/ACTORS-019.md) to distinguish actual grouping from shadow and material fallback. A new frame object is required when animation changes. The earlier four-actor fixture reused a frame object while changing a clock. Its first preparation results stand, but discard its later draw timings for moving actors. The revised fixture verifies image changes over time. The [order test](../../packages/render3d/test/render-batch-order19.mjs) measures both execution orders, 24 Rowan rigs with changing poses and tints, two panels at 960 × 540, 12 warmups and 48 measured frames per path. Keep isolated drawing as the default. Recheck actual project materials before opting in.

| Order | Isolated → grouped CPU median | Isolated → grouped GPU median |
|---|---:|---:|
| Isolated first | 18.7 → 6.1 ms | 16.11 → 15.06 ms |
| Grouped first | 17.0 → 6.2 ms | 15.06 → 15.32 ms |

The installed candidate recorded two submissions and 48 instances across the two panels, 1,152 → 48 draw calls and 47 resolved GPU timings per path. CPU improvement held in both orders. GPU improvement did not. Enabling shadows recorded two shadow fallbacks with zero batch submissions. The independent image check found zero byte difference. Existing attachment and transparency coverage includes the separate seven-pass skin suite.

## M04–M10 · Integration

| ID | Maverick result and migration |
|---|---|
| M04 | Use SoundMixer.connectOutput on a caller-owned stereo destination. Left and right reached 0.3500 on their respective channels and center reached 0.2475 on both. Gain, rotation, distance, repeated attach and detach passed. Replace capture interception after verifying the recording path. |
| M05 | Decode the [seven pass formats](../engineering/CAPTURE-019.md). Preserve Cinemo's packing and encoder. |
| M06 | Use bank.inspect to replace lens conversion for the evaluated panel. Maximum mark centroid error 0.119 display pixels rounded up over 12 panels. The existing conservative box extent error of 1.677 pixels is a different measurement. Test occlusion separately. |
| M07 | Supply a [sampled skin or joint proxy](../engineering/PHYSICS-019.md). A 20 mm probe centered on a sampled vertex measured 20 mm penetration. The moving rig changed clearance and a reverse seek restored the contact. The moving-plane sweep meets the probe at 0.45 s. Preserve authored support marks. |
| M08 | Use constrainLimb3D and evaluatePose3D with timed weights, orientation, pole and limits. Check the remaining error. Leave baked grip channels alone. |
| M09 | Inspect the [channel writers](../engineering/ACTORS-019.md). The masked accent contributes 0.14 to the hand and no positive weight outside it. Diagnostics preserve both actors' sampled poses. |
| M10 | Keep absolute samples, bank.reference and bank.resetHistory on cuts. Eight reordered comparisons matched. Cinemo retains queue recovery, editing, narration, recording and final production. |

For rollback restore the previous package and lock together with the matching consumer code. Keep render caches separate across versions. No downstream implementation is automatically safe to remove.
