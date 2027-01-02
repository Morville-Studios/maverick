# Camera timing and repeatability · 29 December 2026

[Complete distributions by run](camera13.csv) from [camera-cost13](../../tools/qa/camera-cost13.mjs). Edge 159, Windows, five alternating pairs per profile, at least 60 seconds per arm. Blank cells indicate unavailable metrics. Measurements use separate isolated installations. Durations are milliseconds. Frame limits remain p95 ≤16.67 and p99 ≤25. Data from different adapters must never be pooled.

## R13-02 · 432 × 432 character previews

Edge switched adapters during the original series after 59 matching AMD launches. The comparator rejected the changed GPU. A first NVIDIA attempt stopped at a repeat mismatch on the baseline. The completed NVIDIA series retained pixel failures and returned a failing exit status after collecting all 160 runs. Asset order 0–3 in the CSV is Berry, Celia, contrast and LuNYX. Before means 1.2.1 and after means candidate. Each row below gives the median of five warm p95s, off then on.

| Character | Candidate forward | Candidate reverse |
| --- | --- | --- |
| Berry | 2.2 / 1.6 | 2.5 / 1.4 |
| Celia | 2.7 / 1.7 | 3.0 / 1.7 |
| Contrast | 0.9 / 1.0 | 1.0 / 1.1 |
| LuNYX | 2.0 / 1.4 | 2.0 / 1.4 |

All seven geometry hashes and memory estimates matched for every actor. Exact pixel comparisons failed in 41 runs, all 40 contrast runs across both builds plus one candidate LuNYX reverse run without preparation. A separate contrast probe observed 11 one-level differences. Turning off multisampling in a diagnostic changed the rendering contract and is excluded. Keep preparation optional. See [full panel transitions](transitions13.md) for the separate delivery workflow.

## R13-03 · 960 × 540

The Radeon clock alone measured 18.2 ms median p95 for idle, simulation, draw and forced completion. The initial 12 controls were interrupted by a module fetch failure. On RTX 3060 the complete 15 controls had median frame p95 8.5 ms each for 1.1.0, fallback and local atmosphere. Worst p99 was 50.1, 33.4 and 33.5 respectively. Idle and simulation stayed at or below 8.5 ms p99 across five rounds. Draw reached 33.3 and forced completion 50.0. Submission and idle timing alone cannot account for these spikes. GPU waits and host scheduling remain unresolved. The timing gate failed.

## R13-04 · 1920 × 1080

Radeon integrated graphics. Before is the initial M1–M7 build and after is the updated candidate. Use two 320 × 180 feeds, two half-resolution fields with 12 samples, 1024 shadows, filtered hair and seeded effects. All 140 arms finished. Median frame p95 went from 36.6 to 38.6 with one actor and 125.1 to 116.7 with six. Candidate GPU p95 was 36.66 and 107.57. Removing both feeds for diagnosis reduced GPU p95 to 16.93 and 73.80. Candidate offline capture p95 was 111.1 and 359.5. The full workload failed both timing gates. No fidelity reduction or default change. No evidence supports moving this GPU workload to Rust or WASM.

## Installed renderer regression

Hardware checks failed for video decoding at 0.35 s (0 instead of 8), density fallback restoration (100), replay seek 1890 and atmosphere seek (218 changed pixels). The same four tests passed on SwiftShader, including 9,646 frames and 128 seeks. A fresh RTX take12 run passed on 1.2.1 and 1.3.0. Preserve the intermittent decode failure and the other hardware failures. Investigate the decode boundary and GPU sampling separately. Software success alone cannot qualify the RTX path.

See the [isolated repeat investigation](repeat13.md) for controls and rejected trials.

## Location of RTX stalls · 29 December 2026

Reclassified the original [35 sustained controls](stalls13.csv) without another timing run. A stall here is a callback timestamp gap above 25 ms. The counters classify stages longer than 16.67 ms in the same observation, not the cause of a particular displayed frame.

- Out of 35,946 idle and 35,963 simulation-only intervals, 6 and 4 respectively exceeded 25 ms. All ten included a long wait for the next callback.
- Of 34,842 ordinary draw intervals, 148 exceeded 25 ms. One included a long submission, 147 included a long post-submit wait, none a long simulation.
- In the forced-completion arm, 823 of 31,683 intervals exceeded 25 ms. Of those, 822 included a long post-finish callback wait and none a long synchronous finish call. One stayed below the per-stage threshold in each measured stage.
- In the instrumented 1.1.0, fallback and local atmosphere arms, 685, 180 and 438 intervals respectively exceeded 25 ms. Only 7, 4 and 3 of those had a same-row GPU sample above 16.67 ms. Two local GPU samples were unknown. No long simulation or submission in those rows.

A browser callback timestamp is not a scanout measurement. Timer queries omit presentation and can reflect a different point in the queue. The dominant observed gap is outside the measured simulation and JS submission. A faster numeric kernel has no demonstrated remedy here. Keep the gate open pending a correlated presentation trace on the qualification machine.

For the separate R13-04 scene see [repeated directional shadows](feed-shadows13.md). The full-detail six-actor workload remained above budget on the discrete adapter and the isolated change was rejected.

## Trace protocol · 29 December 2026

The existing profiler separates submission, GPU and scheduling. To correlate browser presentation events use the installed [Playwright 1.66.1](https://github.com/microsoft/playwright/releases/tag/v1.66.1) [Chromium tracing API](https://playwright.dev/docs/api/class-browser#browser-start-tracing) and [browser timeline](https://developer.chrome.com/docs/devtools/performance/reference) in a disposable Edge profile. No screenshots or user sessions. No new dependency, engine instrumentation or browser configuration. Retain traces only in local QA storage. Raw CDP would add stream and lifecycle handling. OS-level capture would need broader permissions. Trace overhead can change pacing, so use only for diagnosis alongside the unchanged benchmarks. The decision is reversible by omitting tracing.

## Packed RTX follow-up · R13-03

Two diagnostic 60 s runs used the existing 960 × 540 cost fixture with a marker on every requestAnimationFrame callback and the benchmark, blink.user_timing, devtools.timeline and gpu tracing categories. The analysis excluded the 24 warmups. It counted only instantaneous SendBeginMainFrame events, excluding duration records with the same name. Each arm had 7,199 callback intervals and 7,198 Display::FrameDisplayed intervals within the marked span.

| Control | Callback timestamp p95 / p99 ms | Display event p95 / p99 ms | Longest display event gap ms |
| --- | ---: | ---: | ---: |
| Draw | 8.5 / 8.6 | 8.514 / 8.562 | 16.825 |
| Draw and force completion | 8.6 / 8.6 | 8.542 / 8.608 | 16.547 |

Neither trace reproduced a >25 ms gap. This does not identify the cause of earlier stalls. Browser events do not verify headset or physical display output.

**Untraced retest passed 15/15 on the RTX 3060.** [Per-run measurements](presentation13.csv) use Edge 159 with D3D11. Run `node tools/qa/camera-cost13.mjs <1.1.0 install> <verified 1.3.0 install> <empty results directory>`. The original 1.1.0 renderer and fixture digests match the earlier study. The candidate uses the verified archive, ordinary rendering and no offline accumulation. Five rounds alternated order. Every arm ran at least 60 seconds. The highest frame p95 was 8.6 ms and highest p99 was 8.7 ms against 16.67 and 25 ms limits. The 35,943 baseline, 35,955 fallback and 35,994 local atmosphere intervals included 5, 4 and 0 gaps above 25 ms respectively. All intervals remain in the distributions.

No live renderer optimization was applied between studies. Treat this as a passed RTX retest with variable prior results, not a speedup or a resolution of the original stalls. The Radeon and six-actor results remain separate. Local diagnostic trace files are restricted to the test profile and retained for engineering review until the timing investigation closes.

## R13-03 · Radeon Chromium retest, 30 December 2026

[All 35 runs](radeon161.csv) used headless Chromium 161.0.8219.4 on Windows, WebGL2, ANGLE Radeon 0x1638 D3D11. Set EDGE for the test process to the installed Chromium executable. Run camera-cost13 as above with installed 1.1.0 and archive 8fb9550d, then use a separate output folder with --clock. Fixture SHA-256 20d0488d7546261cf94d709bae68d8b83b3d15382e642b645cbf2353b08bf551 and baseline renderer da1df750 match the previous study. Each row covers five 60 s or longer fresh sessions with alternating order. Show worst per-run percentiles in ms. Missing GPU timings are excluded from GPU percentiles only. Clock controls omit GPU queries.

| Profile | Intervals | p95 | p99 | Peak | Above 25 ms | Missing GPU | Runs within both limits |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1.1.0 | 35,954 | 8.5 | 8.6 | 108.3 | 2 | 8 | 5/5 |
| 1.3 fallback | 35,901 | 8.5 | 8.6 | 183.3 | 14 | 8 | 5/5 |
| 1.3 local atmosphere | 35,893 | 8.5 | 8.7 | 166.9 | 4 | 6 | 5/5 |
| Idle | 10,495 | 33.5 | 33.6 | 34.9 | 8,400 | — | 0/5 |
| Simulation | 10,493 | 33.5 | 33.5 | 117.0 | 8,398 | — | 0/5 |
| Draw | 35,970 | 8.5 | 8.6 | 91.7 | 2 | — | 5/5 |
| Forced completion | 35,989 | 8.5 | 8.6 | 25.1 | 1 | — | 5/5 |

In all ten no-draw controls, the first interval above 25 ms occurred at zero-based index 419, about four seconds into measurement. The idle and simulation wait p95s reached 34.0 and 34.1 ms while simulation work peaked at 0.8 ms. No-draw callback scheduling does not predict active drawing cadence here. In draw round 5 the 91.7 ms timestamp gap followed a 93.1 ms wait for the previous callback. Inspect adjacent rows as well as the current timestamp.

The largest spikes show distinct signatures. In baseline round 4 at index 2782, the animation span measured 108.9 ms. In local round 2 at 2871 submission took 157.1 ms and the GPU timer measured 164.4 ms. These may overlap. In fallback round 2 at 4179 the 183.3 ms gap coincided with just 0.4 ms animation, 2.7 ms submission and 3.5 ms GPU. The latter gap remains unattributed. Neither GPU queries nor wall-clock spans prove exclusive GPU or CPU work.

The three active profiles pass in Chromium on this adapter. Preserve the earlier Edge misses, idle results and individual stalls. Browser builds and measurement conditions changed. No engine speedup, physical presentation guarantee or six-actor qualification follows.

## R13-04 · 2.0.0 clean04 · 1 January 2027

Matched Edge 159, RTX 3060. Use `MAVERICK_CAMERA_CANDIDATE=2.0.0`, `MAVERICK_TEST_GPU=hardware` and `node tools/qa/camera-cost13.mjs prior130 clean04 results --shared-view-work` with absolute paths to the isolated installs in [MAV-166](../engineering/tasks/MAV-166.md). Local report .artifacts/camera4/shared-view-work.json. All 140 timed arms completed. The final assertion failed. Rows below show all-enabled p95 and p99 frame times in ms by round and p95 submissions. The six-actor scene retained the two feeds, shadows, particles, filtered hair and fog.

| Version | Actors | Frame p95 | Frame p99 | Draws |
| --- | ---: | --- | --- | ---: |
| 1.3.0 | 1 | 8.5, 16.8, 16.8, 18.2, 18.2 | 8.6, 16.8, 16.8, 18.6, 18.6 | 238 |
| 2.0.0 | 1 | 8.5, 16.8, 16.8, 18.2, 18.1 | 8.6, 16.8, 16.8, 18.6, 18.5 | 114 |
| 1.3.0 | 6 | 25.1, 33.4, 18.4, 35.6, 35 | 33.4, 50, 35.6, 38.1, 35.8 | 1228 |
| 2.0.0 | 6 | 16.5, 16.8, 18.2, 18.2, 18.2 | 16.8, 16.8, 18.6, 18.6, 18.6 | 179 |

Six-actor GPU p95 ranged from 6.35 to 6.73 ms versus 21.27 to 29.43 ms. One actor ranged from 2.81 to 8.14 ms versus 6.61 to 7.58 ms. Eight of ten candidate all-on runs exceeded 16.67 ms. No p99 exceeded 25 ms on the candidate. Preserve every miss. The single-actor control also changed from 7178 frames to 3408 in one minute. Isolate idle scheduling before interpreting a rendering cause.

Immediately following this series, `cost13 --clock=idle` on the same installed build with neither simulation nor drawing delivered 3394 intervals over 60003.2 ms. Median 17.6 ms, p95 18.1 ms, p99 18.6 ms. This exceeds the frame target independently of scene cost. Keep the timing failure and repeat qualification in an environment with adequate idle presentation cadence. Do not modify the display or substitute GPU time for frame time.

### clean06 · 2 January 2027

[All 20 sustained runs](camera-clean06.csv) on Edge 159.0.4402.78 and RTX 3060 D3D11. Reproduce with tools/qa/camera-cost13.mjs, installed prior130 and clean06, a fresh output folder, --shared-all-on, MAVERICK_CAMERA_CANDIDATE=2.0.0 and MAVERICK_TEST_GPU=hardware. Original fixture 1b5025406521, 1920 × 1080, resolution 0.5, two 320 × 180 feeds, 1024 shadow, 12 offline samples. Time in milliseconds. Memory fields estimate geometry and decoded RGBA8 textures, not peak device residency.

All 10 candidate runs met p95 ≤16.67 and p99 ≤25 ms. Worst candidate p95 was 11.9 ms and p99 was 19.9 ms. Single actor p95 draws fell from 238 to 114 and six actors from 1,228 to 179. No clock or display settings changed. Keep the earlier timing misses and the separate effect-off and fallback controls. This result applies to the measured session. The stable Studio preparation change bypasses the camera bank and cannot explain different display cadence.
