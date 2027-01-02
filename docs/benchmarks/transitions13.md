# Display preparation and return to gameplay

**Keep the defaults.** Preparing direct cel looks stopped the extra 13 compilations, but the complete transition did not get faster in both orders. Games that already use look hints can keep them. Measure the actual shot sequence before enabling character preparation.

## Matched controls

On 29 December 2026, compare published 1.2.1 and the [1.3.0 comparison archive](../engineering/tasks/MAV-164.md#measurement-record) in fresh Edge 159.0.4402.78 processes. WebGL2, ANGLE D3D11 on Radeon 1638, Three.js 0.180.0, studio materials, 1920 × 1080, pixel ratio 1. The approved GLB had SHA-256 `ca61682cec472b61fd2e19d47b787d319775d1e60f350d06af4ba8749fb9d326`. The timed fixture had SHA-256 `880f7c1ef03ce7e5bd7e93e2a7267c63f0ed3609c06ba588ef58c3574048cc57`. The asset and production fixture stay outside the package. Test the public path independently with the [camera regression](../../packages/render3d/test/render-character-passes12.mjs).

1. Load the actor once. Prepare and render the opening view with a 35° vertical field of view and a directional shadow map of 512 pixels per side. Use the same ambient intensity 1 and sun intensity 2. Finish the opening draw before measuring the bank.
2. Prepare and draw realistic, cel, anime and realistic panels, in that sequence every time. Reset history on cuts. Sample the same four poses and camera positions. Record beauty, alpha, depth, normals, object ID, metadata, shadow, motion and two-sample exposure for each panel. Close the bank, resume gameplay and include the first callback. Separately compare shadows off, default light, focused shadow and removed focus.
3. After the reference captures, run 60 seconds of moving gameplay. Measure browser intervals, synchronous submission and asynchronous GPU time separately. Keep the order of the four configurations below, then reverse it. Alternate package order each round. Run five pairs per order.

## Results

Each row shows 1.2.1 → 1.3.0. Times are milliseconds. With five independent launches per arm, nearest-rank p95 is the largest of the five. Cold includes opening preparation through return after the bank. Transition starts at bank creation. Warm is the worst per-run p95 callback interval. See [all 80 results](transitions13.csv) for individual distributions, memory estimates and missing samples.

| Order | Options | Cold p95 | Transition p95 | Warm p95 |
| --- | --- | --- | --- | --- |
| Forward | Ordinary | 15983.6 → 15495.4 | 10867.7 → 10677.9 | 18.6 → 18.5 |
| Forward | Hints | 15905.9 → 15343.8 | 10880.1 → 10026.7 | 18.6 → 18.5 |
| Forward | Character passes | 13623.5 → 12854.2 | 12067.8 → 11761.0 | 18.4 → 18.5 |
| Forward | Both | 13820.3 → 14821.0 | 12561.6 → 13196.9 | 18.5 → 18.5 |
| Reverse | Ordinary | 14972.0 → 15927.8 | 10058.2 → 10730.9 | 18.4 → 18.4 |
| Reverse | Hints | 15898.3 → 16258.3 | 10531.5 → 10912.7 | 18.5 → 18.6 |
| Reverse | Character passes | 13151.2 → 12672.3 | 11649.3 → 11507.7 | 18.3 → 18.5 |
| Reverse | Both | 14378.6 → 13360.3 | 12947.2 → 12042.9 | 18.4 → 18.4 |

All 80 runs matched the same 40 reference digests. Of 276,498 warm intervals, six had no resolved GPU sample. Peak observed JavaScript heap was 629,327,493 → 629,506,925 bytes, including readback arrays. Scene geometry was 27,149,212 bytes and estimated base texture storage was 106,168,320 bytes. Driver allocations, actual scanout and background workload remain unmeasured.

Without hints both packages added 38 opening programs, followed by 0, 13, 3 and 0 for the panels. With hints, 1.2.1 added 38, 16, 13, 0 and 0. The candidate added 38, 16, 0, 0 and 0. The sampled peak with hints fell from 107 to 94. Disabling intermediate captures also reproduced the old extra 13. The mismatch came from preparing the linear offscreen variant for a direct display panel. Preserve the absence of optical settings when preparing a direct panel. Explicit optical settings still use their own target. Different light, coverage, shadow, transmission and data passes can legitimately need distinct programs.

None of the four configurations met the full adoption rule across both orders. Keep the correctness fix and existing opt-ins. No broad timing, visual approval or hardware qualification is inferred.

## Shutter integration control · 30 December 2026

R13-02. Archive b1a1959d, Three.js 0.180.0. The original RTX 3060 D3D11 forward ordinary run measured 9,956.6 ms through resumed gameplay including 5,269.4, 1,037.7, 1,065.2 and 1,046.7 ms of capture. Keep this separate from the historical Radeon timings above. The camera bank passes RGBA8 readbacks through accumulate, which decodes each channel repeatedly. The same [integration routine](../../packages/render3d/src/cinematic/capture.js) already offers bounded exact-key transfer tables for offline export. Test that existing path only on beauty bytes owned by the camera bank. Keep alpha linear, accumulate in Float32 in the original order and preserve the [Uint8ClampedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Uint8ClampedArray) rounding. Keep plain accumulate as a general-purpose reference, including caller-supplied numerical inputs.

A bank-local table costs 149,504 bytes on first exposure, with no retained frame buffers. Clear its reference on disposal. Consume no extra memory for games that never call expose. The installed [Three.js SSAA example](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/postprocessing/SSAARenderPass.js) controls jitter and weights itself. It cannot preserve arbitrary caller-sampled scenes and synchronous RGBA bytes without a separate implementation. A different renderer, worker transport, Rust or WASM would change more than color conversion. Keep the established dependency and compare the two existing paths first. No native toolchain or licensing change. Keep the old bank call as rollback.

Freeze the original asset, 1080p fixture, order, program count and all 40 comparisons above. Check a two-sample 1080p byte grid and high-variation input against uncached integration before timing. For the end-to-end test require lower cold p95, no regression in total transition or warm p95 in both orders, five alternating pairs and at least 60 s gameplay per arm. Keep the no-hints configuration and prepared configurations separate. Do not infer a warm speedup from an export-only change. Preserve the old failing series.

### RTX 3060 results

Six alternating 1080p two-sample CPU comparisons produced identical bytes. The repeated pattern took 1,047–1,332 ms uncached and 94–115 ms cached. High variation took 1,391–1,439 and 490–514 ms respectively. These controls isolate conversion. They exclude rendering.

The [120 completed launches](shutter13.csv) use the matched controls above on RTX 3060 D3D11. R is published 1.2.1, A is b1a1959d and B is 8fb9550d. Alternate A/B/R and R/B/A between rounds. Each cell reports R → A → B in milliseconds. Use the same nearest-rank method and per-run warm interval definition as above.

| Order | Options | Cold p95 | Transition p95 | Warm p95 |
| --- | --- | --- | --- | --- |
| Forward | Ordinary | 14677.2 → 13969.7 → 12513.9 | 9998.8 → 9956.6 → 8018.5 | 10.2 → 10.2 → 10.1 |
| Forward | Hints | 16482.5 → 14162.3 → 13110 | 11066.8 → 9912.9 → 8556.6 | 10.1 → 10.1 → 10.1 |
| Forward | Prepared only | 13490.4 → 13888.8 → 12054.2 | 12368 → 12661.7 → 10657.2 | 10.2 → 10.2 → 10.2 |
| Forward | Prepared and hints | 13925.8 → 12582 → 12072.6 | 12504.3 → 11476.6 → 10607.8 | 10.2 → 10.1 → 10.2 |
| Reverse | Ordinary | 17394.6 → 15281.2 → 14050.8 | 11475.5 → 10706.8 → 8989.3 | 10.2 → 10.2 → 10.2 |
| Reverse | Hints | 16890.7 → 15740.8 → 13135.4 | 11098.1 → 11344.9 → 8507.5 | 10.2 → 10.2 → 10.2 |
| Reverse | Prepared only | 13677 → 13197.5 → 10917.4 | 12461.7 → 12049.1 → 9836 | 10.2 → 10.2 → 10.2 |
| Reverse | Prepared and hints | 13220.6 → 14217.3 → 11346.9 | 12137.8 → 12969.4 → 10070.9 | 10.2 → 10.2 → 10.2 |

All eight timing comparisons pass against R. Seven pass against A. Forward prepared with hints misses against A by 0.1 ms warm. Sampled peak heap R/A/B was 629,209,772 / 629,385,896 / 621,295,195 bytes and peak programs 107 / 94 / 94. All three reported the same geometry and texture totals. Preserve defaults and withhold a blanket preparation recommendation.

Six additional attempts failed exact focus removal before gameplay sampling. B failed round 1 reverse hints and round 2 forward ordinary. R failed round 3 forward prepared only, round 4 forward prepared, round 4 reverse hints and round 5 forward hints. The table uses fresh completed attempts. These failures remain open.

CSV diffA and diffR list differing output names against the matching round, order and mode. diffOwnFirst uses that arm and mode's first forward run. B vs R matched 1,418 of 1,600 hashes. The four shadow passes differed 160 times, anime beauty 12 times and anime exposure 10 times. Repeating R alone also changed those outputs. A varied on those and the last realistic beauty. On the same RTX using ANGLE Vulkan for an untimed control, all 16 B exposures matched R. Default and restored light differed from R in three B configurations and two A configurations, although removal restored the initial pixels within each launch. Exact cross-launch parity remains open. Keep [browser repeatability](repeat13.md) separate from transfer arithmetic.

### Same-input checks

On the installed B bank, intercept only the return of each beauty capture during exposure. Copy the two RGBA8 readbacks in order, then feed those exact arrays to the public uncached accumulate function. Compare every channel against the completed exposure. All 16 outputs across the four configurations matched, 8,294,400 bytes each. Do not time this diagnostic.

Separately, capture ordinary mode twice in fresh Edge processes on D3D11. Comparing the two B launches in panel order gave 606, 897, 1,192 and 527 changed shadow pixels of 2,073,600 per image, with maximum changes of 8, 9, 12 and 12 byte levels. At (869,464) the first panel changed from 44 to 45. Against the same B reference, A differed on 603, 990, 1,252 and 582 pixels and R on 602, 928, 1,193 and 639. Anime beauty, anime exposure, default light and restored light matched in these diagnostic launches. This isolates a repeatability issue in shadow capture independently of color integration. It does not establish the root cause or override the failures in the timed runs.

### Shadow controls on B

Use two fresh ordinary launches per control on the same D3D11 fixture. First request a single-sample WebGL2 context before viewport creation and confirm antialias false. Separately retain antialias true and temporarily disable blending only around draw calls within the shadow pass, restoring the original state after every draw. Compare each control with itself and the original B reference.

| Control | Repeat shadow differences, four panels | Pixels changed from original by panel | Maximum byte change |
| --- | --- | --- | --- |
| Single sample | 0 | 45,808 / 51,035 / 58,223 / 45,830 | 184 |
| No shadow blending | 0 | 155,793 / 134,440 / 163,426 / 155,791 | 255 |

Reject both as fixes. Each made shadow bytes repeatable in this pair at an unacceptable cost to the output. The single-sample pair also changed two anime beauty pixels and one exposure pixel by one level. The no-blend pair changed four anime beauty pixels by one level. The evidence implicates blended multisample shadow draws in this case. It does not isolate every beauty discrepancy. Neither diagnostic runs in the engine. Preserve normal rendering, alpha, shadows and the separate offline option.

### Four-position shadow diagnostic

The installed offline API exports beauty only. This diagnostic used ordinary bank shadow readbacks on a fresh single-sample canvas. Preserve the same four poses and add each of the four [offline offsets](../../packages/render3d/src/cinematic/offline.js) to the panel jitter. Sum the shadow mask bytes in Uint16 and round once after dividing by four. Masks represent linear coverage. Repeat with the vertical component negated. Compare against the same ordinary B reference above. Test each 64 × 64 window starting on a 32-pixel grid that fits entirely inside the image. These extra stress regions supplement the required protected regions. Values below are maxima across panels and windows. Each metric can peak in a different window.

| Capture | Worst window mean error in byte levels | Worst window above 12 levels |
| --- | ---: | ---: |
| Published R, ordinary | 0.04273 | 0% |
| Previous A, ordinary | 0.05542 | 0% |
| Repeated B, ordinary | 0.04346 | 0.04883% |
| Four positions | 4.93335 | 13.47657% |
| Four positions, inverted vertical offset | 2.10425 | 2.51465% |

For the inverted offsets the largest full-frame mean error was 0.07307 and at most 0.03555% of pixels exceeded 12 levels. All 16 shadow hashes across reverse-order configurations matched the inverted ordinary reference. The anime panel window starting at (832,960) still had 103 of 4,096 pixels above 12 levels. Ordinary B varied by up to 14 levels in this follow-up, with at most two such outliers per window. None of the ordinary runs gave exact shadow repetition. Anime beauty, exposure and both light controls matched B in these three ordinary launches.

Keep ordinary shadow capture. Neither four-position alternative preserves local detail well enough. The isolated tests changed only shadow sampling and do not qualify full offline export, performance or production visuals. Revisit the ordinary case with the [standalone graphics reproduction](repeat13.md#browser-only-repeatability-control) on a different browser or driver revision.

### Installed Chromium and Radeon control

On 30 December 2026, the installed Chromium 161.0.8219.4 and 148.0.7778.96 test browsers both selected AMD Radeon 0x1638 through ANGLE D3D11. Both matched 40/40 output hashes between two fresh ordinary launches of B. This changes browser and adapter together relative to Edge on RTX. It cannot isolate a browser revision or driver cause.

Expand the 161 control to all four configurations for R, A and B. Keep the original 1080p asset, camera sequence, AA, blending, focus removal assertion and all 40 outputs. Use fresh browser processes. Omit the subsequent 60 s gameplay loop for this image-only control. Compare each set to B ordinary, including shadow, anime beauty, exposure and both lighting checks. Reuse the initial two B ordinary observations. Run R and A in forward order, finish B in forward then reverse mode order, then repeat A and R in reverse order. B ordinary was captured before the other modes in both cases, so these observations do not establish a timing or load-order pass.

All 24 sets contained the same 40 hashes, including 80/80 matching shadow comparisons between the eight R sets and the corresponding A and B sets plus the four B forward/repeat pairs. Keep the separate Edge D3D11 failures. No engine change, player setting, adapter override or software fallback was used.

See the [shadow and lens sequence trials](shadow-mask13.md#full-camera-sequence) for the separate D3D11 diagnostics, including the failed focus reset.

## Per-actor shadow exit

30 December 2026. Edge 159, RTX 3060 ANGLE D3D11, Three.js 0.180.0. With the same 1080p asset above and sun shadows enabled, capture realistic beauty at a turn of −0.24 radians. Change to +0.18 with the fixture's corresponding jaw pose and set the actor's castShadow to false. Compare the first and second captures of the unchanged new pose. Repeat each pass six times, first with casting already disabled, then with casting enabled on the preceding draw. Counts below are changed RGBA channels per transition.

| Pass | Published 1.2.1 | Candidate bf08e7eb | Corrected beb2e10d |
| --- | ---: | ---: | ---: |
| ID | 593,336 | 593,336 | 0 |
| Depth | 1,241,797 | 1,241,797 | 0 |
| Normal | 1,353,676 | 1,353,676 | 0 |
| Beauty | 1,329,726 | 1,329,726 | 0–26 |

All three controls with casting already disabled matched every data pass. Beauty peak difference fell from 212 to 1. The corrected casting-disabled beauty control also varied by up to 26 channels at peak 1. Only three of six corrected beauty transitions matched exactly. This fixes the stale pose while leaving ordinary color repeatability open. No performance claim.

The [public regression](../../packages/render3d/test/render-character-passes12.mjs) uses the repository crowd GLB and walk clip at 320 × 320. It failed first-frame depth on bf08e7eb and passed all three data checks before and after WebGL recovery on the corrected archive. Keep the separate whole-scene shadow test. Revisit the r180 workaround when qualifying an upstream version with the frame counter fix.

## clean04 · 1 January 2027

Same 1080p 60-second fixture 880f7c1e, ca61682c model, Edge 159 RTX 3060 D3D11, Five alternating pairs per configuration and load order. Baseline 1.2.1 and installed 2.0.0. Local .artifacts/preview14/logs/pair* and t-summary.log. Times in ms. Each row lists the 1.2.1 measurement first and candidate second. Warm is the worst run p95, cold includes transition. Two interrupted attempts failed focus removal, baseline forward prepared in pair one and candidate reverse in pair four. Stored separately from 80 completed arms. No failed result discarded.

| Order | Mode | Exact / 200 | Cold p95 | Transition p95 | Warm |
| --- | --- | ---: | --- | --- | --- |
| Forward | ordinary | 175 | 13452.5 → 9849.4 | 8497.2 → 5680.2 | 18.3 → 18.2 |
| Forward | hints | 174 | 13061.7 → 11768.1 | 8204.6 → 6783.1 | 18.3 → 18.4 |
| Forward | prepared-only | 173 | 10683.1 → 10678.7 | 9497.1 → 9288.4 | 18.2 → 18.3 |
| Forward | prepared | 175 | 10318.8 → 12053.7 | 9230.8 → 10620.2 | 18.2 → 18.4 |
| Reverse | ordinary | 178 | 13801.0 → 11641.3 | 8734.4 → 6383.9 | 18.3 → 18.2 |
| Reverse | hints | 176 | 11754.2 → 10244.3 | 8061.0 → 6484.3 | 18.3 → 18.2 |
| Reverse | prepared-only | 175 | 10612.7 → 10809.9 | 9371.5 → 9668.6 | 18.2 → 18.3 |
| Reverse | prepared | 176 | 13165.6 → 9756.2 | 11657.9 → 8530.7 | 18.2 → 18.3 |

**Failed exact comparison.** 1402/1600 matched. Each of the four shadow poses had 40 different reference hashes across the 40 baseline launches. Each pose had a single distinct candidate hash. Thus restoring deterministic shadows cannot reproduce the full set of differing baseline bytes at identical poses. Keep the precision fix, the original failure and the exact gate. Any replacement with a fixed canonical reference needs an owner decision. Other differences were realistic beauty (2), realistic exposure (1), anime beauty (19) and anime exposure (16). Keep ordinary repeatability and the listed timing regressions open independently.

### Evidence review · 2 January 2027

Rechecked all 80 saved pair receipts against order, mode, round, app, package version, duration, browser, renderer, fixture and asset. Each contained the same 40 named SHA-256 results. Group the hashes by output name across the five rounds, two orders and four modes. Intersection counts below measure distinct hashes present in both sets, independent of pairing.

| Output | Distinct 1.2.1 | Distinct clean04 | Intersection | Failed pairs |
| --- | ---: | ---: | ---: | ---: |
| Each of 0shadow through 3shadow | 40 | 1 | 0 | 40 each |
| 0realistic | 2 | 2 | 1 | 2 |
| 0exposure | 1 | 2 | 1 | 1 |
| 2anime | 5 | 4 | 4 | 19 |
| 2exposure | 10 | 8 | 6 | 16 |

The other 32 outputs each matched all 40 times. Even reordering the launches cannot give a shadow match. These receipts retain hashes only, so they cannot measure the visible size of an error. The 38 beauty and exposure failures remain separate. Keep the original requirement open and preserve the control captures.

### Pixel review · 2 January 2027

Fresh installed captures, ordinary mode, forward order, 1920 × 1080, same fixture 880f7c1e and GLB ca61682c, Edge 159 RTX 3060 D3D11. Capture all four shadow RGBA arrays before hashing and verify their SHA-256 against the returned values. Use two fresh launches for each version in the order 1.2.1, buf15, buf15, 1.2.1. For this diagnostic only shorten the post-capture warm loop to 100 ms. No timing result. Local receipt set .artifacts/preview14/shadow17/raw1–4. An initial instrumentation attempt produced no arrays and failed the file check. The corrected instrumentation saves each hash-loop entry independently.

| Turn (radians) | Changed pixels across 1.2.1 launches | Across buf15 launches | 1.2.1 → buf15 changed pixels, first / second pair | Peak channel difference | Pixels above 12 per pair |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 | 496 | 0 | 20,418 / 20,468 | 14 | 1 |
| 0.1 | 936 | 0 | 22,845 / 22,745 | 18 | 1 |
| 0.2 | 1,158 | 0 | 27,571 / 27,609 | 12 | 0 |
| return to 0 | 650 | 0 | 20,421 / 20,375 | 14 | 1 |

Across versions the full-frame mean absolute RGB error ranged from 0.010099 to 0.014091 levels out of 255. Alpha was unchanged. The cropped 0.1 shadow masks showed the same broad shape and strand detail at review size. These are shadow masks only. Buf15 returned to the exact opening hash on both launches. Keep the failed exact gate and 38 separate beauty and exposure misses. Stable repetition cannot simultaneously match the varying published values.

### Camera precision controls · 2 January 2027

Repeat the pixel review with the same device, GLB, fixture and shortened post-capture loop. Save the initial realistic and anime images and exposures, default lighting and restored lighting as RGBA8. Check their digests against the 40 recorded results before comparison. Local receipts under .artifacts/preview14. These are diagnostic runs only.

Cam47 stopped on the published focus reset assertion. Cam48 records the images before evaluating the same assertion. Use A for 1.2.1 and B for installed ink42. In ABBABAAB order all 16 paired shadow hashes differed. Against the first launch, A6 varied in three anime exposure pixels and A7 failed lighting reset by three pixels. B8 varied in six anime pixels and the focused frame digest. Each available changed color channel moved by one level. The alternate B8 anime hash also occurred in six original 1.2.1 launches. Id49 matched the object IDs and labels. All six anime and three lighting pixels lay on the transparent eyebrow fringe. The unjittered IDs cannot establish the responsible shutter sample.

| Four fresh launches each | Focus resets | Outputs differing from B2 on first launch | Repeat variation within trial |
| --- | ---: | ---: | --- |
| Cam50, float32Blend throughout | 4/4 | 12 | none |
| Cam51, float32Blend only on anime | 2/4 | 2 | default lighting |
| Cam53, Cam51 plus experimental realistic Studio transfer | 4/4 | 10 | none |

Reject Cam50 for this sequence. Against A1, the realistic image peaked at 58 levels with 10,165 pixels above 12 and a worst 64 × 64 mean of 8.898. Cam51 preserved the initial realistic pair exactly. Cam53 used 16 display transfers per launch. Across the six saved outputs the peak was two levels, maximum full mean 0.02064, maximum crop mean 0.33008, no alpha changes. These are supplemental comparisons against A1, with 32-pixel crop stride. Other outputs have digest evidence only.

Cam53 temporarily extended the Studio pixel and shadow eligibility limits in an isolated install for single realistic panels with no settings. Its four-sample RGBA16 color, depth and resolve storage alone require approximately 110.74 MiB at 1080p. No release change. Keep the original timing, cross-version and reset failures open. The installed bank-ready regression exercises direct to precise look changes on one reused panel for both capture and two-sample exposure.
