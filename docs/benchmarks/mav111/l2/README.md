# Circus and web export results for MAV-111

## Original decision

The [optimized renderer follow-up](optimized/README.md) supersedes the upload timing and allocation results below. The original data remains available for comparison.

Keep Canvas 2D as the default. Full-frame compatibility upload at DPR 4 misses the 60 Hz frame budget on both stages. Use the opt-in native path to test engine primitives and effects. The native adapter creates command objects, transform arrays and state snapshots during drawing. Its sampled allocation volume and the extra JavaScript payload matter even when frame pacing holds. Profile those costs on mobile before any switch. No physical mobile results are claimed here.

## Reproduce

Follow the [build prerequisites](../README.md). Run these commands separately. Each browser command prints its temporary output directory.

```powershell
npm run pack:native
node tools/qa/browser-render-baseline.mjs --stages
$env:MAVERICK_STAGE_REFERENCE = Read-Host 'Path printed by the previous command'
node tools/qa/browser-render-baseline.mjs --stages --native
Remove-Item Env:MAVERICK_STAGE_REFERENCE
node tools/qa/browser-render-baseline.mjs --stages --stage-profile
node tools/qa/browser-render-baseline.mjs --stages --stage-profile --native
node tools/qa/browser-render-baseline.mjs --exports
node tools/qa/report-circus-stages.mjs
```

For this comparison the native run reused the first stage run's Canvas samples. Set `$env:MAVERICK_STAGE_REFERENCE` to the compatibility capture directory for the native timing command only. The runner checks the Edge version, original SDK and game hashes, reference durations and PNG hashes. Omit that setting for independent paired runs. The report expects matching Canvas references and verifies the archived evidence by default. To check a new capture directory, pass its path to the report. Rename the two stages.json.gz files to compat.json.gz and native.json.gz and the stage-profile.json files to compat-profile.json and native-profile.json. Include exports.json and the PNGs.

## Desktop workload

Windows, Edge 159.0.4402.72, AMD Radeon Graphics 0x1638 through ANGLE D3D11. Headless viewport 800 × 820 with device scale 1. Logical game size 256 × 240, host 512 × 480 CSS pixels, backing stores 512 × 480 and 1024 × 960. Vite substitutes the entry and requested engine DPR in memory. Gameplay and assets come from Circus. The Canvas SDK comes from the [pinned baseline](../README.md). The upload run used the pre-native layered renderer. The native run used alpha.6. See the per-build hashes in [compat](compat.json.gz) and [native](native.json.gz).

Five 60-second runs after ten seconds of warm-up for each stage, DPR and path. The 20 Canvas references plus 20 compatibility and 20 native samples yield 60 timed runs. Each starts with seed 111, no player input and 100 lives to allow Stage 4 to respawn. The first 120 steps use 1/60 second. Subsequent steps use actual animation frame deltas. The trace compares scene, score, lives and bonus every 60 updates over the common duration. This is a repeatable stage workload. It excludes an interactive playthrough. Separate verification work ran on the same host during parts of the earlier compatibility captures. Use the ranges when assessing noise. The native timings ran separately from the other browser suites.

The table shows medians across repetitions in milliseconds. Late is the median share of frame intervals above 16.67 ms. The browser can present around 120 Hz while game simulation targets 60 Hz. Update times cover onUpdate. Other time includes draw submission and remaining Game.step work. Peak is the largest reported JS heap sample in decimal MB. Tick 120 compares the final canvas with Canvas 2D. The upload must match exactly. For native frames we require mean absolute RGB error below 2 on a 0–255 scale and fewer than 2% of pixels with any channel error above 12. These are local regression limits. Compare [Stage 4 Canvas](stage4-4.png) with [native](stage4-4-native.png) and [Stage 5 Canvas](stage5-4.png) with [native](stage5-4-native.png).

| Stage | DPR | Path | p50 | p95 | p99 | p95 range | Late % | Update p95 | Other p95 | Peak MB | RGB error | >12 % |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | before | 8.3 | 8.5 | 8.5 | 8.5 to 8.6 | 0 | 0.1 | 0.5 | 13.644 | 0 | 0 |
| 4 | 4 | compat | 16.7 | 25 | 25.1 | 16.9 to 33.3 | 52.633 | 0.1 | 1.3 | 14.756 | 0 | 0 |
| 4 | 4 | native | 8.3 | 8.5 | 8.5 | 8.4 to 8.5 | 0 | 0.1 | 3.2 | 41.613 | 0.368 | 0.575 |
| 4 | 2 | before | 8.3 | 8.5 | 8.5 | 8.4 to 8.5 | 0 | 0.1 | 0.6 | 13.9 | 0 | 0 |
| 4 | 2 | compat | 8.3 | 8.4 | 8.5 | 8.4 to 9.1 | 0 | 0.1 | 1 | 15.143 | 0 | 0 |
| 4 | 2 | native | 8.3 | 8.4 | 8.5 | 8.4 to 8.4 | 0 | 0.1 | 2.3 | 44.551 | 0.595 | 1.392 |
| 5 | 4 | before | 8.3 | 8.5 | 8.6 | 8.5 to 8.6 | 0 | 0.1 | 0.7 | 13.826 | 0 | 0 |
| 5 | 4 | compat | 25 | 33.4 | 33.5 | 33.3 to 33.5 | 92.552 | 0.1 | 1.9 | 14.752 | 0 | 0 |
| 5 | 4 | native | 8.3 | 8.5 | 8.6 | 8.4 to 8.5 | 0.083 | 0.1 | 4.4 | 44.757 | 0.233 | 0.176 |
| 5 | 2 | before | 8.3 | 8.5 | 8.6 | 8.5 to 8.5 | 0 | 0.1 | 0.6 | 13.744 | 0 | 0 |
| 5 | 2 | compat | 8.3 | 8.5 | 8.6 | 8.5 to 16.7 | 0.028 | 0.1 | 1.1 | 14.954 | 0 | 0 |
| 5 | 2 | native | 8.3 | 8.5 | 8.6 | 8.5 to 8.5 | 0.07 | 0.1 | 3.9 | 44.107 | 0.657 | 1.733 |

## Separate diagnostics

[Compatibility](compat-profile.json) and [native](native-profile.json) use a single 300-frame run per setting with browser caching disabled. First frame measures navigation through first submission on localhost, including harness startup and polling. Gzip totals include the built JavaScript files only. The last 200 frames count Canvas drawing calls or WebGL draw calls. The compatibility count excludes detached source drawing. GPU timer queries measure completed, non-disjoint samples. Input p95 covers 20 synthetic arrow events dispatched just before the step through CPU submission. It excludes display latency. Sampled heap allocations across the run are in decimal MB. They include instrumentation and do not measure retained memory. Raw browser memory readings exclude GPU memory.

| Stage | DPR | Path | JS gzip B | First frame | Input p95 | Calls | Alloc MB | GPU |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 4 | before | 68038 | 647.5 | 1.7 | 183 | 2.202 | n/a |
| 4 | 4 | compat | 232481 | 329.4 | 3.4 | 1 | 11.237 | 21.779 |
| 4 | 4 | native | 234815 | 400.6 | 3.7 | 38 | 57.243 | 0.522 |
| 4 | 2 | before | 68038 | 245.9 | 1.2 | 183 | 1.87 | n/a |
| 4 | 2 | compat | 232481 | 259.2 | 2.4 | 1 | 5.517 | 6.748 |
| 4 | 2 | native | 234815 | 262.7 | 4.8 | 38 | 55.263 | 0.587 |
| 5 | 4 | before | 68038 | 218.9 | 2 | 250 | 2.328 | n/a |
| 5 | 4 | compat | 232481 | 311.2 | 2.5 | 1 | 5.826 | 22.23 |
| 5 | 4 | native | 234815 | 277 | 5 | 42 | 73.148 | 3.526 |
| 5 | 2 | before | 68038 | 229.4 | 1.3 | 250 | 1.836 | n/a |
| 5 | 2 | compat | 232481 | 283.8 | 2 | 1 | 6.558 | 6.639 |
| 5 | 2 | native | 234815 | 275 | 3.9 | 42 | 72.602 | 3.538 |

## IDE web archives

[Export evidence](exports.json) includes ZIP digests, input traces and all frame hashes. Each of the six projects uses the wizard generator, local runtime archives and the IDE web ZIP handler. The harness substitutes a deterministic main entry, keeps the generated game and scenes, and serves only ZIP entries from a nested URL. ArrowRight is held for steps 6 through 17. Both backends must agree on scene and action state over 24 steps, use one visible canvas and return no native GL error.

Each archive runs twice. The effects case adds multiply blending, 64 seeded additive particles, two overlapping colored lights with falloff, Japanese HUD text and a vignette. Compare the visual game [Canvas frame](visual-game-canvas-effects.png) and [native frame](visual-game-native-effects.png). The same thresholds apply to premultiplied RGBA here. Direct GPU browser probes additionally check tint, glow, clipping, context recovery and repeated resource use. The results cover the shipped templates and tested effects. Custom drawing that requires a browser 2D context retains the [compatibility options](../../../../packages/render3d/README.md#native-2d-in-alpha6).

| Template | Effects | Canvas ZIP B | Native ZIP B | RGBA error | >12 % |
| --- | --- | ---: | ---: | ---: | ---: |
| blank | no | 56677 | 220870 | 0.128 | 0.264 |
| blank | yes | 56677 | 220870 | 0.27 | 0.626 |
| starter | no | 57008 | 221205 | 0.136 | 0.319 |
| starter | yes | 57008 | 221205 | 0.272 | 0.631 |
| platformer | no | 56911 | 221102 | 0.129 | 0.264 |
| platformer | yes | 56911 | 221102 | 0.271 | 0.626 |
| top-down | no | 56923 | 221113 | 0.148 | 0.276 |
| top-down | yes | 56923 | 221113 | 0.277 | 0.626 |
| isometric | no | 58078 | 222280 | 0.131 | 0.284 |
| isometric | yes | 58078 | 222280 | 0.285 | 0.626 |
| visual-game | no | 60805 | 225027 | 0.184 | 0.432 |
| visual-game | yes | 60805 | 225027 | 0.289 | 0.711 |
