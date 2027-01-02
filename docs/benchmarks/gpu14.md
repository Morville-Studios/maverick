# M14-GPU-01 · matched development runs

## Final Windows controls · 2 January 2027

Motion75, Three.js 0.180.0, Edge 159.0.4402.78, RTX 3060 D3D11. Office76–77 enabled existing sharing, skin batches and shadow batching. Anime fell back to individual draws (736). Office78 temporarily allowed eligible opaque anime beauty batches. Five actors in two batches, 592 draws, eight changed pixels, max RGB 5 and none above 12. Office79 paired fixture reduced 51 → 27 draws and 101 → 77 with shadows, matching all eight outputs. The original pair fixture skipped recovery. Session83 now checks interrupted shutter capture and restoration in both modes.

Office80 used that experimental condition on the motion75 archive. Series EzIlq2, 1120 × 860, five alternating 60+ second pairs versus 1.3.1. All gameplay and image limits passed. Median frame p95/p99 went 19.6/67.1 → 18.8/68.8 ms, CPU 11.8/14.1 → 10/12.1 and GPU 8.984/11.118 → 7.429/10.003. Startup 10644.4 → 11503.3 ms, dedicated 995.547 → 1038.715 MiB, shared 513.938 → 512.363 MiB, JS 235.221 → 257.577 MiB and links 81 → 101. Pair five p95 19.2 → 108.4 ms with 405 late intervals over 25 ms. Office81 grouped shadows only, exact image but smoke p95/p99 124.8/183.4 ms. Both rejected. No trial paths in the checkpoint.

Pacing82 stopped after idle. Pacing84 completed all three 60 s controls. Edge RTX idle, retained and transient callback p95 were 8.4 ms each. Chromium on AMD Radeon Graphics measured 33.4, 8.4 and 8.4 ms respectively. These are two different adapters and empty pages, with checkpoint activity during the run. No timing credit or correction to game evidence. Use [the qualification guide](../../tools/qa/gpu14.md) for fresh matched controls.

31 December 2026. Edge 159.0.4402.78, RTX 3060, ANGLE D3D11, Three.js 0.180.0. Run [the local comparison](../../tools/qa/gpu14.md) with five alternating pairs per game, at least 60 seconds per launch. **Exclude Office from this series.** Its folder had no manifest and Vite could resolve the workspace package by name. An attempted 1.2.1 launch then reported surface-busy because the workspace viewport also opened the canvas. The new isolated fixture declares its own package and rejects every loaded file outside its installation. Retain these rows only for diagnosis. The earlier review01 package predates the final control, profiler and overlay changes. Keep these measurements separate from final qualification.

Archive SHA-512 in base64

- 1.3.1 `GVHEhTtSeaEI53lGf5faA9ZQNx4fUXxvnKMTYUBA+SemagvnTHbQj3+UKzJtCWhx6Rm96pJukpFWo/vxJDBZiw==`
- 2.0.0 `7QxoSmNLvU68Zxl1DpjzYQOE1pKrXZXvwu1bffWiZ6vKqTFaSDk1ZzS1OkAiqn8Lo/bVGoQFIhcDDCn0SBI2oQ==`

Frame, CPU submission and GPU times are medians of run p95 / p99 in ms. Launch is median / p95 ms. GPU process dedicated / shared memory in MiB includes browser overhead. JS sizes are largest / total / gzip bytes. Draws per sampled frame come from the separate short probe.

| Game | Package | Frame | CPU | GPU | Launch | Memory | JS | Draws/frame |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| circus | 1.3.1 | 16.7 / 16.8 | 3 / 3.7 | 3.514 / 7.68 | 5424 / 5897.3 | 116.977 / 22.246 | 940769 / 988970 / 277609 | 39.86 |
| circus | 2.0.0 | 16.7 / 16.8 | 2.5 / 3.1 | 3.629 / 7.596 | 5453.8 / 5511.1 | 117.566 / 22.078 | 959642 / 1007843 / 284883 | 31.86 |
| kungfu | 1.3.1 | 16.7 / 16.8 | 1.2 / 1.6 | 1.375 / 11.661 | 992.1 / 1044.7 | 102.727 / 21.691 | 941393 / 989594 / 280979 | 12.12 |
| kungfu | 2.0.0 | 16.6 / 16.7 | 0.9 / 1.2 | 1.28 / 12.003 | 797.6 / 974.3 | 106.273 / 21.566 | 960296 / 1008497 / 288722 | 12.15 |
| office3d | 1.3.1 | 16.7 / 16.8 | 11.6 / 13.4 | 6.604 / 9.535 | 9172.4 / 10643.9 | 979.305 / 518.613 | 1952339 / 2048798 / 618027 | 736.00 |
| office3d | 2.0.0 | 16.7 / 16.8 | 11 / 12.8 | 6.892 / 8.163 | 9683.1 / 10654.8 | 976.543 / 517.957 | 1297552 / 1345753 / 431285 | 736.00 |

All three gameplay probes matched input outcomes in this run. The Office package provenance failed subsequent review. Each reported one visible WebGL2 surface. No steady full-frame transfer was detected. The older baseline probes lack per-file bundle hashes and complete lifecycle counters. These are development comparisons only.

- circus series-Bn8vma · active RGB mean 0.0554 / 255, 0.0303% above 12 / 255. Frames over 25 ms by launch 112, 12, 1, 2, 1 → 30, 35, 0, 0, 1.
- kungfu series-D45kP3 · active RGB mean 0.0000 / 255, 0.0000% above 12 / 255. Frames over 25 ms by launch 0, 9, 56, 15, 0 → 7, 3, 0, 19, 0.
- office3d series-pHQkyw · active RGB mean 0.0000 / 255, 0.0000% above 12 / 255. Frames over 25 ms by launch 2, 2, 7, 4, 2 → 15, 0, 0, 0, 0.

CPU submission p95 decreased in each game. GPU p95 increased for Circus and Office. Kung Fu GPU p99 increased. Keep performance, full visual approval and device checks open. Do not extrapolate cadence to another device.

## SC-MAV-PRISM-01 and M14-GPU-01 · mixed arena

Use the [authorized staging procedure](../../tools/qa/gpu14.md) on the current arena revision. The earlier cards trial has different source. Keep both. The paired reference scripts supply the same camera, foil inputs and hand state in all three arms. Preserve the flow through inspection controls. The first attempt skipped the presenter and produced blank references. A second used wall time and reached different battle phases. Neither is valid evidence for retiring a workaround. The fixed probe advances 108 simulation steps at 60 Hz and sets the server clock to the same elapsed time.

The game supplies art, front, back, edge and selective mask shaders. The candidate uses same-view shader images, shared depth for the hand, transparent Draw.paintLayer caches for the panels and cached small artwork for the title and counters. Preserve fractional placement within icon caches and avoid a second resample when drawing an existing print. Only disposable fixtures changed.

Archive SHA-512 in base64 `EmCS8Pne7xM2QsSmXqycWBj1MN5CkUuJ1eZ8nC2l+rdLI9W5VTbujw4uTG4aat1M/oLKH6e9UMoq+rRis7s6WQ==`. Candidate fixture SHA-256 `725199ee74fc8c3c4825336d82ddcb7a0062f0281fa08bf682c6a77c0b0d52eb`. Same desktop adapter and browser as above. Values are mean absolute RGB error on 0–255 and percent of pixels above 12 in any RGB channel. Limits are mean ≤2 and fraction ≤1%.

| View | vs 1.2.1 mean / % | vs 1.3.1 mean / % |
| --- | --- | --- |
| active | 0.2253 / 0.0461 | 0.2253 / 0.0461 |
| match | 0.5568 / 0.9217 | 0.5568 / 0.9216 |
| initial | 0.7206 / 0.8846 | 0.7206 / 0.8846 |
| front | 0.2489 / 0.0461 | 0.2489 / 0.0461 |
| back | 0.2489 / 0.0461 | 0.2489 / 0.0461 |
| edge | 0.3055 / 0.0461 | 0.3055 / 0.0461 |
| tilt | 0.2516 / 0.0461 | 0.2516 / 0.0461 |
| light | 0.2516 / 0.0461 | 0.2516 / 0.0461 |
| foil | 0.2638 / 0.0938 | 0.2636 / 0.0938 |

Nine matched views passed against each published package. The initial candidate exceeded the limits in the lobby (1.1132%) and match (1.0226%). Caching with rounded placement also failed. Review the latest output independently before artistic signoff. Ten deliberate loss and restore cycles each produced the expected diagnostic, one WebGL2 game context and the same 15 hand meshes. After recovery 16 pixels changed, peak 1 and zero over 12. No full-size transfer or pending animation callback after unmount.

The latest game already uses a GPU surface. Over the short active probe both published builds used seven draws per sample and the candidate used ten. This differs from the earlier compatibility presenter. Do not use its 60 uploads as this revision’s baseline.

## Isolated direct submission · direct01

Candidate 2.0.0 at c5e2795 plus changes. Archive 929,725 bytes. SHA-512 in base64 `liIkDAd8xhKNqJix3WcWPViNvayrnGYiETRhZYSLT42vwLGLgqDQ9qGeF8RZfa7yV1Qt3rOMi8LR6dO9Z6j6yw==`. Reference captures were repeated after enforcing an isolated package boundary. All paths were verified at build time. Use M14_ISOLATED=1 throughout. The arena uses Draw.drawShaderGroup for final passes and retains renderGroup for reusable images. Keep 1.x source and lock together for rollback.

| Fixture | Engine modules | Largest / total / gzip JS bytes | Draws / sample | Max RGB mean vs 1.2.1 / 1.3.1 | Max % over 12 vs 1.2.1 / 1.3.1 |
| --- | --- | --- | --- | --- | --- |
| arena | 64 | 1118552 / 1166753 / 362131 | 8.00 | 0.71980 / 0.71980 | 0.92130 / 0.92130 |
| circus | 64 | 973264 / 1021465 / 289777 | 31.98 | 0.05538 / 0.05538 | 0.03032 / 0.03032 |
| kungfu | 64 | 973913 / 1022114 / 293560 | 12.13 | 0.00000 / 0.00000 | 0.00000 / 0.00000 |
| office3d | 172 | 1312081 / 1360282 / 436200 | 736.00 | 0.00000 / 0.00000 | 0.00000 / 0.00000 |

All 24 comparisons passed. Each game presented one WebGL2 context on one visible canvas, without a cross-context frame copy or full-screen upload in the measured phases. The three movement probes matched their baseline positions. The arena reached practice step 108 with eight cards and 15 meshes. Each of the ten forced losses recovered. The final comparison to the pre-loss frame changed 14 pixels, maximum one level. All four had zero scheduled animation callbacks after unmount.

Inspecting the captured Office and arcade frames showed the player, game field and HUD. The tilted card retained its print, foil, rounded edge and readable controls. This is a technical comparison of selected frames. Creative acceptance and physical device qualification remain separate.

In the probe spanning material changes and entry into practice, the intermediate GPU image path created 4,668 textures and deleted 795 programs. Direct submission and retaining batch caches through the final HUD pass reduced these counts to 145 and 3. Active inspection used 8 draws per sample versus 10 in the intermediate implementation and 7 in the published versions. Counts include scene changes. Keep these separate from elapsed-time and memory results.

## Isolated arena and Office recheck · 1 January 2027

Five alternating 60-second pairs per row on RTX 3060 and Edge 159 against 1.3.1. Run `tools/qa/gpu14-report.mjs` with M14_ISOLATED=1 and the listed trial and game. Frame, CPU and GPU values show p50/p95/p99 ms. Memory snapshots cover dedicated process usage and sampled JS heap in MiB. Preserve the original direct01 failure.

| Trial | Game | Arm | Frame | CPU | GPU | Dedicated | Heap |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| focus01 | office3d | prior | 8.3/16.5/16.8 | 7.5/11.6/15.1 | 4.754/6.701/8.222 | 977.070 | 244.255 |
| focus01 | office3d | candidate | 8.3/8.5/16.7 | 6.8/10.2/12.2 | 4.721/5.850/7.168 | 977.535 | 246.953 |
| focus01 | arena | prior | 8.3/8.5/8.6 | 0.3/0.4/0.5 | 1.174/1.220/1.246 | 130.477 | 6.217 |
| focus01 | arena | candidate | 8.3/8.5/8.6 | 0.6/0.9/1 | 1.522/1.589/1.790 | 152.789 | 17.376 |
| bounded01 | arena | prior | 17.6/18.2/18.6 | 0.3/0.4/0.6 | 1.182/1.267/3.300 | 140.238 | 5.620 |
| bounded01 | arena | candidate | 17.6/18.2/18.6 | 0.5/0.8/1.1 | 1.534/1.669/2.387 | 124.473 | 14.307 |

focus01 used clean03 and a direct modal pass. bounded01 used clean04, stored thumbnails independently and disposed covered surfaces after snapshot. Each trial used a separate private migration in an isolated consumer. The [public guidance](../HANDOFF-gpu.md#bound-memory-while-inspecting-an-object) explains the trade-off. No consumer pin or checkout changed. The dedicated-memory gap reversed in bounded01. CPU, GPU p95 and heap remain higher. Compare only within the matched pairs as browser pacing changed between sessions.

### Mixed06 · 2 January 2027

Installed clean06. Frozen arena hash 4074b93c and bounded14 migration in a disposable isolated consumer, plus the three engine examples. The first PowerShell invocation split the paired mode into characters and produced no paired timing evidence. With literal --pairs121 and --pairs arguments, all 80 arms finished. Each row gives the median across five ≥60-second runs. Frame, CPU and GPU show p50/p95/p99 in ms. Dedicated GPU memory and peak JS heap use MiB. Compare within the named baseline only.

| Game | Baseline | Measured | Frame | CPU | GPU | Active dedicated | Peak heap |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| arena | 1.3.1 | 1.3.1 | 9.6/10.4/10.6 | 0.3/0.5/0.5 | 1.178/1.272/1.659 | 140.11 | 6.12 |
| arena | 1.3.1 | 2.0.0 | 9.6/10.5/10.6 | 0.7/1.0/1.2 | 0.725/1.876/4.094 | 124.98 | 16.11 |
| arena | 1.2.1 | 1.2.1 | 9.7/10.4/10.6 | 0.3/0.5/0.6 | 1.182/1.276/1.319 | 141.70 | 6.43 |
| arena | 1.2.1 | 2.0.0 | 9.6/10.4/10.6 | 0.6/0.9/1.1 | 1.526/1.703/2.010 | 124.87 | 16.22 |
| circus | 1.3.1 | 1.3.1 | 9.6/10.5/10.6 | 2.3/3.4/4.3 | 1.351/5.444/6.650 | 141.15 | 14.79 |
| circus | 1.3.1 | 2.0.0 | 9.6/10.4/10.6 | 1.9/3.3/4.7 | 1.212/5.318/6.204 | 137.06 | 15.41 |
| circus | 1.2.1 | 1.2.1 | 9.6/10.5/10.6 | 2.2/3.5/4.4 | 1.518/5.372/6.055 | 138.43 | 15.11 |
| circus | 1.2.1 | 2.0.0 | 9.6/10.5/10.6 | 1.7/2.6/3.3 | 1.654/5.594/6.253 | 138.69 | 15.21 |
| kungfu | 1.2.1 | 1.2.1 | 9.7/10.4/10.6 | 0.9/1.6/2.4 | 0.391/1.729/4.315 | 122.06 | 10.18 |
| kungfu | 1.2.1 | 2.0.0 | 9.6/10.4/10.6 | 0.8/1.5/2.7 | 0.392/1.177/3.119 | 121.99 | 12.48 |
| kungfu | 1.3.1 | 1.3.1 | 9.6/10.5/10.6 | 0.7/1.0/1.4 | 0.910/1.145/1.419 | 122.03 | 9.54 |
| kungfu | 1.3.1 | 2.0.0 | 9.6/10.5/10.6 | 0.6/0.9/1.1 | 0.965/1.170/1.699 | 122.00 | 12.32 |
| office3d | 1.3.1 | 1.3.1 | 9.7/19.5/20.2 | 10.0/13.7/15.9 | 5.892/8.951/11.781 | 989.89 | 234.98 |
| office3d | 1.3.1 | 2.0.0 | 9.6/10.6/19.6 | 9.1/11.6/13.0 | 5.695/7.692/10.278 | 989.84 | 236.27 |
| office3d | 1.2.1 | 1.2.1 | 9.8/19.7/20.5 | 11.2/14.0/18.3 | 6.183/9.482/12.064 | 1021.55 | 235.74 |
| office3d | 1.2.1 | 2.0.0 | 9.6/19.3/20.1 | 9.8/13.5/17.0 | 5.678/8.409/12.513 | 991.30 | 237.41 |

Office frame p95 improved against both controls but still reached 19.3 ms in the 1.2.1 series. Arena used less dedicated memory in both comparisons and more JS heap, CPU and GPU p95. Preserve those regressions. No independent physical-device or creative sign-off follows from this run.

### Mixed08 · 2 January 2027

Same isolated arena fixture and measurement definitions as mixed06. Reuse shader input rows and validated binding names, avoid constructing hierarchy sets for empty stages and use one visitation map for parent chains. No changes to game assets, uniform values, shader source, sample count or scene resolution. The mixed07 intermediate included the row reuse, before indexed binding and hierarchy changes.

| Game | Baseline | Measured | Frame | CPU | GPU | Active dedicated | Peak heap |
| --- | --- | --- | --- | --- | --- | ---: | ---: |
| arena | 1.2.1 | 1.2.1 | 9.6/10.4/10.6 | 0.3/0.4/0.5 | 1.181/1.272/1.295 | 140.18 | 6.43 |
| arena | 1.2.1 | 2.0.0 | 9.6/10.4/10.6 | 0.6/1.0/1.7 | 1.396/1.673/2.068 | 126.46 | 15.74 |
| arena | 1.3.1 | 1.3.1 | 9.6/10.5/10.6 | 0.3/0.4/0.5 | 1.172/1.274/1.611 | 144.64 | 6.12 |
| arena | 1.3.1 | 2.0.0 | 9.6/10.5/10.6 | 0.6/0.8/1.1 | 1.501/1.684/1.990 | 126.36 | 14.60 |

Each comparison finished ten arms. Frame p95 matched to the shown precision. Retain the higher CPU/GPU p95 and heap as regressions. The lower active dedicated GPU memory is a separate result.

Separately, 12-second card inspection allocation profiles using Edge HeapProfiler.startSampling at 2048 bytes including collected objects estimated 27,363,924 bytes on mixed06, 20,646,948 on mixed07, 17,861,960 on mixed08 and 7,128,068 on 1.3.1. These are sampled allocations during playback, not retained or peak heap. Do not infer a speed improvement from these single traces. Raw diagnostic files are .artifacts/alloc7-*.json.

### Buf15 · 2 January 2027

Installed archive QK9a44QP. With M14_ISOLATED=1, use `node tools/qa/gpu14-report.mjs buf15 arena office3d circus kungfu` to verify the 80 arm receipts against their fixture, bundle and sample data. Five alternating pairs per game against each published version, same Edge 159 and RTX 3060. Each cell lists published → candidate. Times are the median of five run p95s in ms.

| Game | Published | Frame | CPU | GPU | Dedicated MiB | Peak JS MiB |
| --- | --- | --- | --- | --- | --- | --- |
| arena | 1.2.1 | 10.4 → 10.5 | 0.5 → 0.9 | 1.274 → 1.684 | 144.63 → 126.53 | 6.42 → 14.59 |
| arena | 1.3.1 | 10.5 → 10.4 | 0.4 → 0.8 | 1.267 → 1.75 | 140.06 → 126.57 | 6.12 → 14.58 |
| office3d | 1.2.1 | 10.6 → 10.6 | 11.7 → 11.7 | 7.718 → 7.514 | 1002.42 → 996.34 | 237.34 → 235.34 |
| office3d | 1.3.1 | 10.6 → 18.8 | 11.9 → 11.6 | 7.993 → 7.256 | 1002.10 → 996.89 | 243.24 → 236.18 |
| circus | 1.2.1 | 10.5 → 10.5 | 2.9 → 2.9 | 5.28 → 5.718 | 135.98 → 137.16 | 15.09 → 15.49 |
| circus | 1.3.1 | 10.5 → 10.5 | 3.4 → 2.8 | 5.509 → 5.662 | 143.44 → 137.89 | 14.79 → 14.67 |
| kungfu | 1.3.1 | 10.5 → 10.5 | 1.1 → 1 | 1.176 → 1.179 | 122.03 → 122.11 | 9.66 → 12.21 |
| kungfu | 1.2.1 | 10.5 → 10.5 | 1 → 1 | 1.18 → 1.227 | 126.09 → 126.01 | 9.92 → 12.52 |

The Office comparison with 1.3.1 produced frame p95s of 10.6, 10.5, 19.0, 10.6 and 19.0 ms on the reference and 18.9, 10.5, 18.8, 10.5 and 19.5 on the candidate. Both groups span two frame intervals. Keep the regression. The arena still costs more CPU, GPU and heap despite lower dedicated memory. Circus used 16 versus 20 steady draws per frame but did not lower GPU p95. Kung Fu heap and GPU figures also remain higher. No regression waiver.

The separate empty16 experiment skipped empty scene submission and empty cast allocations in a disposable copy. Sampled arena allocations fell from 18,110,992 to 16,901,220 bytes, but the short probe CPU p95 rose from 0.8 to 1.0 ms and GPU p95 from 1.604 to 1.751 ms. Rejected before integration. The sustained candidate above contains neither change.

The separate clip17 arena probe skipped the quad test for all-zero bounds and skipped texture lease enumeration when every active image was used. The 12-second allocation sample fell from 18,059,488 to 17,554,676 bytes. Short smoke GPU p95 was 1.474 ms versus 1.604 on buf15, CPU p95 1.2 versus 0.8 ms. Image controls passed. This does not demonstrate an overall improvement. Neither change is in buf15.

### Arena heap inspection · 2 January 2027

In fresh Edge sessions sample Runtime.getHeapUsage after entering the same active match and after 12 seconds. Collect garbage only after measuring, then sample again and take a HeapProfiler snapshot. Sum self_size by node type, and count native WebGLBuffer objects. This probe changes GC scheduling and cannot replace the uninterrupted 60-second pairs. Local inputs are .artifacts/heap22.mjs and heap22-{prior,buf15,stream23}.json and corresponding logs.

| Build | Peak JS bytes | After GC usedSize | Snapshot code bytes | Live WebGL buffers |
| --- | ---: | ---: | ---: | ---: |
| 1.3.1 | 5,489,843 | 3,154,280 | 1,402,164 | 0 |
| buf15 | 18,047,158 | 6,024,360 | 3,426,120 | 149 |
| stream23 isolated | 12,051,431 | 6,007,984 | 3,425,480 | 44 |

The code category grew by 2,023,956 bytes between 1.3.1 and buf15, including 1,174,528 additional instruction stream bytes. Peak heap includes transient allocation. The isolated [interleaved attribute trial](../engineering/tasks/M14-GPU-01.md#arena-allocation-investigation--2-january-2027) removed 105 live buffers but retained only 16,376 fewer JS bytes after collection. The zero count in the reference reflects the different renderer path. It does not imply that the old version used no GPU memory.

Rejected stream23. Five alternating pairs of at least 60 seconds each, same arena fixture, buf15 → stream23. Median run p95 frame stayed at 10.5 ms, CPU increased from 0.9 to 1.2 ms and GPU from 1.7705 to 1.8801 ms. Median peak heap moved from 14.569 to 14.408 MiB and readiness from 2668.7 to 3312.7 ms. The short image check passed but fewer GPU buffers did not justify the sustained cost. Local raw results under .artifacts/gpu14-isolated/stream23/arena/series-*/results.json.

The delta24 probe intercepted float ARRAY_BUFFER subdata calls and compared each against the previous bits in the same typed array. Over 302 frames, 3,624 of 3,636 calls repeated identical data (405,888 of 407,232 bytes). A disposable build compared at most 64 floats per attribute before updating its version. In 305 sampled frames the calls dropped to zero. Image checks passed. Five alternating one-minute pairs against buf15 yielded median run p95 CPU 0.8 → 0.8 ms, GPU 1.7756 → 1.6906 ms and frame 10.5 → 10.5 ms. Median peak heap rose from 16.024 to 16.159 MiB, readiness from 2,552.4 to 2,691.6 ms. Keep the trial out of the package. This does not restore published costs.

### Office clip25 and prep26 · 2 January 2027

Fresh local Edge 159 D3D11, RTX 3060. For each row run five alternating matched pairs of at least 60 seconds against the published 1.3.1 fixture. Values show median reference → candidate per row. Both isolates matched the active reference image exactly and verified the input archive and raw measurements. Each retains the same Office content. In prep26 only the isolated view configuration adds prepareCharacterPasses: true. No consumer or demo default changed.

| Candidate | Frame p95 / p99 ms | CPU p95 ms | GPU p95 ms | Peak JS MiB | Ready ms |
| --- | --- | --- | --- | --- | --- |
| clip25 | 19.5 → 19.6 / 20.6 → 20.5 | 13.8 → 13.6 | 8.671 → 8.795 | 234.93 → 236.84 | 9195 → 10855 |
| prep26 | 20.0 → 19.4 / 28.6 → 21.0 | 14.7 → 12.7 | 9.737 → 8.928 | 234.32 → 249.73 | 11352 → 11488 |

The clip25 reference frame p95 varied from 10.6 to 20.2 ms and the candidate from 10.6 to 19.9. Both drew 736 times per frame in the separate probe. CPU profiles cpu26-prior and cpu26-clip25 sampled material refresh, getParameters and uniform uploads in both builds. The isolated preparation option improved median timing against its paired reference but increased JS memory and did not meet 16.67 ms. Reject as a default. Do not compare absolute performance between the two series or replace buf15 results. See local office25.jsonl and prep26report.jsonl.

### Arena shape attributes · 2 January 2027

Edge 159.0.4402.78, RTX 3060 D3D11, 1120 × 860. Compare ink42 and [shape44](../engineering/tasks/M14-GPU-01.md#arena-draw-cost--2-january-2027) in series-dQQQ9e under .artifacts/gpu14-isolated/shape44/arena. Fixture ec1ae2f9. The disposable draw44/matched.mjs runner substitutes ink42 for the timing control only. Preserve the comparisons to both published image sets. All ten arms ran at least 60 seconds.

| Median per run | Ink42 | Shape44 |
| --- | ---: | ---: |
| Frame p95 / p99 ms | 10.6 / 47.5 | 10.6 / 47.9 |
| CPU p95 ms | 0.7 | 0.7 |
| GPU p95 ms | 1.708032 | 1.577984 |
| Ready ms | 2936.6 | 2743.7 |
| GPU dedicated MiB | 128.574 | 128.500 |
| Peak JS bytes | 15,258,249 | 15,283,464 |
| Frames over 25 ms | 154 | 154 |

GPU p95 fell in all five pairs. The trial linked 21 programs on setup versus 19. Frame p99 and heap did not improve. The maximum JS peak was 17,726,576 bytes on the fifth trial. Keep the optimization isolated. The 1,529 long intervals spanned all 15 phases of timer sampling, with 81–124 per phase. Only one coincided with over 10 ms of measured work inside advance(). Do not deduct intervals or infer their cause from this correlation. Both installations passed the mixed plain, circular and polygon coverage checks during buffer growth and reuse.

### Empty-page frame pacing · 2 January 2027

Run the [local pacing control](../../tools/qa/gpu14.md) with ink42 and arena. Receipt directory .artifacts/gpu14-isolated/ink42/arena/pacing-j3sltf, same browser, resolution and adapter as shape44. No game, Three.js, Maverick, precision queries or application assets loaded into the blank document. The two WebGL2 profiles clear color and depth at each callback. Do not mix these single observations with paired game samples.

| One minute each | Intervals | Over 25 ms | Display p95 / p99 ms | Wall p99 ms |
| --- | ---: | ---: | ---: | ---: |
| Idle callbacks | 6,198 | 4 | 10.5 / 10.6 | 10.6 |
| Retained, matching native 2D | 5,367 | 160 | 10.6 / 66.6 | 67.3 |
| Transient | 5,665 | 152 | 10.6 / 40.8 | 45.3 |

Long intervals reproduce without engine code in both clear-only cases. These runs do not isolate the driver, browser compositor or other GPU activity. Retain all misses. Check a second controlled browser and adapter before attributing the long tail to a specific component. This does not explain away the separate submission, memory and GPU time gaps.
