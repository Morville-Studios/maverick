# Character and capture costs for 0.14.0

Tested the local archive sha512-Rvt55f2PtX+u/bx1vWbYNJSBVGgrqUoTtmPHJ/PUPZV0ehE+5EUWE9rooNYAS8ekSdTnVqH3VhNvyojPRRhzIQ== on an AMD Ryzen 7 5700G with integrated Radeon graphics, Edge 159 and ANGLE D3D11. These desktop samples do not predict standalone VR performance.

Follow the [installation procedure](production-012.md). Run node tools/qa/browser-production-scale.mjs once with MAVERICK_CROWD_FIXTURES unset and again pointing it at a private directory of matching GLBs prepared with Avatarium's crowd profile. The second set uses a 0.24 target triangle ratio and textures up to 512 pixels. This is asset preparation by Avatarium. Both sets used the same 55-joint animations. Comparing 1080p stills, the reduced model keeps the glasses, jacket and bow but shows more angular outlines at the hands and sleeves and loses some shoe detail. Keep full assets for close views.

Each crowd has five warm-up frames and 30 measurements at 1920 × 1080, including a synchronous pixel read. Misses count frames over 16.67 ms. With 30 observations p99 is the maximum. CPU submission is a separate measurement inside the frame. Texture estimates assume RGBA8 and exclude mipmaps and driver overhead. The runner aborted an import, reloaded both models, checked stable allocations and released the viewport.

With 200 mixed actors, sharing identical skeletons within each actor lowered renderer texture counts from 4,849 to 249. Median frame times changed from 129.6 to 71.4 ms at full detail and from 111.6 to 62.7 ms at reduced detail. Both trials used identical asset hashes. The original test ran on an earlier candidate, so these separate sessions measure the overall change. See the [Night Desk study](../CINEMO-PREVIEW-014.md) for the isolated palette comparison.

## Full detail

The two GLBs used 36722864 bytes. Geometry used 7414184 bytes and textures an estimated 371195904 bytes. First draw took 2124.5 ms and 628.3 ms after reload.

- rowan SHA-256 34f2d285638af10a3776d51e6de5f43156d603222d86e63d2bcfef96eff5de66
- amara SHA-256 daa5819fe5dc3f5e4af326bf44b06a4957115f311d105729841a0210125a6e92

| Models | Actors | Draws | Triangles | Submit p95 ms | p50 ms | p95 ms | p99 ms | Max ms | Misses / 30 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mixed | 1 | 26 | 56776 | 1.2 | 3.1 | 4.4 | 4.9 | 4.9 | 0 |
| Mixed | 2 | 52 | 107948 | 1.4 | 4.2 | 5.2 | 5.3 | 5.3 | 0 |
| Mixed | 12 | 312 | 647688 | 6.4 | 8.3 | 10.3 | 11.4 | 11.4 | 0 |
| Mixed | 50 | 1300 | 2698700 | 18.4 | 19.7 | 21.1 | 21.2 | 21.2 | 29 |
| Mixed | 100 | 2600 | 5397400 | 39.8 | 37.3 | 42.8 | 47 | 47 | 30 |
| Mixed | 200 | 5200 | 10794800 | 77.2 | 71.4 | 87 | 88.8 | 88.8 | 30 |
| Repeated | 1 | 26 | 56776 | 0.6 | 1.8 | 2.9 | 3.3 | 3.3 | 0 |
| Repeated | 2 | 52 | 113552 | 1 | 3.4 | 4.3 | 5.1 | 5.1 | 0 |
| Repeated | 12 | 312 | 681312 | 3.9 | 7.2 | 8.5 | 8.6 | 8.6 | 0 |
| Repeated | 50 | 1300 | 2838800 | 17.1 | 17.3 | 19.9 | 21.2 | 21.2 | 23 |
| Repeated | 100 | 2600 | 5677600 | 41.3 | 34.4 | 44.1 | 49.2 | 49.2 | 30 |
| Repeated | 200 | 5200 | 11355200 | 84.1 | 79.8 | 86.5 | 90.3 | 90.3 | 30 |

Pose preparation only, with 200 actors. Sharing uses four samples. The last case puts half the actors outside the visible region. These measurements exclude rendering.

| Models | Mode | Samples | Culled | p50 ms | p95 ms | p99 ms | Max ms | Misses / 30 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mixed | independent | 200 | 0 | 3.2 | 3.9 | 4.6 | 4.6 | 0 |
| Mixed | shared | 4 | 0 | 0.3 | 0.4 | 0.5 | 0.5 | 0 |
| Mixed | halfOutside | 4 | 100 | 0.3 | 0.4 | 0.8 | 0.8 | 0 |
| Repeated | independent | 200 | 0 | 2.9 | 3.9 | 4.5 | 4.5 | 0 |
| Repeated | shared | 4 | 0 | 0.2 | 0.3 | 0.4 | 0.4 | 0 |
| Repeated | halfOutside | 4 | 100 | 0.2 | 0.3 | 0.3 | 0.3 | 0 |

Capture resumed at index 125 after cancellation and completed 240 frames per resolution.

| Height | p50 ms | p95 ms | p99 ms | Max ms | Misses / 240 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1080 | 10.5 | 16.3 | 19.7 | 54.4 | 9 |
| 2160 | 32 | 62.5 | 155.6 | 179.7 | 240 |

## Reduced detail

The two GLBs used 7619308 bytes. Geometry used 2952972 bytes and textures an estimated 28311552 bytes. First draw took 1923.3 ms and 198.6 ms after reload.

- rowan SHA-256 311fbfd6404fadb5523249b1173ca7d3abc9d04a6b0672aebef723bd71a3faa8
- amara SHA-256 2fdf8e811dd836aeaf223a2139576066c89ac32b5bb34113e1195210b062ed32

| Models | Actors | Draws | Triangles | Submit p95 ms | p50 ms | p95 ms | p99 ms | Max ms | Misses / 30 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mixed | 1 | 26 | 17902 | 0.9 | 1.8 | 2.6 | 2.8 | 2.8 | 0 |
| Mixed | 2 | 52 | 36580 | 1 | 2.1 | 3.5 | 4.4 | 4.4 | 0 |
| Mixed | 12 | 312 | 219480 | 5.1 | 6.6 | 7.5 | 8 | 8 | 0 |
| Mixed | 50 | 1300 | 914500 | 15.9 | 16 | 17.9 | 19.3 | 19.3 | 5 |
| Mixed | 100 | 2600 | 1829000 | 35.4 | 31.9 | 38.2 | 38.3 | 38.3 | 30 |
| Mixed | 200 | 5200 | 3658000 | 66.1 | 62.7 | 69.1 | 75.7 | 75.7 | 30 |
| Repeated | 1 | 26 | 17902 | 0.3 | 1.3 | 1.6 | 2 | 2 | 0 |
| Repeated | 2 | 52 | 35804 | 0.9 | 2 | 3.4 | 3.9 | 3.9 | 0 |
| Repeated | 12 | 312 | 214824 | 3.7 | 5.6 | 7 | 7 | 7 | 0 |
| Repeated | 50 | 1300 | 895100 | 17.2 | 16.4 | 20 | 21.2 | 21.2 | 14 |
| Repeated | 100 | 2600 | 1790200 | 32.9 | 30 | 34.5 | 35.5 | 35.5 | 30 |
| Repeated | 200 | 5200 | 3580400 | 64.6 | 59.9 | 66 | 66.8 | 66.8 | 30 |

Pose preparation only, with 200 actors. Sharing uses four samples. The last case puts half the actors outside the visible region. These measurements exclude rendering.

| Models | Mode | Samples | Culled | p50 ms | p95 ms | p99 ms | Max ms | Misses / 30 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mixed | independent | 200 | 0 | 3 | 4.1 | 4.5 | 4.5 | 0 |
| Mixed | shared | 4 | 0 | 0.3 | 0.4 | 0.4 | 0.4 | 0 |
| Mixed | halfOutside | 4 | 100 | 0.2 | 0.3 | 0.3 | 0.3 | 0 |
| Repeated | independent | 200 | 0 | 2.6 | 4 | 4.4 | 4.4 | 0 |
| Repeated | shared | 4 | 0 | 0.1 | 0.3 | 0.3 | 0.3 | 0 |
| Repeated | halfOutside | 4 | 100 | 0.2 | 0.3 | 0.3 | 0.3 | 0 |

Capture resumed at index 125 after cancellation and completed 240 frames per resolution.

| Height | p50 ms | p95 ms | p99 ms | Max ms | Misses / 240 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1080 | 8.8 | 10 | 14.6 | 27.4 | 1 |
| 2160 | 28 | 37.7 | 116.4 | 131.7 | 240 |

Sharing and culling reduced the number of pose evaluations. Drawing 200 full characters still missed every 60 Hz deadline on this machine. Even the reduced assets missed every deadline at that count. Use measured distance cutoffs and limit the visible animated population. A headset budget needs the actual refresh rate and stereo timing on each device.

## Browser callback pacing

Run `node tools/qa/browser-production-scale.mjs --pacing-only` with each asset set above. The 0.14.0 archive beginning 6V7TN+35 ran in headless Edge on the same Radeon D3D11 desktop at 1080p. Each mixed crowd ran with a synchronous read after every draw, then with one draw per animation callback and a single read after measurement. Both used five warm-ups and 30 measured frames. The runner checks the final actor's head pose on each frame, draw and triangle counts, stable allocation counts and cleanup. The callback run omits the export benchmark. Concurrent CPU tests were running, so repeat in isolation before comparing changes.

| Detail | Actors | Draws | Median read wait ms | Median callback submission ms | Callback interval p50 / p95 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full | 12 | 312 | 4.6 | 6.6 | 8.4 / 9.3 |
| Full | 50 | 1300 | 5.1 | 21.6 | 22.6 / 28.0 |
| Full | 200 | 5200 | 3.4 | 85.3 | 85.9 / 102.9 |
| Reduced | 12 | 312 | 2.8 | 5.3 | 8.3 / 8.6 |
| Reduced | 50 | 1300 | 2.4 | 21.5 | 22.3 / 26.8 |
| Reduced | 200 | 5200 | 2.7 | 62.2 | 62.6 / 80.9 |

The read includes waiting for prior GPU work. Submission can include driver stalls. Callback spacing measures browser scheduling and work between callbacks. None measures hardware presentation directly. At 200 actors both variants exceed the 16.67 ms budget even without per-frame readback. Investigate the 26 draws per actor and per-actor updates before changing asset quality.

## Sharing materials across repeated actors

Tested the packed 0.14.0 candidate with integrity beginning VQTDVn9H on the same desktop and Edge 159. Both runs used the same camera, GLBs, independent poses and 1080p settings. Compare the default run with the [opt-in viewport](../MAVERICK-014.md#crowds-with-repeated-glbs) using animation callback intervals in ms (median / p95). The first pair ran default first. The second ran sharing first. The table keeps the columns in the same order for both.

| Detail | Actors | Default 1 | Shared 1 | Default 2 | Shared 2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full | 1 | 8.3 / 8.7 | 8.3 / 8.6 | 8.3 / 8.7 | 8.3 / 8.6 |
| Full | 2 | 8.3 / 8.5 | 8.3 / 8.5 | 8.3 / 8.5 | 8.3 / 9 |
| Full | 12 | 8.3 / 8.7 | 8.3 / 8.8 | 8.4 / 8.6 | 8.3 / 8.6 |
| Full | 50 | 19.8 / 22.7 | 14.1 / 19.9 | 21.3 / 24.7 | 15.5 / 18 |
| Full | 100 | 39.3 / 49.5 | 21.6 / 24.6 | 37.1 / 41.4 | 24.9 / 31.9 |
| Full | 200 | 75.4 / 88.2 | 44.3 / 51.3 | 72.5 / 76.6 | 42.4 / 51.6 |
| Reduced | 1 | 8.4 / 8.7 | 8.4 / 8.4 | 8.3 / 8.5 | 8.3 / 8.5 |
| Reduced | 2 | 8.4 / 8.5 | 8.3 / 8.5 | 8.3 / 8.9 | 8.3 / 8.6 |
| Reduced | 12 | 8.4 / 8.7 | 8.3 / 8.6 | 8.3 / 8.6 | 8.3 / 8.5 |
| Reduced | 50 | 17.1 / 20.1 | 11.6 / 13.6 | 17.5 / 19.3 | 11.2 / 12.3 |
| Reduced | 100 | 34.3 / 36.3 | 20.7 / 23 | 33.5 / 36.1 | 20.7 / 21.7 |
| Reduced | 200 | 68.5 / 148.6 | 39.9 / 46 | 66.4 / 91.7 | 41 / 43.2 |

All 24 paired final synchronous frames had identical SHA-256 hashes over raw RGBA bytes. Draws, triangles and texture and geometry counts matched per pair. Pose checks and unload checks passed. This sample does not cover arbitrary intersecting or coplanar geometry. The renderer still submits 5,200 draws for 200 actors. At that count, the faster result still exceeds a 60 Hz budget. Preserve default ordering for saved films and validate each intended workload.

Use the same installed archive, first with full assets and then with MAVERICK_CROWD_FIXTURES set for the second asset set. Save stdout as UTF-8. Reverse the first two commands for the second pair and use new filenames.

```sh
node tools/qa/browser-production-scale.mjs --pacing-only > default.json
node tools/qa/browser-production-scale.mjs --pacing-only --shared-materials > shared.json
node tools/qa/compare-actor-materials.mjs default.json shared.json
```

## Repeated and mixed actors after the hair visibility fix

Local build Y82PSYQ5, same desktop and Edge 159. Add `--include-repeated` to **all three** commands above. The repeated group uses independent animation times on copies of Rowan. The mixed group alternates Rowan and Amara. Both single-character controls render Rowan. All 48 final frame comparisons matched between default and shared materials, including draw and triangle counts. This checks one final picture per workload and the sampled head position throughout playback.

Each cell gives median / p95 callback spacing in milliseconds and the number above 16.67 ms out of 30. Trial 150 measured sharing first. Trial 151 reversed the order. Compare within a trial because the machine ran faster during the second trial.

| Detail | Models | Count | Default 150 | Shared 150 | Default 151 | Shared 151 |
| --- | --- | ---: | --- | --- | --- | --- |
| Full | Mixed | 1 | 8.3 / 8.5 (0) | 8.3 / 8.7 (0) | 8.3 / 8.5 (0) | 8.3 / 8.5 (0) |
| Full | Mixed | 2 | 8.3 / 8.6 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) | 8.4 / 8.8 (0) |
| Full | Mixed | 12 | 8.2 / 9 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) | 8.3 / 8.7 (0) |
| Full | Mixed | 50 | 19.4 / 23.1 (28) | 11.3 / 15.4 (0) | 13.8 / 15.3 (0) | 8.4 / 9.8 (0) |
| Full | Mixed | 100 | 37.1 / 40.8 (30) | 21.4 / 25 (30) | 26.6 / 42.9 (30) | 15 / 16.3 (1) |
| Full | Mixed | 200 | 67.9 / 76 (30) | 44.3 / 55.1 (30) | 51.9 / 59.8 (30) | 30.7 / 32.7 (30) |
| Full | Repeated | 1 | 8.3 / 8.6 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) | 8.3 / 8.6 (0) |
| Full | Repeated | 2 | 8.3 / 8.7 (0) | 8.3 / 8.6 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) |
| Full | Repeated | 12 | 8.3 / 8.6 (0) | 8.3 / 8.6 (0) | 8.4 / 8.7 (0) | 8.3 / 8.5 (0) |
| Full | Repeated | 50 | 17.9 / 21.1 (25) | 12.3 / 13.5 (0) | 13.6 / 15.4 (0) | 8.2 / 9.2 (0) |
| Full | Repeated | 100 | 36.1 / 39.4 (30) | 29.5 / 32 (30) | 26.4 / 29.2 (30) | 15.1 / 17.3 (5) |
| Full | Repeated | 200 | 69.9 / 75.8 (30) | 55 / 60.7 (30) | 52.2 / 60.2 (30) | 29.8 / 32.7 (30) |
| Reduced | Mixed | 1 | 8.3 / 8.5 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) | 8.3 / 8.4 (0) |
| Reduced | Mixed | 2 | 8.3 / 8.7 (0) | 8.3 / 8.6 (0) | 8.3 / 8.6 (0) | 8.3 / 8.6 (0) |
| Reduced | Mixed | 12 | 8.3 / 9.1 (0) | 8.3 / 8.7 (0) | 8.3 / 8.5 (0) | 8.3 / 8.5 (0) |
| Reduced | Mixed | 50 | 21.3 / 25.2 (30) | 12.7 / 15.2 (1) | 12.3 / 14.7 (0) | 8.3 / 9.9 (0) |
| Reduced | Mixed | 100 | 35.3 / 41.8 (30) | 24.3 / 28.2 (30) | 23.2 / 30.2 (30) | 14.2 / 16.5 (1) |
| Reduced | Mixed | 200 | 61.4 / 107.1 (30) | 48.7 / 51.5 (30) | 46.3 / 53.9 (30) | 28.3 / 31.3 (30) |
| Reduced | Repeated | 1 | 8.3 / 8.5 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) | 8.3 / 8.5 (0) |
| Reduced | Repeated | 2 | 8.3 / 8.5 (0) | 8.3 / 8.6 (0) | 8.3 / 8.5 (0) | 8.3 / 8.5 (0) |
| Reduced | Repeated | 12 | 8.3 / 8.5 (0) | 8.3 / 8.7 (0) | 8.3 / 8.5 (0) | 8.4 / 8.5 (0) |
| Reduced | Repeated | 50 | 16.1 / 18.6 (13) | 13.3 / 15.7 (1) | 11.6 / 12.7 (0) | 8.3 / 8.5 (0) |
| Reduced | Repeated | 100 | 27.9 / 34.4 (30) | 21.5 / 24.9 (30) | 22.9 / 25.7 (30) | 14 / 18.4 (2) |
| Reduced | Repeated | 200 | 56.2 / 65.6 (30) | 43 / 52.5 (30) | 44.7 / 50.6 (30) | 33.3 / 42.8 (30) |

At 200 actors all runs missed every interval. Sharing materials still submits 5,200 draws. Reducing the triangle count alone did not resolve submission cost. At 100 actors the results depend on the run. These are desktop browser callbacks. Standalone headset presentation remains unverified.

## Avatarium simulator · 200 copies of one character

The simulator already uses Maverick's instanced live skin renderer. The GLB tests above use separately loaded actor instances. Do not use the 5,200-draw result to describe the simulator. These workloads have different assets, resolutions, animation sampling, lighting and shadow settings.

Edge 159 on the same desktop, local package V0praDFo, Avatarium Chaos mode. At 200 visible actors the canvas was 946 × 734 and the host supplied 7,844,800 triangles per frame before any shadow or finishing passes. The material view enables shadows. The desktop Cel view uses anime ink and disables shadows. The draw count includes all camera panels and effects. It does not include a second shadow traversal in the normal material view. The two views cannot isolate the cost of ink alone.

Measure 30 consecutive browser intervals after ten warm-up frames. Advance the simulator by exactly 1/60 s per frame to compare like poses. Each timing cell gives median / p95 interval in ms and count above 16.67 ms. At a nominal 60 Hz small timing variations can exceed the threshold without dropping a whole display refresh.

| View | Mesh updates | Reported draws | Default first | Reuse first |
| --- | --- | ---: | --- | --- |
| material | Default | 10 | 24.59 / 27.74 (30) | 23.24 / 24.41 (30) |
| material | Unchanged mesh | 10 | 23.42 / 26.38 (30) | 23.89 / 25.93 (30) |
| cel | Default | 11 | 16.68 / 17.86 (16) | 16.60 / 18.41 (15) |
| cel | Unchanged mesh | 11 | 16.60 / 18.69 (15) | 16.72 / 17.54 (17) |

The trial passed an empty changed list after the initial upload during animation of fixed geometry. The regular and optimized paths matched three distinct RGBA hashes per group at 12, 50, 100 and 200 actors in both views and orders. The host resized during some smaller groups. Compare only equal-size pictures within each pair. At 200 actors all three pictures also matched across orders. The measured gain was inconsistent. Keep the current host behavior. A deforming mesh must still report each changed part.

To reproduce, copy [the measurement script](../../tools/qa/avatarium-crowd.mjs) to the root of the disposable Avatarium test project after installing the verified archive. Use the project's pinned Node and browser setup. Run `node avatarium-crowd.mjs INTEGRITY` with the full sha512 value from the candidate manifest and run again with `--reverse`. The script instruments the temporary browser page and closes the simulator. It does not change the saved project.
