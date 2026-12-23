# Avatarium migration and verification

## Studio skin roughness

In the 0.14.0 skin comparison archive beginning `sha512-Gm0nXXT/`, studio skin preserves the existing packed green calculation. Previously the shader replaced the result with 0.50. It now applies that fallback only when the map is absent. Keep the green channel in linear data and the red cavity and blue metal channels unchanged. No asset migration is required.

At 256 × 256, swapping G=64 and G=230 across the same surface changed 57,450 pixels in both live and reloaded views, up from zero. Five pixels from the centre the low-green side measured 135 red against 73 on the opposite side. At 55 pixels the values were 62 and 65. Swapping the map reversed the highlight. Both paths agreed. The [packed browser test](../tools/qa/skin.browser.mjs) checks the reversal and no-map behavior.

At 512 × 512, comparing each authored map with a controlled split changed 7,848, 7,566, 6,582 and 6,400 pixels for male, female, oldMale and oldFemale respectively. All four comparisons previously yielded zero. The painted PNG and all six dressed and reimported character PNGs stayed byte-identical. This measures texture response, not approval of an artistic look.

**Current ownership.** [Garment ownership and compatibility](adr/0054-garment-ownership.md) supersedes earlier garment assignments. Avatarium owns garment construction, fitting, garment-specific collision correction, cloth behavior and animation baking. Existing APIs remain available. Specialized solver work in Maverick is paused. Prioritize generic runtime physics, animation playback, material rendering and scene performance. Cinemo owns direction and film production.

Use the [0.14.0 candidate guide](MAVERICK-014.md) for the runtime calls. Preserve the Avatarium importer, Blender workflow, authoring, fit definitions, rig and garment presets. Do not retire the native implementation on the strength of these tests alone.

See [preserved work and transfer checks](AVATARIUM-HANDOFF-014.md) before changing any fitting path.

## Shared material candidate

For a browser host with an explicit file list, include `render3d/actor-materials.js` alongside `render3d/actors.js`. The module is imported during viewport startup even with sharing disabled. Resolve it inside the installed package. Review the contents before updating integrity checks for the approved version, including actors.js and index.js. Keep the existing public import path and preserve the prior allowlist, manifest and lock together for rollback. No renderer source needs to be copied.

Local archive beginning VQTDVn9H, Node 22.24.0 and Edge 159. All 138 installed files matched in both disposable Avatarium projects. The newer project's browser file list was updated only in the test copy. The six dressed and round-trip models each passed 220 samples with typed buffers, repeat playback and blinking. Dressed models also passed socket checks. The largest reported error was below 0.00000213. These were previously produced round-trip GLBs. Narrow pose sampling covered 64,960 samples across 20 clips, with maximum local error 2.99e-7 or less and palette error 5.82e-7 or less. Replay reproduced the expected digest. Five fitted falls in each snapshot stayed below 225 mm for final pelvis height and 10 mm for maximum pivot gap.

Use the default material behavior for parity checks. Test [material sharing](MAVERICK-014.md#crowds-with-repeated-glbs) separately for repeated instances. Only the browser test copy consumed the revised local package configuration. Original project acceptance and registry verification remain separate.

## Recorded fall playback

In a disposable Avatarium copy with the packed candidate installed by npm, place [the playback check](../tools/qa/avatarium-fall-playback.mjs) beside package.json. Run `node avatarium-fall-playback.mjs path/to/candidate.tgz` there with Node 22.24.0. The check compares the archive hash against npm's installed lock entry.

All five fitted falls passed with the full joint and fingertip settings. Each recorded 240 ticks of root and live anchor transforms. The test serialized these through JSON, then drove a second rig with baked authority. Forward stepping and reverse preview matched all 38,400 body comparisons. Maximum position and quaternion errors were each below 1e-9. Reverse preview preserved the final checkpoint. Final pelvis height stayed below 92 mm and pivot separation below 8.1 mm.

A separate branch at tick 30 applied off-center impulses to the upper spine and left hand. Both changed linear and angular velocity. Restoring the checkpoint reproduced all ten subsequent ticks exactly for each fall. This covers runtime body transforms. Avatarium owns the conversion to animation clips and visual review of the dressed model.


## Body and accessory coverage

Use the [editor material and mounting comparison](GARMENT-SHAPE-014.md#editor-materials-and-mounted-details) before changing a fitting path. The 540-frame checks cover the game body and four panels in each wardrobe. The editor comparison adds mounted detail at four fall ticks. The uncut authoring body still has contacts in both fits. Keep native authoring and fitting available.

## What changed

| Area | Migration decision |
| --- | --- |
| Pose sampling | Replace the production import with the narrow `/pose` import wherever only bindPose3D is used. Retain the asset's joint order, root transform and timeline. Keep `/production` for full simulation. |
| Repeated impacts | Use CharacterPhysics3D.applyImpulse on a live rig. Keep the original targeted impact launch and the host's hit selection. |
| Full-resolution folds | Test GarmentLayer3D.correct with selfContact. Bind topology once. Compare default smoothing with [local fold relaxation](GARMENT-SHAPE-014.md#local-fold-relaxation) on the same poses. Compare the fitted hem options against ordinary order using the [540-pose shape comparison](GARMENT-SHAPE-014.md#shape-across-the-full-wardrobe-test). The [10 mm step trial](GARMENT-SHAPE-014.md#wider-correction-step) reduced late frames and newer shoe distortion, with higher median lower garment strain. The [one-pose worker trial](GARMENT-SHAPE-014.md#one-pose-at-a-time) reduces median correction time but still misses deadlines during falls. Keep the authored wardrobe, attachments, contact auditor and native path. |
| Material and secondary motion | Retain the authored hair and garment controls. Wind response differs by motion. The [18 Blender comparisons](GARMENT-SHAPE-014.md) cover named materials and rendered views. Check the final look in Avatarium separately. |
| Browser loading | Keep the restricted module allowlist. Resolve public entries from the installed package. Review new transitive files and regenerate hashes from a verified install. |

The initial fitted comparison on the local development archive used the same five launch inputs as the host. Idle, spin, jump, combat and run passed the rig assertions. The largest final pelvis height was 92 mm and the largest reported pivot gap was 8 mm, rounded. The six dressed and Blender round-trip playback checks exercised typed buffer reuse. The replay digest matched the unchanged host baseline. The fitted fall study used an intermediate archive. The revised actor loader shares a palette only inside one actor when bone identity, order and inverse binds agree. In the fresh package trial all six models passed again with 220 samples per model, typed buffer reuse, blink and repeat checks. Each dressed model also passed its attachment check. The largest reported error was 0.000002139. Independent approval on the final package remains open.

**Fresh Blender playback · 166–167.** Two separate disposable copies of the current Avatarium snapshot generated Rowan, Amara and Ellis with `node tests/blender-fit.mjs`. Blender 4.5.3 LTS ran `tests/blender-roundtrip.py` in background mode with factory settings and automatic script execution disabled. Each model retained its 55 bones, required materials, textures, facial shape keys and animation tracks. Maximum joint drift on reimport was below 0.0008 mm. With the installed Maverick archive beginning `sha512-V0praDFo`, `node tests/engine-playback.mjs --sockets` compared 55 joints at frames 0, 1, 7 and 12 on all six GLBs. Maximum error was below 0.00214 mm against the 2 mm limit. All three attachment checks passed. The two fresh runs produced byte-identical GLBs and PNGs for all six cases.

Keep the previous Rowan fixture separate. The new Avatarium export already had 8,609 body vertices instead of 8,641 and 2,064 swimwear binding vertices instead of 2,352 before playback. This changes the picture. Compare like inputs when evaluating the renderer. The other two characters matched the previous models and pictures exactly.

## First draw in the editor

Keep the loading cover until [prepareFrameAsync](MAVERICK-014.md#preparing-the-first-visible-3d-frame) resolves for the initial 3D view. In the editor's presentation loop, guard against reentry while the promise is pending. Keep the outfit buffers stable, update draw statistics on success and resolve the editor's first draw promise only then. Keep the separate ink preview path. Resume ordinary synchronous rendering for animation and subsequent edits.

Avatarium's restricted server needs the following additional files relative to the installed dist/render3d directory for the tested working tree. Review and hash each before allowing it. Keep other paths restricted.

- room-traffic.js, garment-fold.js, pose-binding.js and screen-content.js
- throwable.js, cinematic/attachments.js and shader-ready.js

Run `node tests/kick-browser.mjs --capture` separately for each fresh editor profile. From the root of a disposable editor copy under Maverick's .artifacts, run `node <Maverick>/tools/qa/avatarium-startup.mjs` for a separate instrumented pass. Compare the first default framebuffer draw, following animation callback and longest main-thread task. The callback estimates presentation timing. It cannot measure the physical display. Compare the initial canvas with a synchronous redraw of the same unchanged frame in a separate run so pixel readback does not affect the timing.

### Measured first draw

Edge on AMD Radeon integrated graphics with parallel compilation, fresh profiles, same 0.14.0 archive. Times in milliseconds. One pair per method, so these are observations rather than a speed guarantee.

| Method | Regular draw | Prepared draw |
| --- | ---: | ---: |
| Traced first default framebuffer draw | 3081 | 2997 |
| Next animation callback | 4431 | 3510 |
| Longest main-thread task | 1744 | 744 |
| Time in nine program log queries | 1426 | 507 |
| Separate uninstrumented editor ready check | 5071 | 3801 |
| Later switch to first kick pose, uninstrumented | 175 | 325 |

All three capture runs passed playback, seeking and rapid changes. The comparison run matched the initial canvas PNG exactly against immediate synchronous rendering of the same scene. The program log interval includes any driver waits and does not isolate the cost of diagnostics. Keep error reporting enabled. Preparation still left a substantial blocking interval. The uninstrumented animation switch was slower while the traced switch went from 327 to 150 ms. Do not infer an animation speedup.

## Compatibility and measured costs

Node 22.24.0 reproduced the original physics replay digest. The narrow pose import matched all 64,960 samples across 20 clips. All 540 cold and prepared skin-only hashes matched. No body hits or unresolved obstacle pairs remained in that test. Skin-only correction does not check off the separate self-contact or layer requirements.

| Weight and motion | Cold median / p95 / max ms | Prepared median / p95 / max ms | Cold / prepared misses |
| --- | --- | --- | --- |
| 50 fall | 5.82 / 7.60 / 31.61 | 6.05 / 7.36 / 8.55 | 1 / 0 |
| 50 action | 5.58 / 7.33 / 19.72 | 6.00 / 11.80 / 23.42 | 1 / 2 |
| 15 fall | 6.64 / 8.43 / 9.70 | 6.80 / 8.19 / 9.64 | 0 / 0 |
| 15 action | 6.17 / 10.23 / 112.37 | 5.59 / 6.67 / 8.03 | 1 / 0 |
| 90 fall | 4.37 / 5.85 / 6.45 | 5.91 / 6.86 / 7.06 | 0 / 0 |
| 90 action | 3.95 / 5.18 / 19.83 | 5.43 / 6.42 / 8.21 | 1 / 0 |

The isolated repeat missed two prepared deadlines after an earlier zero-miss result. Each row covers 90 poses. The [shell and full mesh comparison](GARMENT-SHAPE-014.md#shell-and-full-mesh-audits) explains why the native contact counts differ. The [layered correction study](GARMENT-SHAPE-014.md) checks every pose with the independent auditor. It achieved zero residual crossings at higher compute cost. Keep the native path for real-time editing while latency and motion parity remain open.

### Recorded motion with advance preparation

The initial paired trial used the same archive as the [Cinemo shader preparation test](CINEMO-PREVIEW-014.md). Both serial runs matched all 540 position and normal hashes. Every independent geometry check passed. The prepared skin-only repeats recorded zero late frames with a 10.39 ms maximum during export and 7.74 ms maximum on idle hardware. In the full layered run 438 of 540 prepared computations exceeded 16.67 ms while exporting films. In isolation 244 of 540 exceeded the same budget. Fall sequences accounted for 220 misses, with median times of 29.83, 24.66 and 35.25 ms for weights 50, 15 and 90. All six sequences had zero unresolved contacts or audit failures.

### Revised triangle search

A CPU profile identified the recursive search for overlapping boxes as the main engine cost. The revised search uses a reusable stack, visits left branches first and rejects faces outside the other leaf before testing individual triangles. The order of sequential corrections is unchanged. Both fresh runs matched every earlier position and normal hash and passed the independent audit for all 540 poses.

| Weight | Motion | Prepared median before / after, ms | Prepared p95 before / after, ms | Late before / after |
| --- | --- | ---: | ---: | ---: |
| 50 | Fall | 29.83 / 30.82 | 80.40 / 93.24 | 76 / 78 |
| 50 | Action | 13.71 / 14.06 | 19.09 / 18.00 | 9 / 9 |
| 15 | Fall | 24.66 / 25.18 | 58.77 / 61.62 | 72 / 70 |
| 15 | Action | 13.44 / 13.05 | 16.84 / 15.55 | 5 / 0 |
| 90 | Fall | 35.25 / 34.51 | 59.57 / 59.76 | 72 / 67 |
| 90 | Action | 13.61 / 12.65 | 17.56 / 16.56 | 10 / 2 |

The revised run missed 297 cold and 226 prepared deadlines. Action p95 improved in all three sequences. Fall p95 increased in all three, so the lower aggregate miss count alone cannot establish an improvement for falls. Keep the live editing fallback.

For known motion, run the regular cold and prepared comparisons first. Then run `node PATH_TO_QA/compare-garments.mjs --layered --throughput` in the disposable host. This Node 22.24.0 benchmark preserves one sequential stream for skinning and the 48-point simulation. Five workers use the installed GarmentLayer3D and GarmentCage3D classes to correct independent poses, including the fitted shoe treatment and 24 passes. The producer receives ordered full-size positions and normals and checks every hash against the audited serial run before calculating the lead time. No geometry is simplified.

Each trial processed six 90-pose sequences. The second held real output buffers up to their modeled deadlines with a half-second lead. Required lead is the maximum difference between the measured completion time and the ideal 60 Hz deadline, including hashing. Latency is input to ordered readback before hashing, measured in ms as p50 / p95 / p99 / maximum. The byte count is queued output only. Worker initialization and three warm corrections precede the measured stream.

| Weight | Motion | First run poses/s | Second run poses/s | Latency | Required lead ms | Peak queued bytes |
| ---: | --- | ---: | ---: | --- | ---: | ---: |
| 50 | fall | 61.7 | 64.5 | 55.345 / 143.862 / 154.262 / 154.262 | 70.30 | 6010272 |
| 50 | action | 191.8 | 185.3 | 25.171 / 34.13 / 43.764 / 43.764 | 43.94 | 13193280 |
| 15 | fall | 95.5 | 101.5 | 43.298 / 93.054 / 110.188 / 110.188 | 36.56 | 9675072 |
| 15 | action | 188.9 | 193.9 | 24.475 / 30.757 / 31.39 / 31.39 | 30.24 | 13193280 |
| 90 | fall | 72.6 | 87.8 | 58.404 / 93.3 / 104.937 / 104.937 | 25.80 | 8502336 |
| 90 | action | 161.5 | 201.3 | 23.9 / 30.514 / 33.018 / 33.018 | 33.15 | 13193280 |

All 540 ordered hashes matched in both trials. In the second run worker startup took 555–742 ms per sequence, warm-up 144–186 ms and peak sampled process memory reached 773 MB. These measurements include concurrent film exports. They demonstrate throughput with lookahead for known poses. They do not demonstrate 60 Hz live input, viewer presentation or mobile performance. Keep interactive fitting and creative decisions in Avatarium. Use the serial correction path for unscheduled changes and recheck the buffered range after editing.

In a third trial on idle hardware the six sequences delivered 77.62 / 211.75 / 108.32 / 214.46 / 94.50 / 216.52 poses per second. All 540 hashes matched. The largest required lead after startup and warm-up was 58.71 ms.

### Corrected panels and disposal

Five 60-second runs per configuration on Node 22.24.0 used 3,600 ticks per run. Each panel has 170 points. This workload exercises a 24-point cage, deformation and collision correction against a sphere. The dense, layered wardrobe above costs more. Work and input age show p50 / p95 / p99 / maximum in milliseconds. RSS change measures process memory and can include garbage collection.

| Panels | Run | Work | Input age | Work over 16.67 ms | Age over 17 ms | CPU ms | RSS change bytes |
| ---: | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 1 | 1 | 0.125 / 0.208 / 0.324 / 1.334 | 3.103 / 10.146 / 11.013 / 12.007 | 0 | 0 | 3797 | 4534272 |
| 1 | 2 | 0.114 / 0.181 / 0.274 / 2.881 | 3.007 / 10.099 / 10.904 / 17.138 | 0 | 1 | 3938 | 106496 |
| 1 | 3 | 0.098 / 0.152 / 0.209 / 8.577 | 3.078 / 10.038 / 10.858 / 19.947 | 0 | 2 | 3000 | -10555392 |
| 1 | 4 | 0.093 / 0.135 / 0.158 / 0.458 | 2.76 / 9.818 / 10.709 / 11.211 | 0 | 0 | 2781 | 253952 |
| 1 | 5 | 0.103 / 0.16 / 0.245 / 1.584 | 2.92 / 10.06 / 10.862 / 17.707 | 0 | 1 | 3547 | -1286144 |
| 12 | 1 | 0.702 / 0.997 / 1.189 / 11.051 | 3.987 / 10.925 / 11.819 / 12.705 | 0 | 0 | 6015 | 23076864 |
| 12 | 2 | 0.78 / 1.132 / 1.44 / 8.223 | 3.753 / 10.936 / 11.748 / 36.572 | 0 | 2 | 4641 | 131072 |
| 12 | 3 | 0.72 / 1.1 / 1.36 / 3.864 | 3.747 / 10.824 / 11.774 / 12.974 | 0 | 0 | 6984 | 225280 |
| 12 | 4 | 0.72 / 1.035 / 1.379 / 4.06 | 3.729 / 10.759 / 11.674 / 12.924 | 0 | 0 | 5032 | 253952 |
| 12 | 5 | 0.653 / 0.872 / 1.046 / 1.441 | 3.768 / 10.772 / 11.612 / 13.007 | 0 | 0 | 5422 | 172032 |

No repeated poses or work deadlines missed. The twelve-panel runs recorded two input ages above 17 ms over 18,000 ticks. The 0.13.0 reference had one work deadline miss and nine input ages above 17 ms. Creating and ticking 200 panels took 33.18 ms. Heap use went from 26343856 to 32189664 bytes and measured 32376056 bytes immediately after disposal, before forced collection. Per-panel disposal p50 / p95 / p99 / maximum measured 0.003 / 0.003 / 0.008 / 0.018 ms. This does not establish long-term heap retention.

A separate Node 22.24.0 disposal check used one warm-up batch followed by ten batches of 200 panels. In a disposable copy, use the panel factory from tests/engine-load.mjs. Record weak references to each solver, cage and output array immediately after createSimulation. Tick each actor once, release all actors and drop the batch. With --expose-gc, alternate setImmediate and forced collection three times before checking references after each batch. None of the 6,000 measured objects remained reachable. Array buffer usage stayed at 37,622 bytes. Heap use rose from 11,466,864 after warm-up to 11,673,888 bytes at the end. Forced collection is only for this diagnostic. It does not measure browser or GPU memory.

### Editor and wardrobe

Five live fit cases passed, each with 60 distinct inputs. Avatarium's strict editor check submitted 60 distinct meshes paused and 60 playing. Neither mode rebuilt the grids or failed the independent geometry audit. In isolation the paused cadence was 56.49 Hz with 35 input ages above 17 ms and 19 ms maximum. Playback reached 56.24 Hz with 34 input ages above 17 ms and 26 ms maximum. Both modes missed the strict threshold.

Run tools/qa/avatarium-editor.mjs separately from the disposable copy to measure the existing viewport call inside the test. The instrumented run reported 1.135 / 1.965 ms paused and 0.960 / 1.305 ms playing for median / p95 CPU submission. Median browser frame intervals were 17.62 and 17.48 ms. A submission returning does not establish GPU completion. The editor records an input after dispatch, then observes the fitted result on a later animation frame. The browser cadence alone can exceed the target. Keep the host's timing assertion.

### First draw package and current editor

Each strict run completed 60 distinct fits in each mode with zero repeats. The checks for 59.5 Hz and no inputs older than 17 ms failed in every run, including the 0.13.0 control. The empty browser pages used the same launcher and each recorded 180 frame intervals.

| Build | Empty Edge Hz | Paused / playing Hz | Ages over 17 ms, paused / playing | Oldest ms, paused / playing |
| --- | ---: | ---: | ---: | ---: |
| 0.13.0 | 56.95 | 56.91 / 57.18 | 27 / 19 | 20 / 26 |
| 0.14.0 | 56.79 | 57.03 / 57.23 | 26 / 19 | 20 / 25 |
| 0.14.0 with first draw preparation | 56.59 | 56.67 / 56.96 | 28 / 27 | 20 / 26 |

First draw preparation is limited to startup. It does not solve recurring input delay. Keep the strict checks for an attended foreground browser.

### Paired editor repeat

| Installed package | Mode | Fits | Hz | Input ages over 17 ms | Max age | CPU submission median / p95 in a separate trace |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0.13.0 | Paused | 60 | 56.53 | 30 | 22 ms | 0.875 / 1.130 ms |
| 0.14.0 | Paused | 60 | 56.74 | 29 | 20 ms | 0.935 / 1.865 ms |
| 0.13.0 | Playing | 60 | 56.72 | 26 | 24 ms | 0.875 / 1.085 ms |
| 0.14.0 | Playing | 60 | 57.23 | 19 | 23 ms | 0.855 / 1.040 ms |

Both versions missed the earlier 58.94 Hz and five late inputs, and both failed the strict 59.5 Hz and zero late inputs check. On the same machine, a blank Edge tab using the same launcher and a 1280 × 800 viewport averaged 56.18 Hz over 180 intervals after 20 warm-up intervals. Median spacing was 17.9 ms and 179 intervals exceeded 17 ms. Windows reported a 120 Hz display. Run the same editor probe with --blank to repeat the control separately. Its repeat averaged 55.06 Hz with all 180 intervals above 17 ms. Browser pacing limits this measurement even without the application. The second browser control below isolates callback delay.

### Desktop browser control

Run the editor probe with `--desktop --blank` and then `--desktop` in each isolated snapshot. The temporary launcher omits the headless switch. It leaves the host's data, timing assertions, GPU flags and browser window handling intact. These command-line trials cannot establish the actual refresh rate of an attended foreground session.

| Browser | Version | Empty tab Hz | Paused Hz | Playing Hz | Late paused / playing | Largest age ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Edge | 0.13.0 | 56.73 | 56.58 | 56.85 | 33 / 20 | 28 |
| Edge | 0.14.0 | 56.94 | 56.48 | 53.50 | 29 / 25 | 40 |
| Chromium | 0.13.0 | 9.94 | 9.94 | 9.94 | 60 / 60 | 105 |
| Chromium | 0.14.0 | 9.94 | 9.94 | 9.94 | 60 / 60 | 103 |

All modes completed 60 requested fits. Neither browser met the requirements here. Chromium's roughly 100 ms spacing also occurred on the empty tab. Do not use these numbers to predict foreground performance.

### Chromium headless control

Set BROWSER_BIN to the Chromium headless shell and repeat the unmodified strict test separately on each version. Both achieved 60 Hz paused and playing, 60 distinct meshes per mode and zero repeated poses. All geometry checks passed. The 0.13.0 control recorded eight late inputs paused and three playing. The revised 0.14.0 archive recorded four paused and six playing. Every late input measured 18 ms. Both versions failed the strict 17 ms limit.

The blank control measured 60.004 Hz and zero browser frame timestamps more than 17 ms apart. Sampling performance.now() when those callbacks actually ran showed 23 of 180 intervals rounding above 17 ms, with a 17.9 ms p95 and 18.8 ms maximum. The editor uses that second clock between input dispatch and observing a changed fit. This demonstrates measurable scheduling jitter even on an empty page. It cannot attribute every editor delay to scheduling. Retain the strict test and report both clocks.

The native pattern checks still reported 218 failures over 3,402 poses and three over 1,260 transitions. They call Avatarium's own clothContact implementation. Preserve these fixtures and the failing cases. Independent acceptance requires a matched host run on the exact candidate.

### When the editor submits a fit

Three paired Chromium headless launches per configuration used the same 0.14.0 package. Reverse the order in the middle pair. In an isolated copy only, change the lead in src/main.js schedulePresentation from 5 to 12 ms. Keep the original deadline, animation clock and check-body-edit.mjs --resident --audit-fits --strict-fit assertions. All six launches reached 60 Hz and produced 60 distinct meshes per mode without repeats or geometry errors.

| Lead | Late paused out of 180 | Late playing out of 180 | Worst observed age |
| --- | ---: | ---: | ---: |
| 5 ms | 41 | 40 | 21 ms |
| 12 ms | 16 | 25 | 19 ms |

Separate runs of tools/qa/avatarium-editor.mjs recorded when the same fit entered and returned from the viewport. The columns below are independent medians in milliseconds. Return measures CPU submission. GPU completion and physical display time are unknown.

| Lead and mode | Input to entry | Time in view | Input to return | Return to observer | Late at return out of 180 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 paused | 14.71 | 1.07 | 15.82 | 0.43 | 21 |
| 5 playing | 14.38 | 1.07 | 15.46 | 0.51 | 27 |
| 12 paused | 7.39 | 0.99 | 8.36 | 8.14 | 0 |
| 12 playing | 7.63 | 0.96 | 8.61 | 7.76 | 2 |

Earlier submission left more time for the browser to observe each pose. Both schedules failed the strict check. Avatarium owns this timer. Check responsiveness, competing work and power use in an attended session before adopting it. Restore the 5 ms lead to revert.

### Host verification prompt

> After publication, follow the [0.14.0 upgrade guide](MAVERICK-014.md#upgrade-after-publication). Use the installed package for playback, studio shading and generic physics. Keep the viewport allowlist restricted to reviewed package files. Use the existing packed skin map and omit it for painted skin. Sample clips through `@morvillestudios/maverick/pose` and prepare the opening frame once. Keep models, rig authoring, garment design, fitting, cloth correction and baking in Avatarium. Preserve the existing garment implementation until a separate migration is agreed. Focus product review on the character editor and authored assets. Reuse the Maverick evidence below for engine behavior.

To roll back a trial, restore the original host manifest, lock, module allowlist and hash list together in the disposable copy, reinstall that lock and rerun its viewport and replay checks. Preserve authored assets and saved sessions.

## Crowd simulator measurements

The simulator already uses Maverick's instanced rendering. With 200 people, the corrected counters reported 10 draws for the material view and 11 including the anime finishing pass. Earlier counts of one for the Cel preview only described the last effect. Keep the simulator separate from the 1080p independent-actor benchmark. See [measured intervals and reproduction](benchmarks/production-014.md#avatarium-simulator--200-copies-of-one-character). No change to Avatarium’s mesh updates is recommended from these measurements.

## Small figures in the cel preview

In the reviewed Avatarium viewport, the desktop Cel switch selects the cinematic anime pass. The host sets ink to 1, inkWidth to 1.65 and inkColor to 0x171323. The engine default of 1.5 does not override an explicit width. The separate cinematic outline setting controls edge darkness. Changing that setting alone cannot narrow anime ink.

For a comparison keep the same camera, resolution and pose. Compare the original against reduced ink strength and width. Include a wide crowd view, close portrait and a slow zoom with both near and distant figures. Check gaps between limbs, facial detail and the outer silhouette. A global setting affects all figures. Automatic per-figure scaling remains a proposal. Preserve existing looks and explicit artist settings in any future trial.
