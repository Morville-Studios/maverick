# Maverick 0.15.0 engineering measurements

These are candidate checks. [MAV-147](../engineering/tasks/MAV-147.md) tracks release readiness. [Migration](../MAVERICK-015.md) covers feature flags, ownership, compatibility and rollback. All original applications are outside the test boundary. No private production renders, editor sessions or hardware acceptance are inferred.

## Reference

Published 0.14.0, 494171 bytes, integrity `sha512-B9H3quRoJahlVB1PNbvALtyhL2+5ylTR/brBzbLnSxGmUyrlIjutV3Kh8bEbCDcxv7aiHHv0OiM8KCrpZDP1KQ==`. Install its npm archive and Three.js 0.180.0 in .artifacts/m147/baseline, saving the npm pack JSON array as pack.json. Use the installed candidate archive in examples/spatial. Windows x64, Node 22.12, Edge 159, Ryzen 7 5700G. Report ANGLE D3D11 Radeon 0x1638 separately from ANGLE SwiftShader. No VRAM estimate or physical XR result.

## Avatarium fixtures

- M15-01, M15-02 and M15-04. The [synthetic 16-body rig](../../packages/render3d/test/idle-rig.mjs) has SHA256 AA86A1D1EAD2DC99BB0D07CD611B9896BEBAE9DD7C48AFEDBFE59B083E5C5118. Ten probes, 15 stopped joints, phase .31, four substeps and 32 iterations at 60 Hz. The published baseline reached only two consecutive quiet ticks and peak combined speeds .46958 and .46927 at ticks 600 and 1200. With rest enabled, the candidate slept at tick 335 through 1200. Peak qualifying displacement .274 mm. Median time for 240 reads across 100 repetitions was 3.549 ms for checkpoints and .0461 ms for motion summaries. The summary avoids 3840 body records. See [query, wake and replay controls](../../packages/render3d/test/rig-runtime.test.mjs). This proxy does not establish fit-specific settling. Seven separate Node imports on a warm disk gave median 35.46 ms for the runtime entry versus 197.13 ms for the prior production entry.
- M15-03. [Inspection and parity](../../packages/render3d/test/render-parity.js) measured center red at 100%, 25% and zero opacity. Material gave 234/75/22, live Cel 198/67/23, camera Cel 255/64/0. Subsequent and failed-draw restoration matched exactly. Programs stayed at 8/8/12 cumulative creations after warmup.
- M15-05. [Two-joint controls](../../packages/render3d/test/blend.test.mjs) covered both quaternion signs, mask, reordered inputs, independent clocks, loop extraction, endpoint and a .18 s fade at 60 Hz. 1465 synthetic reverse samples matched exactly between equivalent bindings. No claim of cross-sampler cache identity.
- M15-06. The [384 square probe fixture](../../packages/render3d/test/reflection-fixture.mjs) uses live and decoded spheres in a .2 m orthographic view with shadows off. The offscreen red card changed zero pixels without a probe. With the probe, 438 material pixels changed on both backends. The red centroid moved from x 221.63 to 161.37 when the card reversed. Cel changed 466 pixels on AMD and 468 on SwiftShader. A missing live surface role found during integration was corrected. One and ten receivers used one additional 64px cube texture, 98304 estimated RGBA8 bytes before depth. Refresh added six passes, reuse added none. GPU timing was unavailable on software.
- M15-07. [Shader diagnostics](../../packages/render3d/test/cel-diagnostics.js) used 1320 by 860 Rowan at 25% walk with FOV .8. On SwiftShader 22 material, 20 Cel and 13 optics links per version gave no warnings. Same raw images before and after explicit level-zero lens taps. On AMD D3D11, the same diagnostic with --baseline reproduced five X3595 warnings at (127,12-86) in optics. The candidate emitted zero. Link counts and all five readback hashes matched, including optics SHA256 cb552c26f67ff56de3ed2a538cfc54c86b8009a2cebc2409c607e2b22c53c57f. Run node tools/qa/browser-production-scale.mjs --diagnostics with and without --baseline.
- M15-09. [Clock test](../../test/audio-buses.test.ts) used a synthetic clock, scheduled at 2.06 from 2 seconds and observed .5 source seconds at 2.31 at double rate. Cancellation and completion were independent. Actual speaker latency and speech sync require authorized audio and operator review.

## Cinemo fixtures

- C15-01 and C15-02. Edge SwiftShader, 640 by 360, FOV .8, (0,0,3) to origin. Synthetic animated GLB SHA256 f1f6c6e58e78057462d9ad9cbe420bb1fc5492bb323fb235f8d9ba8aa3d4dda3. On 0.14.0 coplanar 2/6/12/2 actors differed on 4908/11292/16784/4908 pixels. Frame 61 at 24 fps, two samples, 180 degrees, seed 12 differed on 5136 pixels, 10274 channels, maximum 204 at (264,115). Smoke layers with seeds 12/13 starting at 0/.5 s differed on reverse seek to 2.525 s by 32161 pixels, 64322 channels, maximum 195 at (330,167). The isolated candidate matched in all 36 comparisons with six emitters created and disposed across three traversal orders.
- C15-03 and C15-04. [Camera preparation](../../packages/render3d/test/bank-ready.mjs) and [registration](../../packages/render3d/test/clip-order.test.mjs) cover direct and prepared openings, aborted decode, shader polling, retries, clip order and actor restoration. A 192 by 96 Cel and Anime pair matched direct pixels and pose. Eight draws, eight cold links and zero additional warm links. Five textures and three geometries remained after retries. Driver compilation can still block without asynchronous linking.

## Scalability stages

1. [Recovery](../../packages/render3d/test/recovery.mjs) exercised ten losses, five during delayed decode, with identical recovered image and hit. Four draws, four geometries and two textures remained stable in the isolated software run.
2. [Bounds](../../packages/render3d/test/animated-bounds.js) matched 22 image pairs across motion, hair, grouped instances, partial visibility, shadows, divergent panels and simulated eye positions. Offscreen skinned draws fell from one to zero and stale revisions restored one. A 300-position control submitted 94 with an envelope and 64 with dynamic scanning, matching 64 required by the oracle. Median checks took .0027 and .0847 ms respectively. Use authored conservative envelopes when known. Leave all-visible scenes on their existing path.
3. [Detail selection](../../packages/render3d/test/crowd.test.mjs) held the hysteresis band for 300 frames and crossed both ways with one transition per boundary. Two streaming peers shared ten requests over ten switches and released all leases. Switches are atomic with no extra crossfade draw.
4. [Static query comparison](../../packages/render3d/test/static-chunks-benchmark.mjs) measured scan / SpatialHash / cells in ms. Office 15 items .000136 / .001802 / .003444, Town 578 items .005420 / .017968 / .022110, two layers of 512 Office copies 7680 items .050167 / .004855 / .003655. The large index cost 11.958 ms to build and broke even against scanning after about 258 queries. No membership differences or late requests under exact one-step prediction and immediate simulated loading. Occlusion needed savings above .0042 ms per rejection in a 200-target control. Keep small scenes and uncertain blockers on the default path.
5. The seeded 240-tick replay compared exact per-tick state across all four profiles and visible, hidden and alternating cameras. Inputs, root travel, triggers, target and projectile motion matched with 240/0/120 cosmetic tickets.
6. [Texture selection](../../packages/render3d/test/texture-budget.test.mjs) counts all mips, including partial compressed blocks. The 8 square RGBA8 control required 340 bytes vs 112 in BC3. A forced 4px limit selected the 28-byte smaller fallback. These are layout estimates. No decoder was added.
7. [Preview checks](../../packages/render3d/test/preview-capture.mjs) observed two Performance lamps with a required 256px map and distant optional shadow disabled. Balanced and final output used three lamps and 512/256px maps. Cut refresh added six probe passes.
8. Auto and fixed preview produced the same six independent 128 by 96 capture hashes at 24 fps with cancellation and resume from index 3. First SHA256 9581031479800b607ddbe073283a939c4ceeb2ccee6dcd776d64ed7f89cf7248, last 6e3dd03d14423b4ab4a1bee4eddebad99b9d5dfcb91c427b051222716af2b0f5. See [threshold and lock checks](../../packages/render3d/test/quality.test.mjs).


## Archive and startup evidence

The sustained benchmark used the pre-review archive on the Windows workstation, 516835 bytes, integrity `sha512-wnDiLPKU6aYCyUI4FNTRFbE5XMKoVlC71I2hupbrt07sN9ehUqwwDKn0JwQr/fAupYMAfirreokmip/yZfUaOw==`. Repack after changing public docs or source. This is local evidence only.

The final review corrected vertical-camera orientation in picking and crowd projection. The rebuilt 0.15.0 archive weighed 516967 bytes with integrity `sha512-H3qKuRy+Qzwfe0dIuNjErLzrZuPi4z2JYZqAatJVBIdZajtPe2iX+lVMChYNvl1EgnYxUP8d63e4EKUSnMGy+A==`. The [camera regression](../../packages/render3d/test/camera-basis.test.mjs) compares perspective and orthographic views at both poles against Three.js. Both public entries also passed in the installed archive. The 42 sustained timing cells in this report refer to the earlier archive. The final worker check found 14 modules, 85750 source bytes and 27312 gzip bytes, with zero Three.js modules.

Run `node tools/qa/npm-isolation.mjs examples/spatial .artifacts/m147/modules-015.json` after the archive install. Headless Edge 159 software renderer and isolated Vite builds. Values are gzip bytes for unminified modules, excluding the web page. Fetched counts describe the controlled boot route. The 0.14.0 sprite and isometric controls use Game. The candidate uses /screen. The final row compares the unchanged Game import.

| Scene | 0.14.0 emitted / fetched | 0.15.0 emitted / fetched |
| --- | --- | --- |
| Sprite | 433270 / 409507 | 226980 / 226980 |
| Isometric | 433269 / 409506 | 227100 / 227100 |
| 3D | 311500 / 287737 | 314561 / 290801 |
| Mixed | 433399 / 409636 | 437209 / 413449 |
| Simulated XR | 477119 / 453349 | 480938 / 457187 |
| Full Game sprite | 433270 / 409507 | 437084 / 413324 |

All paths created one display context. Screen-only builds avoid actor and model loading code. Mixed and full Game retain 3D capability. The full viewport includes the new reflection, material and visibility paths even when those options are disabled. The 3D increase is about 3 KB compressed. The URL worker resolved 14 runtime physics modules without DOM or Three.js. Installed Node worker inspection counted 85203 source bytes and 27098 gzip bytes for the same entry.

## M15-08 and C15-05

The walker control uses `node tools/qa/browser-production-scale.mjs --walkers`, adding `--baseline` for the published version and `--shared-materials` for sharing. Use default, shared, shared, default. At 480 by 600, FOV .65, camera (0,.99,3.2) facing (0,.99,0), stagger twelve mixed walkers by 1/60 s each. Five warmups and 20 paced callbacks, with synchronous readback outside the paced loop. Each run also loads and unloads ten times. Rowan SHA256 34f2d285638af10a3776d51e6de5f43156d603222d86e63d2bcfef96eff5de66, Amara daa5819fe5dc3f5e4af326bf44b06a4957115f311d105729841a0210125a6e92. D3D11 on the reference machine. The four baseline median intervals were 9.6/8.3/8.3/8.3 ms and maximum submissions 11.7/8.7/7.7/9.7 ms. No 433 ms spike observed in these trials. Each run made 312 draws and the final frame hash was 9f600ee45177a875ddc651cb28317be6049b29c2033ccbfdeab0fb5011b6e59a. These short runs cannot certify sustained performance.


AMD exposed 16384px texture, cube and renderbuffer limits, eight samples, 16 attributes and 16 vertex texture units, float targets, parallel compilation and a GPU timer. Shader stall duration was unavailable. Local source payload was 36722864 bytes per pair. The first draw took 3274–3873 ms on the reference and 2618–2946 ms on the candidate. Median subsequent draws after reload ranged from 658–855 and 621–695 ms respectively across four sessions. Candidate geometry and RGBA8 texture estimates were 7414184 and 371195904 bytes. Separate sessions limit attribution.

All four candidate runs matched the reference image after the load cycles. Median callbacks were 16.6/16.7/17.6/17.5 ms, maximum CPU submissions 6.7/7.5/6.1/7.2 ms. Each frame used one pass, 312 draws, 647688 triangles, 48 geometries, 61 textures and 16 programs. The early reference callback advantage did not repeat in the separate timing control below. Its cause remains open.

Twenty valid timer queries per configuration after pacing on AMD yielded these GPU results in ms.

| Version | Materials | GPU median | GPU p95 | Callback median |
|---|---|---:|---:|---:|
| 0.14 | default | 3.12 | 3.89 | 18 |
| 0.15 | default | 2.67 | 3.73 | 17.8 |
| 0.14 | shared | 2.48 | 3.01 | 17.6 |
| 0.15 | shared | 3.40 | 3.99 | 17.3 |

The small shared GPU sample was slower than baseline. Keep sharing optional. No general GPU improvement established.

## Sustained desktop control

Run `node tools/qa/compare-runtime-015.mjs sustained`. [Per-run measurements](production-015.json) cover six serial candidate runs in default/shared/shared/default/default/shared order at 1920 × 1080, ratio 1. Five warmups, 30 synchronous samples, then at least 60 seconds paced per reported cell. Mixed alternates Rowan and Amara starting with Rowan. Repeated uses Rowan. Each actor has an independent idle phase at (sample + actor index) / 24 seconds. Final synchronous hashes matched across the six runs for each scene. No continuous timed frame readback.

Values in ms are medians of the three run statistics except worst, the largest interval across all three. Counts sum intervals above 1000/60 ms and total callbacks. Physical presentations were unavailable. CPU covers submission.

| Actors | Materials | p50 | p95 | p99 | Worst | CPU p50 | Over 16.67 ms / callbacks | Draws | Triangles |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 mixed | default | 17.6 | 18.1 | 18.5 | 41.7 | 0.6 | 10139 / 10300 | 26 | 56776 |
| 1 mixed | shared | 17.6 | 18.1 | 18.5 | 19.1 | 0.6 | 10200 / 10233 | 26 | 56776 |
| 12 mixed | default | 17.6 | 18.1 | 18.6 | 23.9 | 3.8 | 10165 / 10231 | 312 | 647688 |
| 12 mixed | shared | 17.6 | 18.1 | 18.5 | 932.8 | 4 | 8735 / 11634 | 312 | 647688 |
| 50 mixed | default | 17.8 | 21.6 | 24.8 | 216.4 | 16.6 | 9237 / 9706 | 1300 | 2698700 |
| 50 mixed | shared | 17.6 | 19.4 | 21.4 | 30.8 | 14.6 | 7234 / 10861 | 1300 | 2698700 |
| 200 mixed | default | 65.2 | 70.9 | 75.2 | 245.2 | 64.8 | 2734 / 2734 | 5200 | 10794800 |
| 200 mixed | shared | 56.9 | 63.5 | 69.5 | 96.8 | 56.5 | 3273 / 3273 | 5200 | 10794800 |
| 12 repeated | default | 17.6 | 18.1 | 18.6 | 29.7 | 3.6 | 10175 / 10211 | 312 | 681312 |
| 12 repeated | shared | 17.6 | 18.1 | 18.5 | 21.3 | 3.1 | 6801 / 13998 | 312 | 681312 |
| 50 repeated | default | 17.7 | 20 | 22.6 | 28.9 | 16.2 | 9458 / 9755 | 1300 | 2838800 |
| 50 repeated | shared | 17.6 | 18.3 | 21 | 232.3 | 13.3 | 7067 / 11014 | 1300 | 2838800 |
| 200 repeated | default | 66.6 | 76.2 | 81 | 107.1 | 66.2 | 2617 / 2617 | 5200 | 11355200 |
| 200 repeated | shared | 56.7 | 62.4 | 67 | 99.4 | 56.3 | 3180 / 3180 | 5200 | 11355200 |

**No cell met the 16.67 ms p95 target.** Sharing reduced median submission cost for large crowds while retaining 5200 draws at 200 actors. One pass, 14 programs for Rowan alone or 16 for both models, no new warm programs. Keep the existing default. Prefer cheaper supplied tiers before adding more full-detail actors.

The 932.8 ms shared 12-actor callback took 3.6 ms of CPU submission (run 1, sample 1891). A 232.3 ms repeated 50-actor shared interval took 11.3 ms of submission. Run 4 with 200 mixed actors and default materials reached 245.2 ms with 244.7 ms submission. These controls did not reproduce a shared 433 ms submission. The source of long delays remains undetermined.

## Additional controls

The [contact precision test](../../packages/render3d/test/contact-precision.test.mjs) covers 1873920 synthetic cells and 354288 queries. The rounded-centimetre comparison differed by up to 72.17 mm from Float32. Consumer data and production fit remain outside this test.

Portal checks exercised all five exports, simulated XR recovery and Office profile selection, focus, input bounds and manual restoration. Physical XR, other device classes, operator inspection, authored optimized variants and speech synchronization remain unverified.

Run `node tools/qa/browser-production-scale.mjs --tiers` for packed camera preparation with an explicit walk order and a separate crowd control. The GPU submitted 70400 triangles in one draw for 200 skinned spheres. Matching phases reduced pose samples from 200 to one. Both paths uploaded 25600 bytes of float data for matrices and palettes. Supplied sprites drew 400 triangles in one draw with zero float texture bytes. A one-triangle control instead increased from 200 to 400 triangles. Use sprites only when the source costs more and the artwork holds up. This isolates submission cost. Avatarium owns production variant fidelity.

To compare walkers run `node tools/qa/compare-runtime-015.mjs walkers`. Both comparison modes reuse local observations keyed by package integrity and sharing in .artifacts/m147. Use a fresh measurement directory for another device or browser.
