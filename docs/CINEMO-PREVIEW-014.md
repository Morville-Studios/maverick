# Cinemo preview and startup study

Keep the audio clock, deadline scheduling, caption layout, speculative frame and roster policy in Cinemo while evaluating the candidate. The 0.13.0 report of a delayed buffered frame at 4.333 s alone cannot identify the cause of the delay.

## Prepare the opening shot before playback

The five paired sessions in a1ddde12-5102-44ac-bd4d-3964857b6c68 used the same 0.14.0 archive as the first draw repeat. With precompilation enabled, present the **same opening picture** twice more under the loading cover, before starting the audio clock. Neither time nor the roster advances. These two draws plus readback took a median of 45.2 ms, included in total startup. They use the existing Cinemo viewport and Maverick camera bank. Restrict this option to a stable, repeatable opening frame.

| Median over five runs | 0.13.0 | 0.14.0 with opening preparation |
| --- | ---: | ---: |
| Startup including readback, ms | 13,126.1 | 5,431.3 |
| First two rigs, p95 ms | 18.0 | 15.6 |
| Six rigs, p95 ms | 23.3 | 23.0 |
| Twelve rigs, p95 ms | 32.4 | 29.1 |
| Return to two rigs, p95 ms | 14.2 | 13.5 |

All initial and repeated picture checks passed. All 24 timings per group were retained. A separate run with --pictures matched all 101 RGBA hashes, including 96 moving samples, the opening picture and four group references. Do not use the picture run for timings. Run `node tools/qa/compare-cinemo-startup.mjs BASELINE CANDIDATE --precompile --prepare-opening` with two disposable copies. This passed the comparison on this PC. Precompilation alone still has a recorded failure below. Check other hardware before adopting the extra draws. Remove the loop to restore the previous path.

```js
// After the host's first draw at t, using its output canvas.
for (let i = 0; i < 2; i++) {
  v.draw(film, t, s)
  canvas.getContext('2d').getImageData(0, 0, 1, 1)
}
```

## First draw package repeat

Trial bbc5c92c-7ea5-4c43-8188-084c414d9066 used five paired launches with camera bank precompilation on 0.14.0. All picture hashes matched. Median startup fell from 13,227.8 to 5,648.6 ms. The warm p95 values (ms) for the 2 / 6 / 12 / 2 rig groups were 17.8 / 23.7 / 34.5 / 15.3 on 0.13.0 and 18.2 / 22.7 / 29.3 / 14.1 on 0.14.0. The no-increase test failed on the first group. Its second timed capture was the p95 sample in all five reference launches and four of the five candidate launches. Keep the full series, including those draws.

## Reproduce

For the paired run, execute `node tools/qa/compare-cinemo-startup.mjs path/to/baseline path/to/candidate` from Maverick. Both paths must be disposable Cinemo copies inside an .artifacts folder. Install 0.13.0 from its lock in the first and the archive matching Maverick's local release manifest in the second. The runner preserves old caches under the trial directory, alternates order, checks every picture hash against the first reference session, and fails if median total startup does not decrease or any median warm p95 increases. Treat noisy failures as a reason to investigate. Do not discard trials.

Use two disposable Cinemo snapshots with identical assets, including the Directed and Reaction sample projects and Cinematic Night Desk archive. Install the published baseline in one and the packed candidate in the other. Start with empty Vite caches, build each and run the following from each snapshot with the absolute Maverick QA folder in `$qa`. Run on idle hardware and alternate baseline and candidate order across five fresh Edge sessions. Store the actual archive hash with the reports.

```powershell
1..5 | ForEach-Object {
  $env:REVIEW_OUT = ".artifacts/preview-trial-$_"
  node "$qa/cinemo-startup.mjs"
  if ($LASTEXITCODE) { throw "Startup failed" }
}
node verify-pacing.mjs
node verify-pacing.mjs --reaction
node profile-night.mjs --reaction --check
node "$qa/cinemo-preview.mjs"
```

The startup script instruments the supplied benchmark. Compare first picture and 2/6/12/2 actor RGBA hashes as well as each repeat flag. Report unpack, mount, first draw including readback, their sum, shader count, wait, heap and warm frame distribution separately. The export viewport has no separate offscreen preparation. WebGL program log wait includes browser and driver synchronization. It is not a GPU timer.

The preview script runs a control and four removals individually on the development server. It preserves seeks and the host clock. Each `.artifacts/preview-*.json` records media seconds and monotonic milliseconds for presentation, painting, bank entry and return, and canvas copy. For picture 104 compare the end of preparation with the expected presentation time and the actual presentation. A late callback with an already prepared picture is different from a late bank return. Browser callbacks, long tasks and copy timings are supporting evidence. A bank return measures CPU submission, not GPU completion. Use the unmodified built profile for acceptance and require three complete, ordered 152-frame passes with no interval over 55 ms.

## Investigation

In an exploratory trace during another export, 56 WebGL program log calls occupied 20.9 of 22.1 seconds on the first draw. Inspection found 20 depth programs and many studio variants with differing morph counts. This run diagnoses blocking, it cannot establish a speedup. We tested grouping small relative morph layouts into multiples of eight slots. The trial left all five reference images per run unchanged. It still compiled 56 programs. We removed the grouping because several warm loads became slower.

| Median of five alternating pairs | Total startup | 2 rigs p95 | 6 rigs p95 | 12 rigs p95 | 2 rigs again p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Published 0.13.0 | 15194 ms | 18.0 ms | 21.9 ms | 31.3 ms | 14.2 ms |
| Grouped layouts trial | 14327 ms | 17.3 ms | 23.7 ms | 37.4 ms | 16.7 ms |

The benchmark includes opening Night Desk, mounting the viewport and the first draw with pixel readback. For the detailed timings see local trial aa963166-e033-4e93-9056-c50530bbd61f. The measured total includes the time waiting on shader compilation.

Keep the prior package and host workarounds available for rollback. No retirement recommendation follows from the exploratory trace.

## Batch shader compilation

For a 3D bank with many materials, pass `{ precompile: true }` alongside capture and attachment options in bank.render. The bank asks Three.js to queue the scene's material programs together once on a requested non-cel beauty view with the panel lighting active. Leave it out to restore the original first draw. This is synchronous and may include meshes outside the frame. Changing materials, lights or variants later can still trigger compilation. Keep the normal bank disposal and loading error paths.

Use the paired runner above with --precompile. The disposable Vite probe enables the option only for the candidate. Both sessions include a 640 × 360 Night Desk readback and 24 timed draws per warm group. All initial and repeated image hashes matched. Trial b9335561-5712-4e3a-8226-c65640a3a3b6 returned the following medians in milliseconds. Stage medians are independent.

| Stage | 0.13.0 | 0.14.0 option |
| --- | ---: | ---: |
| Open project | 251 | 242 |
| Mount viewport | 448 | 458 |
| First draw and readback | 12735 | 4551 |
| Program log wait inside first draw | 12060 | 3749 |
| Total startup | 13447 | 5262 |
| 2 rigs warm p95 | 19.0 | 19.8 |
| 6 rigs warm p95 | 23.7 | 24.0 |
| 12 rigs warm p95 | 35.0 | 34.3 |
| 2 rigs again warm p95 | 15.0 | 14.6 |

Both ran 56 program log checks on the first frame. Startup fell 61 percent. Two groups missed the strict warm timing goal. Used JS heap before mounting was 135.6 versus 135.7 MB and immediately after disposal 179.0 versus 216.7 MB. Garbage collection was uncontrolled. Do not assume equivalent peak memory or remove Cinemo's scheduling and warm-up controls on this evidence.

An independent five-pair repeat on idle hardware (1929030b-cb66-4186-8459-9bb3aceb4508) preserved the reference hashes. Startup fell from 12,036.6 to 5,026 ms. Warm p95 at 2, 6, 12 and 2 rigs again changed from 17.2 / 21.2 / 30.6 / 13.2 to 17.1 / 22.2 / 30.9 / 13.2 ms. Both studies missed the requirement that no group slow down. The groups differed between studies. Keep precompilation optional and measure on the target device before enabling it.

## Per-actor skin sharing

Models with several meshes bound to one skeleton previously uploaded the same bone transforms once per mesh. Maverick now keeps a single palette per actor when the ordered bones and inverse bind array are identical. Each mesh keeps its own bind matrix. Separate actors, reordered joints and distinct inverse binds stay independent. This runs during asset instantiation and needs no changes in Cinemo. To roll back, restore the previous package and recreate the viewport.

Run `node PATH_TO_QA/cinemo-startup.mjs --profile` separately in each disposable host. Set MAVERICK_PRECOMPILE=1 for the candidate. The diagnostic uses the public FrameProfiler3D around bank rendering, outside the capture readback. It yields between frames to collect GPU queries. Each group records 24 samples in profile-VERSION.json under REVIEW_OUT. Run the regular paired benchmark separately for acceptance.

| Rigs | Textures before / after | Median submission before / after, ms | Median GPU before / after, ms | Draws | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2 | 116 / 72 | 7.7 / 7.3 | 8.41 / 5.15 | 569 | 347,614 |
| 6 | 208 / 76 | 15.2 / 13.4 | 15.81 / 13.01 | 853 | 997,358 |
| 12 | 346 / 82 | 26.3 / 21.1 | 24.06 / 19.17 | 1,279 | 1,971,974 |
| 2 again | 116 / 72 | 6.4 / 5.3 | 8.14 / 4.96 | 569 | 347,614 |

These are single diagnostic sessions on the shader preparation candidate before and after sharing. All 96 queries returned timings per session. The published 0.13.0 control had the same texture counts as the earlier candidate. All five image hashes matched across all three sessions and each group repeated exactly. GPU and submission times can overlap. Texture counts include the entire viewport and do not measure bytes.

Five alternating pairs using the shared palettes (27272f58-55c8-4572-b42b-22cf54ad93fe) matched every image. Median startup was 15,955.5 ms for 0.13.0 and 5,714.5 ms for the candidate. Warm p95 was 19.9 / 25.8 / 37.7 / 15.2 ms against 18.1 / 26.6 / 36.6 / 17.7 ms. The six-actor and returning two-actor groups still failed the timing condition. Retain the host warm-up controls.

## Buffering and actor arrival

The Directed and Reaction runs each matched all 168 direct versus buffered samples on both 0.13.0 and 0.14.0. The built production Reaction profile with --check stopped on a 56 ms gap at 3.583 s, with 152 buffered frames and no omissions or reorderings. An isolated rerun on the same archive passed with maxima 55 / 54 / 54 ms over three 152-picture plays. After sharing actor palettes, a fresh production build passed all three 152-picture plays at 51 / 47 / 43 ms with no ordering errors. The separate development probe below recorded three runs per change. Each change is independent. These timings do not supersede the production failure.

| Removed | Longest interval on each play, ms | Missing pictures | Intervals above 55 ms |
| --- | --- | --- | ---: |
| Nothing | 54 / 54 / 53 | None | 0 |
| Deadline callback | 54 / 55 / 54 | None | 0 |
| One-picture buffer | 57 / 55 / 63 | None | 5 |
| Advance warm-up | 54 / 56 / 54 | None | 1 |
| Parked actors | 96 / 63 / 102 | Picture 21 on first and third plays | 4 |

At 4.333 s the control took about 7–8 ms from paint to bank return and another 25–38 ms before presentation. Without buffering, paint began at presentation and the copy finished 7–9 ms later. None of these observations reproduces the original 4.333 s spike under identical scheduling. One successful deadline removal does not establish seek, background or audio recovery parity on other browsers. Keep all four policies in Cinemo. Use the existing adapter to warm a visible pose for incoming actors. Shader preparation alone cannot guarantee that poses, shadows and textures are ready.

## Production playback timing on the first draw package

Use a disposable Cinemo build with the verified local archive. Run `node profile-night.mjs --reaction --check` before any experiments. The original build failed with two 56 ms intervals on its first play. A separate repeat failed with a 57 ms interval. Every expected picture was buffered and ordered. An interval slightly over 55 ms can display as 55 in the rounded logs. The test compares the unrounded value.

For a separate diagnostic, run `node PATH_TO_QA/cinemo-preview.mjs --production`. This timestamps the return from the offscreen canvas copy and the start and end of the visible copy. The longest interval on each of three plays measured 54.7 / 54.0 / 54.0 ms. The source copy returned 6.5 / 10.6 / 6.2 ms after the preceding visible draw. Subsequent waiting before the visible copy took 48.0 / 43.3 / 47.7 ms. At 4.333 seconds those waits were 34.2 / 40.8 / 20.1 ms. The original failures did not repeat at the same times during this trace. These timestamps measure browser calls, not GPU completion.

### Host timer experiment

The clock input experiment replaced the display callback timestamp with performance.now() while keeping Maverick's mediaClock. Both strict launches failed. A second experiment left both clock inputs unchanged. In Cinemo's src/main.tsx, keep the existing cancellation, visibility, sound and frame selection logic. For the one pending deadline, test this delay in milliseconds.

```ts
Math.max(1, Math.ceil((next - local) * 1000) - 8)
```

Waking early lets the existing tick check the current media position again. Do not advance a frame before it is due. Both initial strict launches produced maxima of 48 / 47 / 48 ms across three 152-picture plays. The earlier wake can increase callback frequency. This is a Cinemo scheduling choice. Keep the timer in Cinemo, preserve the Maverick clock and recheck power use and playback on target devices. Restore the original delay by removing the eight millisecond lead and the minimum delay.

Run `node PATH_TO_QA/cinemo-wake.mjs` from the built disposable project to compare the original and alternate builds. It verifies the number and order of pictures in both, saves the full control seek hashes, and applies the strict interval test to the alternative. It does not change the host source, original dist or Maverick package.

The paired production run b8d1a9ae-e86a-4154-a980-7473d5e870ea recorded one 56 ms gap on each control play. The earlier wake produced 49 / 49 / 50 ms maxima, no omissions or reordering, and identical full image hashes across 13 seek operations including three repeated positions.

### 0.14.0 candidate retest · 165

On the Windows Edge disposable adapter with package integrity beginning `sha512-V0praDFo`, both takes matched all 168 direct and buffered frames each. The original timer passed the strict Reaction check with maximum intervals of 50 / 43 / 51 ms. The paired run `33db0c18-cdf6-4237-9e4f-2014cb3fe29f` measured 46 / 43 / 45 ms with the original delay and 47 / 46 / 43 ms with the earlier wake. Each play delivered all 152 pictures in order. Seek hashes matched. This repeat shows no consistent gain from waking earlier. Keep the current timer and the 55 ms check. The earlier misses remain evidence of variability.
