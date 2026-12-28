# V11-07 · Celia Leung v21 rendering comparison

[Acceptance criteria](../SPEC-1.1.0.md#v11-07--visual-acceptance) · [Browser fixture](../../packages/render3d/test/render-portrait11.mjs) · [Capture command](../../tools/qa/portrait11.mjs)

## Reproduce on a desktop

Use a hardware browser and run from the Maverick root. To check for unintended visual changes, set `MAVERICK_RENDERER_DIST` to the previous installed package's absolute `dist/render3d` path and run `node tools/qa/portrait11.mjs --baseline11`. Then select the candidate's installed `dist/render3d` path and run `node tools/qa/portrait11.mjs`. Leaving the variable unset uses the local staged build after `npm run build:renderer`. Never mix devices, browser versions or fixture versions in a baseline comparison.

The runner writes `.artifacts/portrait11/{baseline,candidate}/result.json` and PNGs. Open `.artifacts/portrait11/candidate/review.html` for matched pairs. The comparison page uses the original and Quality materials on the same candidate build. A populated `matchedLegacy` identifies the earlier build whose original-material pixels matched. Only the candidate command exercises portrait and scheduling features.

## Controls

The fixture pins the SHA-256 of the original Celia GLB and each optimized Town export. Near is cinematic, medium is gameplay, distant is crowd and the smallest crowd model is rts. Keep these five inputs distinct. The output records complete asset and fixture hashes, a combined JavaScript build hash, browser, GPU, actual backend and fallback reason when available.

The camera bank runs on WebGL2. The lens uses a vertical field of view of 0.63 radians. The neutral camera is at (0, 1.51, 0.69) metres looking at (0, 1.51, 0.05). Exposure is zero stops, seed 1107. The 400 × 400 display uses 260, 320 and 400 physical render pixels per side. Projection decisions use the same 400 × 400 display in each run. The 300 × 300 face crops start at (50, 50). Medium, distant and crowd views retain the full frame.

Each row holds model, lighting, time and resolution fixed across material comparisons. Single actors use idle at 0.25 seconds. Crowd walkers start at 0.25 seconds with 0.09-second offsets. The 16 samples cover four lights, smile, frown, blink, speech, two camera angles, two supplied hair joint offsets, medium, distant, six walkers and nine walkers. An additional neutral return checks reverse sampling. Hair movement is an authored test input. Celia has no dedicated flow and coverage pair, so her hair retains its original material.

The schedule controls separately apply `CharacterQuality3D` decisions to one, six and nine actors with directional shadows and the last actor focused. Use physical projection and preserve baked animation time. The test rejects secondary simulation on the baked channel, focus loss, choices that change with internal resolution, and a nine-actor Performance run that fails to reduce draws relative to Quality.

## How to read the numbers

The runner saves full-frame hashes, profile differences, reverse-seek errors, draw calls, triangles, compiled and new programs, profiled submission times, available GPU times and geometry and texture estimates. Sample order follows the shot keys with the neutral return last. Submit percentiles describe a short mixed workload. A readback after each image synchronizes capture. These samples cannot qualify a sustained frame-time target. The geometry estimate counts shared buffers once and texture estimates use base-level RGBA8. Actual GPU residency also includes render targets and driver allocations.

Use the mean RGB difference limit of 2/255 and at most 1% of pixels above 12/255 for equivalent frames. The eligible backend comparison uses Celia's distant export in a simple medium gameplay view. WebGPU availability and backend selection are recorded separately. Intentional changes in skin and eye shading require owner comparison. Review hair edges, lighting on both sides of the nose, eyelids and lashes, neck seams, catchlights and motion continuity. Record approval separately from the automated results.

## Initial local evidence · 27 December 2026

The baseline used the earlier 823,427-byte 1.1.0 candidate from [MAV-154](../engineering/tasks/MAV-154.md). The staged comparison below preceded the final package build. Use the release ledger and latest result.json for any later build.

| Input | SHA-256 |
| --- | --- |
| Earlier renderer JavaScript | `c5cd4f1525eb582bc83c61d26795a2a2c969296b1000784b4a4240416f8d4c72` |
| First scheduled renderer JavaScript | `7c2a2a3dfe3c07be237c3a538e13f35a5da1c30a8b5fb58327b0d33795981118` |
| Browser fixture | `7fc41346907f23d196773f5cacb19093f46ea6f375f4225827e636f0f92cfc5a` |
| Original v21 export | `1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522` |
| Original v21, High, legacy neutral pixels | `9e9c92ea81a8fb9460d7035462fefaebe817f3f0c0462cfedeac37d8f1a2447c` |

On Edge 159.0.4402.78, Windows, ANGLE D3D11 and AMD Radeon Graphics 0x1638, all 240 legacy images matched the earlier renderer byte for byte. The comparison also exercised 720 enhanced frames. All 60 neutral returns had zero changed pixels. The eligible WebGPU and WebGL2 comparison had mean absolute error 0.1751/255 with 0.63125% of pixels above 12/255. This number covers the gameplay control only. The portrait bank ran on WebGL2.

All 135 separate scheduling cases ran with focus and baked motion preserved. For nine actors on High the observed shadow counts were 1, 4 and 9, with 422, 488 and 598 draws for Performance, Balanced and Quality respectively. Model detail changes geometry cost even with identical draw counts.

| Nine actors, High | Performance triangles | Balanced triangles | Quality triangles | Shared geometry estimate, bytes | Texture estimate, bytes |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 4,664,292 | 5,402,754 | 6,633,524 | 14,553,996 | 155,451,392 |
| Distant | 788,824 | 915,370 | 1,126,280 | 3,497,900 | 3,670,016 |
| Smallest crowd | 673,304 | 781,610 | 962,120 | 3,264,988 | 917,504 |

**Timing remains open.** The 17 samples per image row cover 16 different inputs plus the return. The nearest-rank p95 and p99 therefore both select the slowest submission. At High on the original export the Quality row measured a 1.1 ms median and 180.8 ms worst submission. The 135 scheduling observations switched materials, model counts and shadow workloads without prewarming. Their range was 74.0 to 3,235.3 ms, including the first shadowed draw. The synchronous timer includes CPU work and driver stalls during draw submission. GPU query values may be unavailable. Do not convert these samples into FPS or infer steady performance. Recheck cold and warmed variants independently on an idle machine.

### Repeat the installed comparison on this checkout

Keep the earlier renderer directory and baseline result unchanged while testing later candidates. If the baseline artifact is missing, restore the earlier package first. Never regenerate the reference from the candidate under review.

```powershell
$env:MAVERICK_RENDERER_DIST = (Resolve-Path .artifacts/portrait11/legacy/render3d).Path
node tools/qa/portrait11.mjs --baseline11
$env:MAVERICK_RENDERER_DIST = (Resolve-Path examples/spatial/node_modules/@morvillestudios/maverick/dist/render3d).Path
node tools/qa/portrait11.mjs
Remove-Item Env:MAVERICK_RENDERER_DIST
```

The review sheet starts with the original close-up under neutral, side, rear and area light, followed by expressions, turns, hair poses, distances and crowds. Use the lower rows to compare the same neutral shot at reduced model detail. Check the nose and cheek highlights under hard light and the preserved fine dark hair edges against the blue background. Inspect the camera and hair samples in order and in reverse. Capture a new sequence for continuous motion or authored-flow approval.

## Installed 1.1.0 archive

The [expanded candidate](../engineering/tasks/MAV-155.md#installed-package-checks) used renderer JavaScript SHA-256 `ecc10fea77fa07be99094f0ecd9389b9969df1586da378c791ab3dab629d7588`. All 240 legacy frames matched the earlier renderer above. The 720 enhanced frames and 60 neutral returns covered the same five exports. The ordinary scene used actual WebGPU with mean RGB error 0.1751/255 and 0.63125% of pixels above 12/255 against WebGL2. Enhanced portraits used WebGL2.

On AMD Radeon Graphics with Edge 159, the original Quality row at 400 pixels had median submission time 1.8 ms and p99 195.7 ms. The worst of 135 scheduling samples took 3,557.6 ms to submit. This cold spike needs investigation before timing acceptance. Keep the existing targets.

## Acceptance review

SDLC-020, 27 December 2026. This review used the saved reports under `.artifacts/portrait11` and `.artifacts/av157-results.json`. No images were generated. Each letter below identifies a checkbox in [SPEC-1.1.0](../SPEC-1.1.0.md#character-rendering), in order within its group. V11-06b was already checked and remains unchanged.

The installed renderer JavaScript digest was `0cda8451bb06e24638ec7673456be71975100db05aa576e95a297f88a0f87f8e` using the file order in [the capture tool](../../tools/qa/portrait11.mjs). It matched the recorded candidate. The browser fixture digest matched the table above. The original in `examples/mission/public/celia.glb` and all four Town GLBs matched the five stored SHA-256 values. The baseline and candidate reported the same device, browser, fixture, inputs and shot definitions. The earlier installed build above is a separate snapshot.

The table includes a subsequent [installed package retest](../engineering/tasks/MAV-155.md#final-engineering-retest). Its in-memory checks supplement the archived captures above. No reference was replaced.

| Item | Evidence | Decision |
| --- | --- | --- |
| V11-01a | [Material fixture](../../packages/render3d/test/render-material11.mjs) exercises interwoven strips, flow and packed channels. | Partial. A braid, fringe and scalp with compatible maps under a complete moving-light orbit still need [authored inputs](avatarium-celia-review.md). |
| V11-01b | Two backgrounds, 25 angles and two eyes repeated consistently. Legacy hair remains active on Celia. | Awaiting an approved silhouette and motion reference. |
| V11-02a | Front, side and back light separated thin and thick transmission under backlight. The rougher highlight widened from 7.67 to 15.17 in the 17-angle sweep. Pore detail changed independently. | Passed on controlled skin patches. |
| V11-02b | The saved smile and frown sequence is supplemented by masked weights 0.85, 0.35 and neutral. Outside pixels stayed unchanged and neutral matched exactly. The largest seam delta was 2 against a limit of 5 across three tones and three light angles. | Passed for these inputs. |
| V11-03a | [AV11-03](avatarium11.md#presentation-correction) passed all tracked and fixed windows. A marker isolated refraction, moving light changed reflection and orthographic translation caused no drift. | Independent gaze and detailed facial contact review remain open. |
| V11-03b | Both views passed close cuts and reverse samples with ID, depth and transparency checks. Hair repeated across 25 angles, two backgrounds and both eyes. | Passed on controlled stereo views. Headset qualification remains separate. |
| V11-04a | Two actors shared source materials. Zero, partial, full and overlapping masks passed with isolated normal, roughness, tint and order changes. Half coverage matched an equivalent strength. | Passed with no leakage to the other actor. |
| V11-04b | [Contract and rollback](../CHARACTER-RENDERING.md), invalid references, disposal, style switches, overrides, interrupted cuts and picking passed. Identical scene reloads matched beauty, ID, depth and shadow bytes. | Passed. Use each capture’s object table if scene order changes. |
| V11-05a | [Scheduler tests](../../packages/render3d/test/character-quality.test.mjs) cover focus, hysteresis and return. All 135 saved decisions retained focus. | [FIX12-06 passed in the installed 1.2.0 candidate](room-transitions12.md#recorded-desktop-run). All 30 cycles stayed within the managed budget and released both views. Device-wide memory remains unmeasured. |
| V11-05b | [Profile and resolution tests](../CHARACTER-QUALITY.md#verification) passed live changes, bounded Auto recovery, collision, simulation ticks and baked playback at all three scales. | Passed functionally. B11-12 and G051 remain independent. |
| V11-06a | [Preparation evidence](avatarium11.md) records first-use stalls and distinguishes submission from display. | [FIX12-02 passed in the 1.2.0 archive](runtime-options12.md#packed-character-preparation) for both tested load orders. Other devices require separate qualification. |
| V11-07a | [Town scenarios](gameplay11.md) and the pairs below identify the review views. | Ten owner decisions remain open. |
| V11-07b | Verified the pinned [controls](#controls), five models × three resolutions × four material states × 16 sampled shots, 240 legacy hash matches and 60 neutral returns. | Verified for sampled captures. Continuous motion approval remains in V11-07a. |
| V11-07c | The installed candidate passed [eye and edge checks](avatarium11.md#presentation-correction) and the 1080p backend control at 0.050/255 mean and 0.00087% above 12/255. Enhanced portraits retain WebGL2. | Equivalent renders passed. Deliberate appearance changes still require approved references. |
| V11-07d | Existing reports separate draws, triangles, programs, memory estimates, submission percentiles and first-use stalls. | Device and sustained timing qualification deferred. Keep matched measurements separate. |

## Gameplay comparison

**V11-07 remains open.** Use the [Town Square regression scenarios](gameplay11.md) alongside the controlled portrait captures. Record the build, asset revision, model tier, camera, lighting, actor count, graphics settings, backend and resolution. Preserve full frames and inspect moving details at normal speed and frame by frame.

### Required pairs

Review normal play and portrait preview at the same simulation time. Record defects, timestamps and the owner's decision for each visual check. Keep unresolved cases open.

| Case | What to inspect | Starting frames |
| --- | --- | --- |
| V11-01 | Hair gaps, edge stability and highlights during backlit turns | backlight, hairLeft, hairRight |
| V11-02 | Skin seams, clipped highlights and detail as the face and neck cross a shadow | indoor, harsh, backlight |
| V11-03 | Gaze, blinks, lash sorting, reflections and mouth contact | blink, speech, turnLeft |
| V11-04 | Mask edges and surface alignment during expressions and turns | neutral, smile, turnRight |
| V11-05 | Missing actors, abrupt detail changes and shadow continuity during approach and retreat | distant, medium, six, nine |

The current hair lacks dedicated flow and coverage maps. Preserve the original appearance and repeat with a compatible export. Track V11-06 timings, physical mobile and original PICO 4 qualification separately from owner review.
