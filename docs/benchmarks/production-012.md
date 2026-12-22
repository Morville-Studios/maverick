# 0.12.0 local character and capture measurements

Use the packed archive after the [local consumer check](../engineering/npm-release.md#prepare-and-inspect). Run `npm --prefix examples/spatial run install:candidates`, then `node tools/qa/browser-production-scale.mjs` from the repository root. The runner verifies archive and install integrity against the local manifest. CHROME_BIN selects a Chromium executable. The default on Windows is Edge. Use `--software` for a separate SwiftShader run. Keep the JSON output to compare like hardware, fixture and browser settings.

## Workload

The local browser loaded the After School GLBs for Rowan and Amara, 36,722,864 bytes combined. The test aborts a pending import and loads the same ID again, scales two high-detail actor rosters at 1920×1080, unloads one model while using the other, re-equips it, and releases and reloads the pair. All actors use the original skinned assets and individual clip times. Repeated uses Rowan alone. Mixed alternates the two. The single-actor baseline always uses Rowan.

Each row discards five warm-up frames and measures 30 more. The timer starts before building the actor list. A one-pixel WebGL readback waits for drawing to complete before the timer stops. This is synchronous completion cost, including the readback. It does not measure display refresh. The runner checks changing head positions, submitted triangle counts, stable visible geometry and texture counts, release to zero for both counts, and identical buffer estimates after reloading.

## Local result

See [raw measurements](production-012.json) for the archive digest, browser, CPU and GPU, individual load timings, submission timings, geometry and texture counts, and worst frames.

| Roster | Actors | Draws | Triangles | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mixed | 1 | 26 | 56776 | 6.4 | 7.5 | 7.7 |
| Mixed | 2 | 52 | 107948 | 7.8 | 9.2 | 9.5 |
| Mixed | 12 | 312 | 647688 | 18.3 | 28.7 | 29.4 |
| Mixed | 50 | 1300 | 2698700 | 63.7 | 73.6 | 74.9 |
| Mixed | 100 | 2600 | 5397400 | 122.8 | 151.5 | 167.7 |
| Mixed | 200 | 5200 | 10794800 | 205.3 | 230.5 | 240.1 |
| Repeated | 1 | 26 | 56776 | 4.6 | 6.5 | 7 |
| Repeated | 2 | 52 | 113552 | 5.7 | 7.2 | 7.6 |
| Repeated | 12 | 312 | 681312 | 14.9 | 24 | 37.5 |
| Repeated | 50 | 1300 | 2838800 | 43.6 | 70.2 | 71.8 |
| Repeated | 100 | 2600 | 5677600 | 99.7 | 109.8 | 114.1 |
| Repeated | 200 | 5200 | 11355200 | 201.4 | 263.6 | 266.5 |

## Recording

The two actors were drawn at 24000/1001 fps with 48 kHz audio boundaries. Each resolution ran five warm-up frames and 240 measured frames. The writer checked frame order and audio continuity, stopped after 125 total frames, resumed at index 125, verified the final audio boundary and checked for changing pixels. Timings include camera rendering and full RGBA readback to a memory sink. No encoder or file writer was involved.

- 1920×1080 measured 14.6 ms median, 19.8 ms p95 and 110.7 ms maximum. Each output frame held 8294400 bytes.
- 3840×2160 measured 45.4 ms median, 87.5 ms p95 and 196.1 ms maximum. Each output frame held 33177600 bytes.

## Interpretation

The two full-detail models share geometry and texture data. The scene inspector reports shared geometry backing buffers and base-level RGBA8 estimates, excluding per-instance bone textures, mipmaps, targets and driver allocations. These figures do not represent total graphics memory. The 200-actor workload is a stress test of full-detail assets. Use reduced meshes, shared pose samples or billboards for real-time crowds. Recheck budgets on the intended hardware with representative assets, gameplay, shadows, physics and recording settings. This run covers one desktop, two model identities and short sequences.

The table uses the rebuilt archive after the keyboard fix. Other workloads were active on this PC. An earlier run measured 167.9 ms p95 for 200 mixed actors. The repeat measured 230.5 ms. Both exceed the 16.7 ms budget for 60 fps. This variation cannot establish a performance regression.
