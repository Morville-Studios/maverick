# Runtime measurements for 0.17.0

These local stress trials use the [0.15 workload](production-015.md). The comparison is the 0.16.0 archive against 0.17.0. The measured 0.17.0 archive was 572098 bytes before final review. The [final verification record](../engineering/RUNTIME-017.md) identifies subsequent fixes. These timing results apply to that earlier build. The candidate keeps isolated materials as the default. All 12 final frame hashes matched across versions, trials and material settings. Each animated pose trace matched its own synchronous reference. [Per-case CSV](runtime-017.csv) · [Repeated camera tests](../REPEATED-ACTORS-017.md) · [Physics](physics-017.md)

## Reproduce

Windows x64, Ryzen 7 5700G with integrated AMD Radeon graphics, ANGLE D3D11, Edge 159 headless, Three.js 0.180.0, Node 22.12. Use a clean directory containing the baseline npm pack archive and its JSON array as pack.json. Install that archive with npm install --no-save --ignore-scripts there. Set MAVERICK_REFERENCE_DIR to this directory and MAVERICK_MEASUREMENT_DIR to a new empty results directory. Keep the original Rowan and Amara assets in docs/tutorial/cinema.

```sh
npm run verify:npm -- --local-only
npm --prefix examples/spatial run install:candidates
node tools/qa/compare-public.mjs
node tools/qa/compare-runtime-015.mjs pacing
node tools/qa/compare-runtime-015.mjs timers
node tools/qa/report-runtime-017.mjs
node tools/qa/browser-production-scale.mjs --tiers
node tools/qa/browser-production-scale.mjs
```

On Windows use npm.cmd to forward --local-only. Repeat --tiers three times. Reuse a measurement directory only for identical inputs. Run serially with other GPU tests stopped. All full-detail comparisons use 1920 × 1080 with fixed camera by count, lighting, quality, idle animation and individual offsets. Five warmups precede 30 measured frames per trial. The CSV pools 90 intervals over three trials using nearest rank. The synchronous pass includes a one-pixel readback. A separate pass times browser callbacks without forcing completion. CPU submit includes driver waits. GPU elapsed time overlaps CPU work. It is measured in separate processes with developer timer queries enabled, ten samples per trial at 1, 12, 50 and 200 actors. Empty cells at 2 and 100 mean no dedicated GPU sample. Upload bytes count float palette texture transfers. Memory columns estimate geometry buffers and decoded RGBA8 textures. They exclude driver overhead, mipmaps and render targets.

## Observations

| Full detail at 200 | 0.16 p95 ms | 0.17 p95 ms |
|---|---:|---:|
| Mixed, isolated | 92.4 | 67.8 |
| Mixed, shared | 111.0 | 73.8 |
| Repeated, isolated | 89.4 | 72.6 |
| Repeated, shared | 63.5 | 67.3 |

The repeated workload still submits 5,200 draws and 11,355,200 triangles. Sharing materials alone does not batch geometry. Repeated shared p95 increased in this sample. Keep sharing and pose caching opt-in. Browser cadence varied between roughly 8 and 17 ms even with one actor. Full-detail intervals missed the strict 16.67 ms p95 threshold at every pooled candidate size. No 200 full-detail actor frame rate is promised. The earlier 932.8 ms stall did not recur. In candidate run 3, repeated isolated frame 27 took 228.4 ms between callbacks with about 89 ms inside submission. The remaining gap includes browser scheduling and GPU work. The separate synchronous run submitted in 47–54 ms with a 2–3 ms readback wait. These windows cannot identify a unique cause.

Cold first draw after loading both assets ranged from 1905.1 to 3001.8 ms on 0.16 and 1901 to 3560.4 ms on 0.17 across six processes each. In the separate capture trial cold draw took 2744.8 ms and reload took 535.8 ms. Geometry and texture estimates matched on reload at 7,414,184 and 371,195,904 bytes. Unloading returned both to zero. Camera-specific compilation, upload setup and readback have [separate measurements](../RENDER-017.md).

The capture trial delivered 240 measured frames per resolution after five warmups. It interrupted after 120 measured frames and resumed at absolute frame 125 with continuous indices and sample boundaries. Median, p95, p99 and maximum completion were 8.8, 9.9, 26.7 and 41.8 ms at 1080p and 26.6, 43, 115.9 and 116.1 ms at 4K. These are engine capture times. Encoding and film production belong to the host.

## Runtime choices

The 200-actor preparation-only check reduced independent evaluations from 200 to four shared phases. Mixed p95 preparation went from 5.3 to 0.7 ms and repeated from 5 to 0.4 ms. Culling half the actors reduced these to 0.6 and 0.3 ms. Share only compatible assets, motion phases and channels. Use authored lower-detail representations for distant crowds. Keep final capture independent of the preview budget. At minimum quality PreviewQuality3D reports a continuing miss and clears the flag on recovery without silently lowering output again.

The separate synthetic tier check uses 200 simple skinned spheres. One batched draw submits 70,400 triangles and 25,600 upload bytes. A common phase reduces pose evaluations from 200 to one. Distant sprites use one draw, 400 triangles and no float palette transfer. This is a controlled comparison of scheduling and geometry costs. It does not establish visual equivalence to the full-detail characters.

Three 1080p trials with the same synthetic tiers used ten warmups and 60 browser intervals each. The p95 idle controls were 18.4, 18.5 and 18.5 ms. Independent poses took 18.2, 18.1 and 18.1 ms. Shared phases took 18.0, 18.1 and 18.2 ms. Sprites took 18.1, 18.2 and 18.2 ms. All missed 16.67 ms including idle. CPU submission p95 was at most 1.4 ms. This browser session could not demonstrate sustained 60 Hz presentation even with the drawing removed. Retest on the target display before selecting a gameplay profile.

All 960 dedicated GPU queries resolved. At 200 repeated full-detail actors the candidate uploaded 819,200 palette bytes per frame in both material modes. GPU p95 was 66.12 ms isolated and 50.45 ms shared. This workload exceeds the budget on the GPU alone. Use distant representations where the art direction allows. Avoid reducing the quality of final capture automatically.

## Optional WebGPU assessment

The same browser exposed a WebGPU adapter with maximum 2D texture dimension 16,384 and timestamp queries. The probe requested no device. This is capability evidence only. The current Three.js surface, GLSL material hooks, GPU timer queries, pass readback, context restoration and WebXR must preserve behavior before any renderer change. Require image, resource lifetime, shader, device recovery and timing comparisons against this WebGL2 reference before proposing an optional implementation. No backend change or second renderer ships here.
