# 0.17.0 gameplay, simulation and full-detail measurements

The [tested package](../engineering/EXPANDED-017.md) ran in headless Edge, Three.js WebGL2, ANGLE D3D11, AMD Ryzen 7 5700G with Radeon integrated graphics. These measurements apply to this machine and workload. Browser callbacks are distinct from physical display scans. CPU submission and GPU time overlap.

## Combined gameplay at 1920 × 1080

The [fixture](../../tools/qa/gameplay-017.mjs) renders twelve full Rowan and Amara GLBs plus 200 animated six-joint test rigs at the same time. The crowd uses 50 rounded and 150 lower-detail box rigs, separate walk phases, colored parts and translucent attachments. No impostors or omitted crowd members. Near poses sample a 240-row clip. Distant poses update at 24 Hz. The viewport uses studio shading and opt-in shared actor materials. The fixed view submitted 328 draws and 705,288 triangles. The profiler estimated 7,463,816 geometry bytes and 371,195,904 RGBA8 texture bytes. These estimates exclude driver overhead.

Each trial warms up 60 draws and measures 300 animation-frame callbacks without synchronous readback. The frame budget is 16.67 ms at p95. The CPU-upload and GPU-atlas reference frames matched byte for byte. Three separate uncapped trials measured 5.90 / 9.40 / 11.20 / 13.50 ms at median, p95, p99 and maximum across 900 frames. CPU p95 was 8.40 ms. GPU p95 was 4.79 ms over 885 available samples. None exceeded the interval budget. No cap was removed for the normal browser trials below.

With normal browser pacing the 900 intervals measured 8.50 / 13.00 / 16.80 / 28.10 ms. CPU p95 was 11.10 ms. GPU p95 was 5.31 ms with 897 valid queries. Ten intervals exceeded 16.67 ms. The combined profile passed its p95 target. This does not guarantee a fixed refresh rate.

## CPU and GPU comparison

The paired run holds preset, seed, time, resolution and camera fixed. Each mode warms once, runs 20 samples and reads one pixel to force completion. Sync measures the wait including this pixel. The final full-frame read is a separate cost. Upload bytes cover dynamic float texture and instance buffer updates after initialization. The initial texture or seed buffer is separate. CPU time and sync are p95 milliseconds. Columns give CPU path then GPU path.

| Fixture | Upload bytes | CPU submit | Sync | Full read ms |
|---|---:|---:|---:|---:|
| 20 walkers | 8,960 / 1,600 | 1.0 / 0.7 | 2.3 / 1.3 | 10.8 / 10.9 |
| 200 walkers | 89,600 / 16,000 | 1.7 / 1.0 | 3.2 / 2.8 | 10.2 / 11.5 |
| 128 snowflakes | 9,728 / 0 | 0.4 / 0.2 | 1.2 / 1.2 | 9.5 / 10.5 |
| 2,048 snowflakes | 155,648 / 0 | 1.2 / 0.2 | 2.4 / 1.2 | 10.9 / 10.1 |
| 8,192 snowflakes | 622,592 / 0 | 2.5 / 0.1 | 2.7 / 1.4 | 9.5 / 8.9 |

The second test group covers 512 particles each for magic, sparks, fireworks and explosion. Warm instance uploads fell from 38,912 bytes to zero per emitter. Maximum full-frame mean absolute channel difference across all particle comparisons was 0.000030 on a 0–255 scale. Context loss and restoration returned an identical crowd and snow frame. ID capture emitters, unsupported kernels and gameplay queries keep the CPU path. No extra renderer or WebGPU device is required.

A second run deliberately exceeded the device animation texture height. CPU fallback matched the reference exactly. The restored WebGL context also reproduced the original frame.

## Full-detail stress results

[Per-case data](expanded-017.csv) cover 1, 2, 12, 50, 100 and 200 mixed and repeated full GLBs at fixed resolution. The report pairs three fresh trials per candidate material mode with the retained 0.16.0 controls from the same machine. Browser pacing and background load vary between sessions. The 12 final image hashes matched under both material options across versions. All 480 candidate GPU queries returned, as did the 480 stored baseline queries. The worst candidate callback was 222.3 ms. The historical 932.8 ms interval did not recur.

| 200 full GLBs | CPU p95 ms | GPU p95 ms | Frame p95 ms |
|---|---:|---:|---:|
| Mixed, isolated | 131.70 | 45.25 | 133.10 |
| Mixed, shared | 86.80 | 42.95 | 88.00 |
| Repeated, isolated | 126.40 | 47.65 | 127.20 |
| Repeated, shared | 76.10 | 42.72 | 76.70 |

All four stress cases exceed 16.67 ms. They draw 5,200 calls and upload 819,200 pose bytes each frame. Sharing remains opt-in. Use authored lower-detail assets and animation rows where appropriate. Keep final capture quality under application control.

## Reproduction

Install the archive in examples/spatial as described in the [verification record](../engineering/EXPANDED-017.md). Run each hardware trial by itself. Use different output files for the three gameplay trials. The JSON includes local paths for raw traces and still frames.

```sh
node tools/qa/browser-production-scale.mjs --gameplay --gpu-profile > trial1.json
node tools/qa/browser-production-scale.mjs --gameplay --gpu-profile > trial2.json
node tools/qa/browser-production-scale.mjs --gameplay --gpu-profile > trial3.json
node tools/qa/check-gameplay-017.mjs trial1.json trial2.json trial3.json
node tools/qa/browser-production-scale.mjs --simulation
```

For throughput, repeat all three gameplay commands with `--uncapped` and separate filenames. Avoid mixing environments. For the full-detail comparison follow the [baseline procedure](runtime-017.md) with a separate measurement directory, then run `node tools/qa/report-runtime-017.mjs`.
