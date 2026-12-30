# MAV-164 · Graphics settings and device evidence

29 December 2026 · [R13-06, R13-15 and R13-16](../../SPEC-1.3.0.md). Engine QA only. No runtime, dependency, calibration or platform changes proposed.

## Scope frozen before measuring

Use the existing shell, PreviewQuality3D, camera bank and FrameProfiler3D in a small WebGL2 fixture. A plain preference round trip cannot prove that workload changed. Verify a 320 × 180 logical viewport with render scales 0.65, 0.8 and 1 (24,336, 36,864 and 57,600 pixels) and eight optional lights. Performance, Balanced and Quality should retain two, four and eight lights. Count effective lamps and require an image change at each fixed resolution. Count drawing-buffer pixels at each fixed profile. Verify all twelve adjacent pairs, maintaining the other setting. Measure submit time, available GPU time, calls, tracked residency and stalls over 50 ms. Software rendering is a functional check only. Compare each setting to its own initial frame after live changes, reload and return. Check center picking, interface position and deterministic events independently of frame timing.

Use the existing benchmarkGame control and calibration in analysis.test.mjs. Exercise 60 samples with each field absent separately, with all counters absent and under replay. Require the exact unknown measurements, no resulting grades or draft, and a complete calibrated control. Keep the [held-out device procedure](../../benchmarks/device-matrix12.md) separate. No synthetic sample qualifies hardware.

## R13-06 and R13-16 results

On 29 December, Chromium 161.0.8219.4 with SwiftShader loaded the isolated 1.3.0 candidate. To repeat, point `MAVERICK_RENDERER_DIST` at the installed package's `dist/render3d`, make Playwright available to Node and run [node tools/qa/settings-matrix13.mjs](../../../tools/qa/settings-matrix13.mjs). The test server exposes the adjacent installed `dist/esm/index.js` for the shell.

All nine combinations passed. For each combination the fixture exercised a fresh shell, a live switch from another setting, return from a different setting and reload with conflicting defaults. The three ticks in each sequence matched the corresponding cold frame byte for byte. All 108 events agreed with their corresponding tick. The marker aligned within one drawing-buffer pixel, the pointer hit the moving box and a ray away from the box missed. No stale frames were observed.

Six adjacent profile changes changed light counts and image hashes at fixed resolution. Six adjacent resolution changes increased pixel count at fixed lighting. All 12 passed without a cap exception. Each row covers 12 submissions and 12 completed software timer queries. Timings are the upper median in milliseconds, rounded to two decimals. Stalls count submissions over 50 ms. All rows had two draws per frame and a tracked scene estimate of 840 geometry bytes and zero texture bytes. This estimate excludes browser overhead, drawing buffers and driver allocations.

| Profile | Resolution | Pixels | Lights | CPU submit | Software GPU timer | Stalls |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Performance | Low | 24,336 | 2 | 1.00 | 5.28 | 1 |
| Performance | Medium | 36,864 | 2 | 0.70 | 6.45 | 0 |
| Performance | High | 57,600 | 2 | 0.80 | 10.82 | 0 |
| Balanced | Low | 24,336 | 4 | 0.80 | 5.59 | 0 |
| Balanced | Medium | 36,864 | 4 | 0.90 | 7.20 | 0 |
| Balanced | High | 57,600 | 4 | 0.80 | 12.20 | 0 |
| Quality | Low | 24,336 | 8 | 0.80 | 5.13 | 0 |
| Quality | Medium | 36,864 | 8 | 0.90 | 7.88 | 0 |
| Quality | High | 57,600 | 8 | 0.80 | 11.63 | 0 |

This check establishes changes to submitted work. Software timers, a short primitive scene and synchronous image readbacks cannot establish sustained device performance or FPS.

## R13-15 results

The same browser run captured 60 presentation intervals for a moving box. The checked report marked CPU, GPU, memory, actors, draws, triangles, stalls, startup and download unknown. Outcome was incomplete with zero grades and no draft.

`node --test packages/render3d/test/analysis.test.mjs packages/render3d/test/device-matrix12.test.mjs` passed 12/12. The [60-frame regression](../../../packages/render3d/test/analysis.test.mjs) exercises nine scenarios for each of 12 counter combinations, both with and without debugger evidence. The complete control reached provisional evaluation. Every omitted field had a null value and reason. No incomplete or debugger case produced a grade or draft, even with the qualified flag.

External qualification is still open. This run contributed zero physical desktop, mobile or immersive trials. False passes, false failures and warm-device changes are unmeasured. Freeze each held-out prediction before its uninterrupted 15-minute trial and review every minute using the existing procedure. Do not recalibrate from the results.
