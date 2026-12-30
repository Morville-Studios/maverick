# Simultaneous camera feeds and diagnostics

## Decision record · M2/M7 · 2026-12-28

The existing WebGL2 camera bank applies the posed frame, lighting and lens. Use Three.js 0.180.0 [render targets](https://threejs.org/docs/pages/WebGLRenderTarget.html) to keep feed images on the GPU. Hide every feed screen during auxiliary draws to avoid feedback.

Use the existing renderer profiler's asynchronous [timer extension](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) where supported. CPU submission and GPU elapsed time cannot establish physical presentation. Keep missing samples null and validate actual scanout separately. Keep the old path by omitting feeds and profiling. Measure both paths and capture the same pixels before replacing production compositing.

## Choose a live feed or a decoded screen

Use `frame.screens` for canvas artwork or snapshots from `GameVideo.snapshotAt`. Use a camera feed when a screen shows the **same** moving 3D world from a different viewpoint. A single bank evaluates the pose, renders the auxiliary cameras, then draws their textures inside each main view. No extra simulation step, second engine instance or CPU readback is needed.

```js
import {createCameraBank} from '@morvillestudios/maverick/cinematic'

// Reuse the existing WebGL2 viewport. Supply the same feed options to preparation
// and rendering. The frame must include a box with id 'monitor'.
const bank = createCameraBank(view)
const panel = {
  id: 'main', rect: [0, 0, 1, 1],
  position: [0, 1, 4], target: [0, 1, 0], fov: .8, look: 'cel'
}
const feeds = [{
  node: 'monitor', width: 640, height: 360,
  panel: {...panel, id: 'reverse', position: [0, 1, -4]},
  exclude: ['foreground']
}]
await bank.prepareFrameAsync(frame, [panel], {feeds})
bank.inspect(frame, [panel], query => {
  const point = query.project([0, 1, 0])
  if (point?.inside) console.log(query.id, point.x, point.y)
}, {feeds, profile: true})
console.log(bank.diagnostics())
// At teardown dispose the bank before disposing the viewport.
bank.dispose()
```

Use one or two distinct output boxes. Supply a full panel rect and a unique panel ID per camera. Each feed is limited to 2048 × 2048 physical pixels or the device texture limit, whichever is smaller. Every feed display is hidden during every auxiliary draw. `exclude` hides additional frame nodes or actor roots by ID for that view. A feed box cannot also receive an ordinary frame screen. The generated emissive material temporarily replaces the box material during beauty rendering. The underlying box remains in the scene for other capture passes. The next render without feeds or bank disposal releases the targets.

Call `update(seconds)` on each emitter once before evaluating all views. Use the same absolute seconds for the actor, video and particles. Use `bank.resetHistory(history)` at actual cuts. Keep camera direction, transitions, light selection and edits in the application. A query is valid only inside the synchronous callback. Coordinates are top-left drawing-buffer pixels in the corresponding feed target or main canvas.

## Interpret diagnostics

`bank.diagnostics()` reports the build-stamped engine version, Three.js revision, WebGL2 selection, HDR and timer support, maximum texture size, allocated feed pixels, renderer counts and observed fallbacks. A present HDR target is a capability rather than a guarantee that every output uses it. Reconcile the version with the installed package and archive integrity separately.

Enable `profile: true` on selected calls. The last 120 measured passes identify the panel, feed status, capture channel, CPU submission time, GPU elapsed time when available, draws and triangles. Each camera sample includes its optical processing. CPU submission excludes later readback. A camera pass nested in an outer GPU query retains its CPU counters. The shared GPU queue has four slots. Pending, unsupported, disjoint, nested and skipped GPU timings remain null unless a valid result arrives. Poll a later diagnostics snapshot for completed measurements. Presentation stays null because submission cannot establish physical display time. Record device presentation observations separately.

## Verification

Run the existing renderer browser harness with `--render-suite=feeds13`, `--render-suite=video11` and `--render-suite=replay13`. Use `MAVERICK_RENDERER_DIST` for the unpacked candidate. The first test covers two camera feeds, visibility masks, inspection, rejected inputs, a thrown callback, nested profiling, disposal and 36 projected markers. The second reads numbered video frames in both realistic and cel views. The third replays 4,823 frames of an animated synthetic skin, moving crowd proxies, ground marks, two live feeds, smoke and sparks twice at a simulated 24 fps. It hashes every frame and checks 128 shuffled seeks, one pose evaluation per frame and resource counts after remount.

In isolated Edge WebGL2 with Three.js r180, all 36 projection samples were within 0.173 pixels. The six decoded frame pairs matched in both looks. The 320 × 180 replay with two 96 × 54 feeds produced 4,823 distinct frames and identical hashes on repetition and seeking. Counts stayed at nine programs, three textures and four geometries across remounts. These functional results do not establish sustained performance at delivery resolution or acceptance of a specific production shot.
