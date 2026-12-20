# MAV-111 rendering evidence

## Reproduction

Use Node 22.12 or newer in the Maverick root, with the root, both examples and render3d dependencies installed from their locks. The local browser checks use Chromium on Windows. Set EDGE to the executable when needed. Office requires [two local Avatarium fixtures](../../../examples/office3d/README.md). The renderer qualification tests use real WebGL2. Run the performance commands sequentially on an otherwise idle device.

```powershell
npm run typecheck
npm test
npm run check:circus-bundle
npm run build --prefix examples/circus
npm run build --prefix examples/kungfu
npm test --prefix packages/render3d
npm run test:consumer --prefix packages/render3d
npm run test:browser --prefix packages/render3d
npm run test:actors --prefix packages/render3d
node --test examples/office3d/simulation.test.mjs
node examples/office3d/browser.test.mjs
node tools/portal-dev.test.mjs
node tools/qa/browser-render-baseline.mjs
node tools/qa/browser-render-baseline.mjs --compare
node examples/office3d/browser.test.mjs --benchmark
node examples/office3d/browser.test.mjs --benchmark --matrix
node examples/office3d/browser.test.mjs --profile
node tools/qa/report-layer-results.mjs
```

Each capture prints its output path. Keep the PNG and JSON evidence separate from the temporary browser profiles. The report checks archived frame hashes, run lengths, backend pairings, missed deadlines and tick-120 digest equality. Supply two JSON paths to check fresh rectangle and matrix runs. The historical comparison requires Git object a4ca470f101213333e5e9df55690079d0d4c845e.

## L0 and compatibility

[Reference](reference.json) records the original ESM runtime and built pilot assets by SHA-256, Edge version, viewport, inputs and raw CPU and frame intervals. Its ESM digest matches the Circus bundle at the pinned commit. The checkout also contained work in progress. The exact build hashes identify the tested files. [Replay](replay.json) records the integrated build. Each synthetic capture uses 30 warm-up frames followed by 120 samples at 640 × 360, DPR 1, with Japanese text. The rectangle and raised-map screenshots matched on both legacy backends. The wall-clock Circus gameplay screenshot varied. The deterministic comparison below removes the scheduling difference.

[Fixed replay](fixed-reference.json) builds each pilot against the pinned SDK, current SDK, and current SDK with a detached 2D presenter. It controls random input with seed 111, steps presentation at 60 Hz and captures canvas pixels at frames 30 and 154. Each key is down for five frames and released for 57. Circus uses Space and Enter to reach [Stage 1](fixed-circus-before-interaction.png). Kung Fu uses Enter twice to [pause](fixed-kungfu-before-interaction.png). The title and interaction PNG hashes matched the original SDK, detached source and final shared WebGL surface in both games. This tests compatibility upload and readback. Native quad performance is measured separately.

### Regression coverage

The [feature inventory](../../FEATURES.md) maps to these checks. Root test names below are relative to test/ and omit .test.ts. The editor suites are in tools/editor/test and packages/create-maverick/test.

| Area | Regression checks |
| --- | --- |
| Lifecycle, timing, input, debug displays | game-lifecycle, lifecycle-regressions, loop-and-input, touch-input, viewport-and-iso |
| Scenes, prefabs, elements, timers, tweens, signals | scene, scene-layers, element-manager, input-timers-tweens-save, lifecycle-and-timeline |
| Viewport, no-WebGL fallback, camera, animation, maps, collision and movement | webgl2-and-viewport, camera-and-transforms, animation-and-tilemap, managed-map, elevated-map-geometry, elevated-managed-map, map-importers, collision, advanced-collisions, kinematics |
| Images, managed sprites, particles, pathfinding, lighting and effects | sprite-manager, frame-animation, collision-system-pathfinding-particles, lighting2d, managed-lighting, post-processing, sprite-grid |
| Managed fonts, text, localization, canvas and modal UI, layouts and accessibility | ui-and-text, ui-expanded, managed-ui, localization-and-dialog, browser-ui-accessibility.mjs |
| Audio, managed cues, saves, version checks and cache busting | audio-buses, sound, input-timers-tweens-save, cache-bust-and-version-checker, browser-audio-authoring.mjs |
| Gameplay, behaviors, samples, Play and visual editing | visual-behavior, behavior-graph, scene-hierarchy, play-breakpoints, play-profiler, browser-lighting-authoring.mjs, both built games and Office |
| CLI, project wizard and browser, Code Studio, package, exports and quality | project-wizard, managed-project, code-highlight, code-project-errors, starter service build and ZIP tests, renderer consumer |

### Context ownership

- GameViewport owns direct context acquisition for legacy Canvas and the WebGL2 compatibility overlay. Game's focus indicator can fall back to a visible 2D context only in the built-in path. Lighting2D and TileMap use detached lightmaps and chunk caches.
- CircusGame, BaseStageScene, StageSelectScene, both TitleScene and GameOverScene implementations and FightScene draw through Viewport.Canvas2DContext. The detached bridge preserves drawing order and source readback. Direct visible-canvas context users and projects without WebGL2 stay on the built-in backend. Studio preview canvases remain editor-owned.
- In external mode, supply present2D(source, visible) only for compatibility drawing. Create the renderer once for visible, resize it to source.width and source.height, and render source as one dynamic image item. Dispose the renderer on host teardown. This path uploads a full surface. Native passes use batched vertices, atlas textures and per-label rasters.
- SceneManager.Current identifies the base. Push and pop operate on insertion order. Draw and update order are independently stable. Input starts at the front of draw order. A modal captures unhandled input. pauseBelow suspends earlier layers and disables their default input. scene.Timers and scene.Tweens follow that suspension. Game timers stay global. Use onSuspend and onResume for host audio and cancel controls on suspension. Native external hosts supply their own transition visuals. The compatibility path supports the existing Canvas transitions.

## L1 and L2 checks

Office and /office?flat each replay nested menus followed by 100 pause push/pop cycles on a single WebGL surface. The test counts canvas and context acquisition, new subscriptions, retained geometry and textures and world time. It exercises animated dialogue, pause and settings, resize from DPR 1 to 2, keyboard, touch, simulated gamepad polling, focus and teardown. The package probe checks atlas crop, clip order, projected tile batching, capture filtering, screen picking, dynamic texture resize, context recovery, 100 screen cycles, 50 mounts and 50 reuses. The actor run covers Rowan and Amara separately.

## Performance

Edge 159 on Windows with AMD Radeon Graphics (ANGLE D3D11, 0x1638). The 640 × 360 fixture uses DPR 1. Each backend runs in its own document for ten seconds of warm-up and 60 seconds of sampling, repeated five times. Timing includes CPU submission. The browser presented at about 120 Hz. Count every interval over 16.67 ms against the 60 Hz target. Each row gives the median of the five per-run percentiles, total missed deadlines and maximum browser-reported JS heap in decimal MB. The heap estimate can include previous documents. A zero update measurement means the work was below timer resolution.

- The rectangle fixture moves 1,000 opaque quads. Three.js submits one draw and 2,000 triangles.
- The isometric fixture uses 64 projected tile bounds on an elevated 8 × 8 map. The independent L0 screenshot uses diamond paths and Japanese text.
- Mixed compares 24 boxes, a moving camera and 32 animated HUD quads on a stacked Canvas layer versus the same HUD in the Three.js frame. The baseline composite is reconstructed from the two buffers for the tick-120 hash. This is a controlled scene, separate from the interactive Office and actor checks.

| Workload | Backend | p50 ms | p95 ms | p99 ms | Misses | Update p95 ms | Draw p95 ms | Peak MB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Rectangles | Canvas | 8.3 | 8.5 | 8.6 | 0 | 0.1 | 0.4 | 13 |
| Rectangles | WebGL2 | 8.3 | 8.5 | 8.7 | 16 | 0.1 | 0.9 | 17 |
| Rectangles | Three | 8.3 | 8.6 | 8.7 | 8 | 0.1 | 0.9 | 20 |
| Isometric | Canvas | 8.3 | 8.4 | 8.5 | 0 | 0 | 0.1 | 12 |
| Isometric | WebGL2 | 8.3 | 8.4 | 8.5 | 0 | 0 | 0.3 | 14 |
| Isometric | Three | 8.3 | 8.4 | 8.5 | 0 | 0 | 0.2 | 14 |
| Mixed | Stacked | 8.3 | 8.4 | 8.5 | 0 | 0 | 0.4 | 25 |
| Mixed | Three | 8.3 | 8.4 | 8.5 | 0 | 0 | 0.4 | 25 |

[Rectangle samples](paired.json.gz) and [matrix samples](matrix.json.gz) contain the raw intervals and draw times. A development run that loaded Office assets while testing projection was excluded. The retained matrix uses a dedicated page. All three workloads compare the framebuffer digest at tick 120. These samples establish a desktop comparison only. Canvas submission is cheaper for simple quads. Three.js also incurs an additional module load. Leave existing project defaults in place.

### Separate instrumented samples

[Profile](profile.json.gz) contains one short run per combination with browser caching disabled, sampling allocations, GPU timer queries when available, and 20 synthetic key events. Startup measures module import through first submission on localhost. Input latency measures event timestamp to end of next draw submission. Physical display latency, cold OS caches and total GPU memory are outside this measurement. [Resource inventory](resources.json) records loaded files and SHA-256. Gzip per file totals 98,599 bytes for the root runtime and 521,136 bytes with the optional renderer. This is the served module graph, before application bundling.

| Workload | Backend | Startup ms | Input p95 ms | Sampled allocations MB | GPU median ms |
| --- | --- | ---: | ---: | ---: | ---: |
| Rectangles | Canvas | 46.6 | 48.7 | 0.9 | unavailable |
| Rectangles | WebGL2 | 130.9 | 9.1 | 63.9 | 0.094 |
| Rectangles | Three | 115.3 | 9.1 | 26.6 | 0.134 |
| Isometric | Canvas | 16.0 | 8.7 | 1.0 | unavailable |
| Isometric | WebGL2 | 24.1 | 8.8 | 5.7 | 0.070 |
| Isometric | Three | 71.7 | 7.9 | 10.5 | 0.039 |
| Mixed | Stacked | 108.7 | 7.7 | 17.3 | 0.128 |
| Mixed | Three | 77.1 | 8.9 | 21.7 | 0.147 |

The short profile includes diagnostic overhead. Treat its outliers as investigation leads. [Circus stages 4 and 5, native effects and IDE exports](l2/README.md) have a separate desktop record. Browser touch emulation cannot establish mobile performance. No backend retirement or Avatarium cutover follows from these results.

## Integrated verification

Root type checking, declaration build and Circus bundle parity passed. The root test command passed 155 engine, 35 pilot and 94 tooling tests. The renderer passed 23 unit tests, the isolated consumer and browser probes. Five Office simulation tests, the Office browser journey, portal and extended actor checks passed. Chromium also exercised accessibility, lighting, audio and asset authoring.

The old cached behavior-graph fixture failed on Play. Rebuilding a fresh mixed v6 project with the current packed SDK and running the same assertions on an isolated browser port passed. All three Play sessions created one canvas and left zero on exit. Code Studio saved and built the hook and Hosted Play matched the code-award signal. The diagnostic run added logging and a timeout. No tracked behavior-editor test was relaxed.
