# Maverick 0.13.0 comparison record

This is local evidence for [MAV-145](engineering/tasks/MAV-145.md). Publication and application migration remain with the owner. The test copies are disposable. Neither app is a dependency of Maverick. Avatarium creates and fits assets and edits animations. Maverick interprets the released data and evaluates runtime physics and rendering. Cinemo directs and encodes films.

**Local verdict.** The 0.13.0 package implements the approved engine changes. The five matched falls, six character files and 13,230 film frames passed their comparisons. Keep the existing application implementations available. Strict interactive timing, garment appearance and Avatarium's own wardrobe and pattern checks still prevent a blanket switch.

## Follow-up before commit

The current 480,242-byte archive has integrity `sha512-Airl5Xf1qoIrBaAZ0rlkYeygF8miUVUxmM9bZBRFdessoiitXrvR+ZMu+EtrFMXmmR5yKKdw7mvha6aLqnFG+g==`. The earlier measurements below identify the builds on which they were taken.

- **Maverick timing.** Fixed the fallback loop mixing epoch and elapsed time and accumulating draw cost. A 40 ms first callback at 10 Hz previously triggered an update. The regression test now requires zero updates until the next 61 ms arrives. Browser animation callbacks are unchanged.
- **Maverick clothing.** Reduced temporary vector work and rejected separated points before the expensive contact calculations. Both archives produced the same position and normal digest over twelve actors and 3,600 timed poses plus 60 warm-up ticks, `652c033c3966b0a08109fecac3b7f5daae15215454c136579c74798d2c7914eb`. Reproduce with `garment-performance.mjs --replay`. The full outfit digest also matched across 540 distinct frames. The cold run missed one deadline. [Preparing the solver during loading](MAV-145-PHYSICS.md#prepare-an-outfit-during-loading) cost up to 39.66 ms per trial and left zero late corrections in the prepared run. The falls, fabric, hair and six GLB comparisons passed again.
- **Maverick live preview.** Eliminated a repeated linear scan of the changed part list for every mesh. The browser checks cover empty, partial and duplicate selections. In an isolated Avatarium copy both editor modes reached 59.99 fps with 60 distinct fits each, no rebuilds and no geometry failures. Three paused inputs reached more than 17 ms (maximum 19 ms) and one playing input reached 18 ms. The integrated test includes the host's fitting, scheduling and inspection. Keep this strict test open. The wardrobe and pattern failures below exercise Avatarium's own code.
- **Cinemo audio.** Two calls to Cinemo's `mix` for The Last Bell differed at 56,446 of 1,543,500 channel samples without a Maverick render. Encoding the same mixed PCM twice using Cinemo's MP4 path and a static 64 × 64 canvas gave identical decoded audio. The application mixes before calling `captureRange` and its encoder computes its own sample boundaries. The experiment isolates variation upstream of encoding for this fixture. It does not establish the cause of every soundtrack difference.
- **Retest scope.** Type checking, build, 527 automated tests, clean archive consumers, demo and browser checks, 65 Cinemo tests, 139 shot records, 17 sampled Last Bell frames, and effect checks passed. The 17 pixel hashes matched 0.12.0. The complete 20-film comparison below is from the prior archive. No cinematic modules changed during the follow-up.

### Separating timer delay from CPU work

Each row uses five isolated 60-second runs. The original timer used one timeout, which could fire early or late. The revised diagnostic wakes up to four milliseconds ahead and yields until the scheduled instant. This costs extra CPU in the test runner. The engine does not poll for frames. Neither run dropped or repeated a pose. All 36,000 ticks in each run set completed their computation in under 16.67 ms.

| Runner | Actors | Solver workload median ms | p95 ms | Late ticks out of 18,000 | Age above 17 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previous archive and timer | 12 | 0.96–0.97 | 1.20–1.29 | 23 | 5 |
| Current archive, original timer | 12 | 0.73–0.75 | 0.96–1.20 | 17 | 11 |
| Current archive, revised timer | 12 | 0.69–0.73 | 0.92–0.96 | 0 | 0 |
| Current archive, revised timer | 1 | 0.10–0.11 | 0.15–0.16 | 0 | 0 |

Run `garment-performance.mjs --legacy-timer` for the original timer. The longest wake delay was 23.03 ms. The original timer also began 1,693 ticks early across both actor counts. The revised run started none early. Twelve-actor CPU use per minute went from 2.92–3.59 seconds with the original timer to 4.84–6.56 seconds with the revised timer. These are scheduled CPU measurements, with no guarantee of presentation timing.

## Inputs and controls

The published 0.12.0 baseline had integrity `sha512-EjQIPb8I4G6EgR1Z5E/E7fxl+a+YLQbar59X33PeFXQRFpwP0DQ2jUFdNRV9R6H+tJyoda6InkXy9f3Cj+4T7Q==`. The [version investigation](engineering/tasks/MAV-145.md#version-evidence) covers 0.11.0. The staged 0.12.1 cleanup was tested separately from 200 files read from the index. Type checking, 108 renderer tests and 44 contract tests passed there. The new tests used the working tree and packed releases.

- The applications ran in separate directories under ignored local artifacts on Windows, Ryzen 7 5700G. Tests used Node 22.24.0 for Avatarium, Blender 4.5.3 with auto-execution disabled, Node 22.12.0 for Maverick and Cinemo, and Edge 159.0.4402.72. Software WebGL results describe that renderer. They do not predict headset or mobile timings.
- The application copies retain the original public imports. Each had its own install. The baseline used a registry lock. For local candidates the disposable version checks verified the file dependency and tarball integrity. The runtime modules were compared to the staged build. The Avatarium copy enumerated the new module URLs and rebuilt its browser hash list. The film copy staged the original assets in the preview server's public directory. Keep the registry requirement in real projects.
- The first combined local archive with character, lighting, camera and physics changes was 477,784 bytes, integrity `sha512-Ts+8c0hA2SYEs4rcMyz+d5O5bfRdp0w8nVJHWFOhm6nKFlAQnZN5mscaEiYbotSK0/nHPf286opHc3mSs2s2lA==`. A later archive added particle age and restart tracking, corrected text overflow and updated guidance. Its 478,646 bytes had integrity `sha512-h03L015JxWLm1ZT2eopI4krIoVAVY8C8VQIEM40hozS6HKDUwV4UmuWVbmgPf6pa7+PJlLQ+yuTQAIW4KCHAfQ==`. The two comparison applications verified the latter archive, including 54 renderer modules. The third local package was 479,625 bytes with integrity `sha512-YmT7uvS+eIihe9JOPZmSX4xHuWnmWbXmcvzFqHI+fzrFbcYwL304mXvuinyDe2tPSuxq28UZ/vI1N/UUlOtvXw==`. Each isolated application checked 55 installed renderer modules against the built files. Only the three garment modules differed from the second archive. Avatarium's restricted server needed 66 verified routes in this test. Rebuild the application's approved module map and hashes when adopting a new version.
- The corrected 479,756-byte package has integrity `sha512-NQyE5PBhGU0MqAu3n2jcLEdqVjjM6G55NX3n1yHbsryv3S7l3R/SqE8oVsUSq9VKZsjea+UGl7DqaBky6tOLsQ==`. The only runtime changes from the third package are the focus shader and removal of references to unpublished debugging maps from the CommonJS and ES module entry points. Both disposable application installs checked this archive and all 55 renderer modules.

## A1 and A4 · Export, load and sample

The independent Blender check reported joint drift below 0.001 mm in each round trip. In Edge the packed engine loaded three dressed GLBs and the three reimports. At frames 0, 1, 7 and 12 the maximum drift across 55 joints was 0.002138 mm for Rowan, 0.001810 mm for Amara and 0.002173 mm for Ellis. The agreed limit was 2 mm per joint. Maximum local and world angular differences were below 0.00027 degrees. No skin-weight vertices went unmatched. The material texture roles matched. These are numerical checks. They do not establish perceptual identity of every seam, hair strand or trim piece.

The final package also captured the walk at 0.125 s in realistic and cel shading at 192 × 192, with the same camera and light. Out of 36,864 pixels per comparison, Rowan had 7 and 7 pixels respectively with a channel difference greater than one level after Blender, Amara had 5 and 4, and Ellis had 0 and 0. The largest full-frame mean absolute RGB difference was 0.00396 levels or less on a 0–255 scale. No visual pass threshold was assumed.

Use [the interchange guide](../packages/render3d/INTERCHANGE.md) for palette order, typed buffers, geometry, facial layers, sockets and stable asset reuse. The real GLB check uses a synthetic helmet. Replays, repeated reads, independently posed borrowers and swapping while moving also have redistributable fixtures. Avatarium owns the actual fitted variants and bake writer.

## A2 · Falls at a fixed 60 Hz

The Avatarium master GLB SHA-256 is `e5bc4023555b5c85ed463e69c10ddf81d0d384bbad197d04fe1f8a435217e4ef`. The reference fall fixture SHA-256 is `41e4b945045f7e9a679abf00eaf220dcf75c6932834d20c4f167c9e90a106399`. Each row compares matched starting velocities with 16 bodies, 15 links, 4 substeps, 32 iterations and 240 output frames. Times are solver medians under concurrent load, using the third archive for the candidate. The 479,756-byte package has identical physics modules.

| Case | Pelvis cm 0.12.0 → candidate | Maximum gap mm 0.12.0 → candidate | Step ms 0.12.0 → candidate |
| --- | ---: | ---: | ---: |
| Idle | 84.37 → 9.20 | 74.0 → 8.03 | 17.60 → 2.02 |
| Deliberate spin | 44.00 → 5.82 | 49.5 → 5.35 | 24.54 → 2.16 |
| Chest | 78.97 → 1.80 | 91.5 → 2.30 | 24.84 → 2.08 |
| Shin | 80.05 → 8.32 | 73.1 → 3.75 | 24.99 → 1.97 |
| Hand with motion | 77.22 → 8.57 | 131.7 → 0.87 | 26.10 → 1.83 |

Published 0.12.0 passed 0/5. The installed candidate passed 5/5 matched and 5/5 direct impacts, including momentum checks and the stricter floor limits. The spin case cleared the 4.9 mm floor target. Chest and shin each delivered −45 N·s. The inherited run retained total −49.47 N·s. Keep the old launch operation only for callers expecting that behavior. Use [impact and contact examples](MAV-145-PHYSICS.md) for the new path. Avatarium still has a lower pelvis on some individual cases, particularly the shin hit. The measurements support the thresholds, not universal physical or artistic superiority.

The separate five-iteration comparison passed the five thresholds at 1.23–1.55 ms median. Its largest gap was 24.57 mm, versus 8.03 mm at 32 iterations. Use the 32-iteration result for quality comparisons.

## A3 · Cloth and hair

The packed comparison used the original fabric fixture with SHA-256 `89180dd1f0dc41dd8f8940cf00253a4494df6363f7467050fccbc5dd378666e5`. Ten pins held over 60 steps. The separated-vertex triangle crossing cleared and all seven hair configurations recorded zero depth-grid flags. The 40 g and 160 g running presets produced 44.62 mm of tip separation, compared with 0 mm in the original engine binding and 31.53 mm in Avatarium. Greater displacement alone does not prove better drape. Recalibrate authored response before migrating presets.

The same comparison also tested wind and slower movement. These are maximum tip differences between the two weights in millimetres. The same presets do not yet give interchangeable movement.

| Motion | Wind m/s | Avatarium | Maverick |
| --- | ---: | ---: | ---: |
| Rest | 0 | <0.01 | 0.02 |
| Walk | 0 | 15.22 | 4.05 |
| Run | 0 | 31.53 | 44.62 |
| Rest | 3 | 44.57 | 16.00 |
| Walk | 3 | 45.16 | 21.39 |
| Run | 3 | 28.04 | 59.35 |

The separate 48-control exercise reposed four garments at weights 15, 50 and 90. Avatarium's independent triangle reader found zero visible skin intersections and the solver reported zero unresolved pairs over 270 fall and 270 action frames. Large displacements need visual review. See the [cost and per-outfit breakdown](MAV-145-PHYSICS.md). This check excludes rest fitting and cutting defects in the source pattern library.

## A5 and C6 · Reuse and packaging

Tests cover prop pivots, failed swaps, non-human joints, isolated borrowers, live and baked profile authority, profile fallback, end contacts, fixed-tick sweeps and presentation rate changes. The [descriptor guide](../packages/physics-contract/README.md) documents discrete sweep limits. The models for some equipment and tier changes are synthetic. The [download measurements](LEAN-IMPORTS.md) used a worker and cold browser frames. No Three.js module loaded for any of the four new narrow paths.

Avatarium's 14 graphics checks passed on the baseline and second package. Its extended suite passed 8 of 11 on the baseline and the first package. Both recorded the same three failures. The strict wardrobe test flagged top flight, the pattern sweep recorded 218 failing cases and blends recorded 3. These checks exercise Avatarium's own garment and pattern code. They remain open with that team. They are distinct from the engine's independent posed-surface test.

### CPU garment timing

The [benchmark](../packages/render3d/test/garment-performance.mjs) ran on the installed package at 60 scheduled ticks/s. Each actor had a 170-vertex panel, 24 controls, ten pins, one body proxy, three iterations, posed guidance and normal updates. Every run warmed up for 60 ticks before 3,600 measured ticks. Ranges below cover five runs per workload. The loaded trials overlapped film and other tests. The isolated trials ran after the other jobs stopped. The benchmark measures CPU work and scheduler delay. It excludes rendering, GPU presentation and fitting an authored outfit.

| Load | Actors | Fresh poses | Ticks/s | p50 ms | p95 ms | p99 ms | Worst ms | Work >16.67 ms | Late ticks | Age >17 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Isolated | 1 | 18,000 | 59.99 | 0.12 | 0.16–0.18 | 0.18–0.28 | 0.30–0.61 | 0 | 0 | 0 |
| Isolated | 12 | 216,000 | 59.98–59.99 | 0.96–0.97 | 1.20–1.29 | 1.37–1.48 | 1.61–6.94 | 0 | 23 | 5 |
| Loaded | 1 | 18,000 | 59.99–60.00 | 0.17–0.18 | 0.36–0.40 | 0.52–0.57 | 0.82–15.59 | 0 | 8 | 6 |
| Loaded | 12 | 216,000 | 55.86–59.99 | 1.09–1.49 | 1.63–34.08 | 2.01–74.28 | 5.19–289.35 | 878 | 2,889 | 2,810 |

No repeated or skipped geometry samples were observed. The runner processes queued ticks even when late. The last two columns measure age since scheduled input, including timer delay. Isolated age p95 was 14.26–14.34 ms for one actor and 15.00–15.12 ms for twelve. Maximum age reached 16.48 and 23.17 ms respectively. The twelve-actor case missed the strict delivery target.

In isolation, cold import through first pose took 89.53 ms. Per 60-second run, process CPU time was 656–1,485 ms for one actor and 2,751–4,516 ms for twelve. Batch release took 0.041–0.117 and 0.028–0.263 ms respectively. The separate 200-actor lifecycle test kept all instances resident at once. Construction and first poses took 38.65 ms. Heap use rose from 20,810 to 31,470 KiB and measured 31,693 KiB immediately after disposal without forced garbage collection. Release p50/p95/p99/worst was 0.003/0.004/0.006/0.022 ms per actor. These heap samples do not establish long-term memory stability.

### Interactive fitting

Five live fit scenarios passed with the published and candidate versions. The sixth, the strict body slider check, missed the required frame rate and 17 ms deadline on both versions. We reran the same 1280 × 800 Street walk test consecutively after all film jobs ended. Each row had 60 requests, 60 unique completed fits, no audit failures and no repeated poses. Time includes host work. The editor's live fit and viewport files, the test driver and Maverick's live skin module matched between the two copies. A single pair of runs cannot isolate the cause of the timing difference.

| Installed engine | Playback | FPS | Inputs older than 17 ms | Oldest input | Settled |
| --- | --- | ---: | ---: | ---: | ---: |
| 0.12.0 | Paused | 57.12 | 22 | 22 ms | 22 ms |
| 0.13.0 | Paused | 56.33 | 36 | 22 ms | 22 ms |
| 0.12.0 | Playing | 56.76 | 20 | 28 ms | 18 ms |
| 0.13.0 | Playing | 56.20 | 31 | 26 ms | 18 ms |

Keep Avatarium's current editing path and compare again on representative hardware. A CPU garment benchmark alone cannot qualify the complete editor or its GPU preview.

## C1 through C5 · Film playback

See [controlled lighting, glass, text and paint comparisons](RENDER-COMPARISONS.md) and [camera and frame delivery examples](CAMERA-PLAYBACK.md). A separate read of the editable projects matched 139 directed shot records to scene-local keys. Across 2,571 samples including reverse order, the largest difference in lens, position or target was 7.11 × 10⁻¹⁵. The comparison used identical actor marks, world offsets and millisecond rounding. The archived shots did not contain a second panel. Independent panel sampling was checked separately. Timed travel matched Cinemo's blocking function at 120 points including zero-duration turns, and the external clock matched 480 jittered or delayed callbacks.

The disposable preview also bypassed Cinemo's warm-up and extra transition render. Repeating 27 samples around two passers' entry and exit in Night Desk – Reaction gave no pixel channel difference above one level. The regular pacing test matched all 153 direct and buffered frames exactly. Repeating both sides of the Last Tram transition preserved each scene. Moving an explosion origin to a nearby posed joint in three directed action shots translated the sampled particle by the expected vector within 0.00000004 m. This measures the engine transform only. Cinemo must still specify the intended contact joint or world position for each cue.

A separate check used 185 particles for each of the three explosions with seeds 509, 510 and 537. Repeated updates, backward seeks and restarts reproduced every active particle's position, age, cycle and start time against a fresh emitter. The same test included rain in Night Desk and rain and wind on either side of the Last Tram cut. Keeping time continuous versus starting a new effect is a cue decision.

All ten 0.12.0 reference films rendered in a fresh output directory. Full decoding, player checks, frame counts and durations passed. Every video stream matched the corresponding saved native-overlay reference. Seven decoded audio streams matched exactly. Last Stand, The Last Bell and Aftermath had correlations above 0.999997 and difference levels below −77 dBFS. The gallery audit, reference gallery, overlays, native passes, pacing, loading, controls, movie, cameras and direction checks passed after supplying all fixture inputs. The sample gallery required a separate copy of the archived gallery and both cast archives. This is distinct from the full-film checks.

An early candidate differed on 182 of 420 decoded frames in The Last Bell. This repeated in a second export. Of 17 uncompressed samples, four had one or two changed pixels each. Substituting only the old optics implementation, then disabling just the new blur taps, isolated the difference. The default material now compiles without the extra taps. All 420 decoded frames matched the published baseline on the next full export. The scene and camera settings were unchanged.

The second candidate also differed on 919 of 6,615 decoded cinematic frames. After the focus correction both treatments were exported again in full from the 479,756-byte package. Both passed complete decoding, duration, channel, cue and player checks. The comparison script measured **zero changed video frames** against the matching 0.12.0 treatment for all ten originals and all ten cinematic cuts, 13,230 frames total. These results apply to the existing shot settings. The new optional treatments are covered by the separate controls.

Decoded PCM audio matched in 16 of 20 exports. The Last Bell and Aftermath in the original set, plus Last Stand and The Last Bell in the cinematic set, had correlations above 0.999996 and RMS differences below −76 dBFS. Playback and channel checks passed for both cuts. Exact audio parity failed for those four exports. Cinemo retains sound scheduling and encoding.

## Package and demo checks

Type checking, the build and 328 project, example and editor tests passed. The renderer passed 143 tests, the descriptor contract passed 45 plus its offline consumer, and all 10 release tests passed. The CLI, editor wizard, frame, map and menu workflows passed in local offline mode. Fresh archive consumers exercised the platformer, top-down, isometric, mixed 2D and 3D, loading, effects and camera paths. No demo directory or adjacent application was required by the installed package.

The final archive passed 65 Cinemo unit tests and the shot, travel and clock comparisons. Avatarium passed 32 fast tests on the third archive and verified all browser module routes on the corrected archive. The corrected build passed 13 of 14 graphics tests in one run. The 500-member cast test timed out while films rendered and passed on a separate run with the original timeout. No checks were removed. Browser checks covered ten demos, nine tutorial pages, controller simulation, the Office asset retry, portal loading recovery, camera push, warmth and focus reset, surface paint, the 3840 × 2160 finish check and capture cancellation. All 79 files in the five rebuilt example exports matched the portal by SHA-256. The Office source server and browser test now share module resolution, including the public production entry. The Circus test uses a Node-specific managed project adapter without changing browser project registration.

## Reproduce the comparisons

1. With the repository toolchain installed, run `npm run typecheck`, `npm test`, `npm test --prefix packages/render3d` and `npm run build`. Run `node tools/qa/npm-candidates.mjs --local-only` in an npm environment with `npm_execpath` pointing to npm's CLI. Install the resulting archive from `.artifacts/npm` in fresh directories. Use separate copies for the published 0.12.0 package.
2. Copy the reviewed Avatarium test project under an ignored `.artifacts` directory. Use its pinned Node and private assets. The reference helpers and independent triangle reader must be present. Run the [Avatarium plan](AVATARIUM-RUNTIME-PLAN.md) checks from the copy. Run `node <Maverick>/packages/render3d/test/avatarium-falls.mjs --baseline` in the reference directory. In the candidate directory run the same script without the flag, followed by `avatarium-fabric.mjs`, `avatarium-outfit.mjs` and `garment-performance.mjs` from the same test folder. Use a new copy if a source hash changes. The harness checks the reference structure and logs the measured hashes.
3. Set `MAVERICK_GLBS` to the directory containing all six GLBs and `MAVERICK_RENDERER_DIST` to the installed package's `dist/render3d`. From Maverick run `node packages/render3d/test/browser.mjs --interchange`. Clear both variables before other tests. Run the same browser script without flags, with `--actors` and with `--delivery` in separate invocations.
4. In two isolated Cinemo copies follow the [film plan](CINEMO-RENDERING-PLAN.md). Keep source archives identical and use fresh output folders. For each version, run the host's render, full verification and player scripts for the original treatment and again with `CINEMO_CUT=cinematic`. Compare **the same treatment** in both directories using `node tools/qa/compare-films.mjs <reference-output> <candidate-output>` from Maverick. This uses FFmpeg to check every decoded frame, timestamp and length. The host's own checks compare creative variations and audio separately.

## Migration and rollback

Keep one writer per channel. Compare separate runs and migrate behind the application's own switch only after checking the published version. Restore the previous package lock, import map, asset hashes and writer to roll back. No host files or production settings were changed.

| Channel and callers | Candidate | Decision and fallback |
| --- | --- | --- |
| Avatarium loader, previews and release validation | `/cast`, `/production`, `/render3d` | Pilot read-only GLB checks and typed samples. Preserve source fitting, authoring, release and independent reimport checks. |
| Ragdoll and clothed falls | `/physics` validated profiles and `/production` impact | Test authored probes, rest axes and inherited motion. Keep Cannon available until the application validates feel and real bindings. |
| Hair, cloth, secondary joints, workers and contact bakes | `/production` guides, contact surfaces and dense correction | Pilot a single recorded channel. Retain the fitter, workers, GPU authoring and full outfit implementation for live editing until performance and visual checks pass. |
| Sprite and rig combat, preview and crowd | `/physics`, `/production`, `/crowd` | Use fixed ticks. Persist action ID and phase on tier changes. Keep damage in the game. Preserve old selection if a profile cannot be resolved. |
| Cinemo keys, blocking, light and focus | `/cinematic`, `/color` | Preserve stored grades and per-key zeros. Convert only a new normalized control. Compare each approved shot before enabling new surface or blur settings. |
| Effects, captions and timing | `/production`, `/cinematic`, `/render3d`, `/tween` | Use scene time for continuous emitters, cue time for fresh bursts and final graphics for sharp captions. Keep cue ownership, editorial overrides, sound scheduling and encoding in Cinemo. |
