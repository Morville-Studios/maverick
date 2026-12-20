# MAV-111 renderer follow-up

Compare with the [original samples and method](../README.md). Existing defaults stay in place. This is a Windows integrated GPU result. Physical mobile qualification remains independent.

## What changed

- Dynamic, nearest-filtered uploads use premultiplied RGBA8 with conversion to straight linear color in the shader. Static and smoothed textures keep their sRGB sampling. This avoids a costly canvas conversion on this Edge and ANGLE combination. The probe alternates formats and checks partial and zero alpha.
- The native adapter reuses up to 4,096 commands and triangle masks per view. Additional draws still render. A lighting pass keeps its commands until submission. Clear, flush and disposal release image references. Cached transforms are invalidated on mutation and restored with the drawing state.
- Adjacent quads with different clip masks share batches through per-vertex clip attributes. Small batches begin at two quads. The viewport creates 3D primitive geometry only on first use. The browser probe crosses the command pool limit and checks texture cleanup.

## Timing

At DPR 4 the median compatibility p95 fell from 25.0 to 8.5 ms on Stage 4 and from 33.4 to 8.5 ms on Stage 5. Both now fit a 16.67 ms budget. Native p95 held at 8.5 ms. No resolution, frame rate or gameplay settings changed.

Each row uses the same seed, input, frame size and 60-second sampling window as the original report. Five samples per stage and DPR were collected for each of the two updated backends. Both share the 20 hash-checked Canvas references. All 40 tick-120 captures match their respective original images byte for byte. Native RGB error is relative to Canvas. All sampled gameplay traces agree over the common tick range.

| Stage | DPR | Path | p50 | p95 | p99 | p95 range | Late % | Update p95 | Other p95 | Peak MB | RGB error | >12 % |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | before | 8.3 | 8.5 | 8.5 | 8.5 to 8.6 | 0 | 0.1 | 0.5 | 13.644 | 0 | 0 |
| 4 | 4 | compat | 8.3 | 8.5 | 8.5 | 8.5 to 8.5 | 0 | 0.1 | 0.8 | 13.658 | 0 | 0 |
| 4 | 4 | native | 8.3 | 8.5 | 8.5 | 8.5 to 8.5 | 0 | 0.1 | 1.7 | 40.516 | 0.368 | 0.575 |
| 4 | 2 | before | 8.3 | 8.5 | 8.5 | 8.4 to 8.5 | 0 | 0.1 | 0.6 | 13.9 | 0 | 0 |
| 4 | 2 | compat | 8.3 | 8.6 | 8.6 | 8.5 to 8.6 | 0 | 0.1 | 1.1 | 17.291 | 0 | 0 |
| 4 | 2 | native | 8.3 | 8.5 | 8.5 | 8.5 to 8.5 | 0 | 0.1 | 1.7 | 45.349 | 0.595 | 1.392 |
| 5 | 4 | before | 8.3 | 8.5 | 8.6 | 8.5 to 8.6 | 0 | 0.1 | 0.7 | 13.826 | 0 | 0 |
| 5 | 4 | compat | 8.3 | 8.5 | 8.6 | 8.5 to 8.5 | 0 | 0.1 | 1.1 | 17.679 | 0 | 0 |
| 5 | 4 | native | 8.3 | 8.5 | 8.5 | 8.5 to 8.5 | 0 | 0.1 | 1.8 | 44.104 | 0.233 | 0.176 |
| 5 | 2 | before | 8.3 | 8.5 | 8.6 | 8.5 to 8.5 | 0 | 0.1 | 0.6 | 13.744 | 0 | 0 |
| 5 | 2 | compat | 8.3 | 8.6 | 8.6 | 8.5 to 8.6 | 0 | 0.1 | 1.8 | 17.368 | 0 | 0 |
| 5 | 2 | native | 8.3 | 8.5 | 8.5 | 8.5 to 8.5 | 0 | 0.1 | 1.8 | 44.638 | 0.657 | 1.733 |

## Memory

Native sampled allocations fell 40–61% in the four profiles. Stage 5 median draw calls fell from 42 to 36. Across all 20 native runs the median run peak fell slightly from 43.35 to 42.82 MB. The highest reading rose from 44.76 to 45.35 MB. The maximum fell on both stages at DPR 4 and rose on both stages at DPR 2. Do not infer a guaranteed heap ceiling from these samples.

In isolation the optimized pool used about 36–54 KB more live JavaScript after 600 steps and about 98–105 KB less backing storage. JS heap after unmount was 11–21 KB lower. The native renderer and its modules still have a larger footprint than Canvas. Keep Canvas available for memory-constrained hosts.

Allocated MB is a separate 300-frame sampling profile. Peak MB here is the largest JS heap reading across five timed runs with normal browser collection. It includes uncollected objects, browser navigation history and renderer code. Allocation totals and peaks measure different things.

| Stage | DPR | Old allocated MB | New allocated MB | Old peak MB | New peak MB |
| --- | --- | ---: | ---: | ---: | ---: |
| 4 | 4 | 57.243 | 33.95 | 41.613 | 40.516 |
| 4 | 2 | 55.263 | 29.356 | 44.551 | 45.349 |
| 5 | 4 | 73.148 | 28.753 | 44.757 | 44.104 |
| 5 | 2 | 72.602 | 29.012 | 44.107 | 44.638 |

### Isolated retained memory

The separate [heap diagnostic](heap.json) disables back-forward caching and enables precise memory sampling. It compares Canvas, the prior native build and the optimized native build in fresh documents. It hashes the old Vite output against the original native capture before loading it. Each workload steps 600 times, with a diagnostic collection after each 100 steps and after unmount. The first column measures the highest heap reading sampled before collection. Live heap and backing storage are separate DevTools counters at step 600 after collection. The last column is JS heap after unmount. Imported modules remain loaded. This diagnostic measures neither GPU memory nor normal frame pacing. The measured differences are specific to this host.

| Stage | DPR | Path | Sampled peak MB | Live heap MB | Buffers MB | After unmount MB |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 4 | 4 | before | 2.251 | 1.626 | 0.279 | 1.409 |
| 4 | 4 | prior | 8.187 | 4.687 | 1.079 | 3.489 |
| 4 | 4 | native | 7.792 | 4.728 | 0.98 | 3.478 |
| 4 | 2 | before | 2.805 | 1.774 | 0.279 | 1.555 |
| 4 | 2 | prior | 8.508 | 4.691 | 1.079 | 3.495 |
| 4 | 2 | native | 7.985 | 4.727 | 0.98 | 3.478 |
| 5 | 4 | before | 2.681 | 1.782 | 0.279 | 1.529 |
| 5 | 4 | prior | 8.386 | 4.676 | 1.101 | 3.485 |
| 5 | 4 | native | 7.8 | 4.73 | 0.996 | 3.464 |
| 5 | 2 | before | 2.702 | 1.782 | 0.279 | 1.529 |
| 5 | 2 | prior | 7.851 | 4.676 | 1.101 | 3.484 |
| 5 | 2 | native | 7.993 | 4.728 | 0.996 | 3.464 |

## Diagnostics and exports

Timing and profiling use the same build hashes. The archive test checks all 24 images against the original PNGs. Units and methodology follow the [original record](../README.md).

| Stage | DPR | Path | JS gzip B | First frame | Input p95 | Calls | Alloc MB | GPU |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | before | 68038 | 428.5 | 1.1 | 183 | 2.138 | n/a |
| 4 | 4 | compat | 232805 | 256.5 | 1.4 | 1 | 9.845 | 1.582 |
| 4 | 4 | native | 235550 | 320.1 | 2.2 | 37 | 33.95 | 1.137 |
| 4 | 2 | before | 68038 | 189.1 | 0.7 | 183 | 1.279 | n/a |
| 4 | 2 | compat | 232805 | 211.7 | 1.2 | 1 | 5.494 | 0.808 |
| 4 | 2 | native | 235550 | 212.5 | 2 | 37 | 29.356 | 0.6 |
| 5 | 4 | before | 68038 | 171.1 | 0.8 | 250 | 2.099 | n/a |
| 5 | 4 | compat | 232805 | 198.9 | 1.1 | 1 | 5.302 | 1.542 |
| 5 | 4 | native | 235550 | 209.5 | 2.3 | 36 | 28.753 | 4.023 |
| 5 | 2 | before | 68038 | 172.8 | 0.6 | 250 | 1.836 | n/a |
| 5 | 2 | compat | 232805 | 203 | 1.2 | 1 | 5.113 | 0.859 |
| 5 | 2 | native | 235550 | 229.3 | 2 | 36 | 29.012 | 3.365 |

| Template | Effects | Canvas ZIP B | Native ZIP B | RGBA error | >12 % |
| --- | --- | ---: | ---: | ---: | ---: |
| blank | no | 56677 | 221615 | 0.128 | 0.264 |
| blank | yes | 56677 | 221615 | 0.27 | 0.626 |
| starter | no | 57008 | 221957 | 0.136 | 0.319 |
| starter | yes | 57008 | 221957 | 0.272 | 0.631 |
| platformer | no | 56911 | 221849 | 0.129 | 0.264 |
| platformer | yes | 56911 | 221849 | 0.271 | 0.626 |
| top-down | no | 56923 | 221863 | 0.148 | 0.276 |
| top-down | yes | 56923 | 221863 | 0.277 | 0.626 |
| isometric | no | 58078 | 223022 | 0.131 | 0.284 |
| isometric | yes | 58078 | 223022 | 0.285 | 0.626 |
| visual-game | no | 60805 | 225774 | 0.184 | 0.432 |
| visual-game | yes | 60805 | 225774 | 0.289 | 0.711 |

## Reproduction

Use the original [build instructions](../../README.md) with the new renderer. Run the two timing commands sequentially and use the frozen Canvas samples. Keep the previous build directory for the optional three-way heap comparison. Without that directory the heap command compares Canvas and the current native renderer.

```powershell
npm run pack:native
$env:MAVERICK_STAGE_REFERENCE = 'docs/benchmarks/mav111/l2'
node tools/qa/browser-render-baseline.mjs --stages --native
node tools/qa/browser-render-baseline.mjs --stages
Remove-Item Env:MAVERICK_STAGE_REFERENCE
node tools/qa/browser-render-baseline.mjs --stages --stage-profile --native
node tools/qa/browser-render-baseline.mjs --stages --stage-profile
node tools/qa/browser-render-baseline.mjs --exports
node tools/qa/browser-render-baseline.mjs --stages --native --stage-heap
node tools/qa/report-circus-stages.mjs --optimized
```

For the three-way diagnostic set `MAVERICK_PRIOR_BUILD` to the prior native run directory containing circus-compat before invoking --stage-heap. The report verifies the archived files in this directory. Use the same filenames in an optimized subdirectory of a separate copy of the original evidence to inspect fresh results. The original stage and exported PNGs in the parent directory serve as regression references.
