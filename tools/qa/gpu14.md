# Single-surface browser qualification

Run locally, one GPU job at a time. Set M14_ISOLATED=1 for **every** build, probe, timing and report command and replace gpu14-browser with gpu14-isolated in staging paths below. Never mix directories or overwrite frozen evidence. In particular Office must have its own manifest so Vite cannot resolve the engine workspace by name. Each new build checks all filesystem modules under the staged installation and records the engine module count. Start in the repository with its locked development tools. Stage the original Circus, Kung Fu and Office example folders from the frozen c5e2795 revision in `.artifacts/gpu14-browser/reference/{circus,kungfu,office3d}`. Keep the 1.3.1 archive unchanged. The build checks its SHA-512 and the exact Three.js dependency.

For the optional private mixed consumer, stage its authorized original game under `reference/cards`, plus sanitized local `cards-fixture/lobby.json` and `cards-fixture/practice.json`. Use the same eight-card trial state in both arms. The original CardFinish.ts digest is `bb1a2947f772df60dfbd693694dd442e13eb3830e60dac9cfa0e2e0da6457b90` (SHA-256). Supply the reviewed local migration script via `M14_CARD_MIGRATION` as a filename directly under `.artifacts/gpu14-browser`. Its `migrate(dest)` edits only the isolated fixture. Retain the original coat shaders, print crop, two-times hand sampling, drag input and gameplay. The local trial scripts and consumer assets stay private. Never change a consumer pin.

If frame intervals spike while submission and GPU times remain low, run `node tools/qa/gpu14-run.mjs <label> --pacing arena` with the same isolated setup after staging the arena. The runner opens a blank page in a private browser. It records one minute each of idle animation callbacks, WebGL2 clears using the native 2D retained buffer, and WebGL2 clears with a transient buffer. Both use antialiasing, alpha and the same 1120 × 860 display. Compare callback timestamps and wall intervals in the separate `pacing-*` directory. No game or GPU timing queries run there. Do not subtract these times from game results or count them as qualification.

Run these commands with actual archive paths and a unique candidate label. Append `cards` to each game list when the private fixture is available.

```sh
node tools/qa/gpu14-build.mjs prior baseline.tgz circus kungfu office3d
node tools/qa/gpu14-run.mjs prior circus kungfu office3d
node tools/qa/gpu14-build.mjs candidate01 candidate.tgz circus kungfu office3d
node tools/qa/gpu14-run.mjs candidate01 circus kungfu office3d
node tools/qa/gpu14-run.mjs candidate01 --pairs circus kungfu office3d
```

For the later mixed game revision, use `arena` as a separate case. Preserve the original `cards` comparison. The arena reference under `reference/arena` has a different game-managed WebGL surface and a hand with shared depth. Its sorted source SHA-256 is `4074b93cb344f6269dcf01b9f75846ee62b0f96ddfcf53445996b6d05f6f1386`. Verify the approved private scripts before running. The local `inject.mjs` applies the same trial-only pose controls in both arms. In the candidate, use the supported engine shader image APIs to draw the unmodified consumer material and relief shaders with the same camera and lighting. Keep model geometry, poses, layouts and art on the game side.

```sh
node tools/qa/gpu14-build.mjs prior121 release121.tgz arena
node tools/qa/gpu14-build.mjs prior baseline.tgz arena
node tools/qa/gpu14-build.mjs candidate01 candidate.tgz arena
node tools/qa/gpu14-run.mjs prior121 arena
node tools/qa/gpu14-run.mjs prior arena
node tools/qa/gpu14-run.mjs candidate01 arena
```

The 1.2.1 package digest comes from the consumer lock. The arena candidate requires both original image sets before it can start. Keep each frozen source digest and package intact. The fixture uses `Draw.paintLayer` with a transparent screen image to preserve static controls and swipe caches. The orientation controls use front, back, edge at π/2, tilt at pitch 0.26 and yaw −0.43, a second light at that tilt and an opening pack at 0.428 seconds. Card centers are (560, 430) with width 330. The inspector and practice match also use the game's own inputs. For ten additional context losses set `M14_RECOVERY=1` during the arena probe. Keep the restored screenshot for separate review. Compare against 1.2.1 separately with `--pairs121`. Do not combine results across the two game revisions or install either candidate in a consumer checkout.

New probe receipts distinguish launch including warmup, steady input, scene changes including material poses and practice, and teardown. Counters restart between phases. Context counts are cumulative, visible canvases and pending callbacks are snapshots. The teardown check runs 160 ms after unmount. Older results without separate counters retain their original scope. Keep the application upload counters separate from same-context GPU render-target operations.

The initial probe freezes each original frame in `reference/<game>/checks` and rejects changed gameplay, extra GPU contexts, duplicate visible surfaces, frame copies or a screenshot with mean RGB difference above 2/255 or more than 1% of pixels above 12/255. Use the same browser build, adapter, 1120 × 860 viewport, DPR 1, seed 111 and 120 fixed steps. Inspect images and play separately. The game probes cover keyboard movement, inspection tilt, lobby and the practice hand. Labels beginning with `diagnostic-` substitute the locally compiled renderer for debugging and cannot qualify.

The paired run performs five alternating pairs of fresh launches. Each arm uses at least 60 seconds of steady play. Each presented step advances 1/60 s. The instrumentation records main-thread step time, frame intervals, GPU timer samples every fifteenth step when available, heap, cold start and separate screenshot duration. It measures the first GL context only, so the original mixed consumer's extra contexts and browser compositing are excluded from that GPU timer. Report them separately. Per-process high-water marks are an upper estimate, not a simultaneous peak. Windows GPU process memory snapshots include browser overhead. Missing counters remain unknown. Read each arm's `receipt.json` and the corresponding `series-*/results.json` before any timing claim. Record the active archive digest and retain failures.

Run `node tools/qa/gpu14-report.mjs candidate01 circus kungfu office3d arena` to audit saved results offline. Each output line is one series. Frame, CPU and GPU arrays are the median of each arm's p50, p95 and p99 in milliseconds. Startup and capture are percentiles across the five launches. JS sizes are bytes. Memory values are medians in MiB. Draws and transfer totals are from the separate short probe. Use its sample count when comparing totals. A missing counter stays null. The report rechecks the five pairs against raw samples, packaging metadata and gameplay and image probes. Review inconsistent timing between launches and inspect the images before accepting a change.
