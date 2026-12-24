# Actor reflections, camera startup and recovery in 0.17.0

## Reflect another actor

A single cube probe still captures world geometry by default. To include a guest, list its actor ID or live group index. Place the probe near the receiving surface. No guest receives this same probe. This prevents feedback and excludes the receiver from its own image.

```ts
import type {ReflectionProbe3D} from '@morvillestudios/maverick/render3d'

const reflectionProbe: ReflectionProbe3D = {
  position: [0, 1.6, 0], size: 64, intensity: 0.35, surfaces: ['eye'],
  contributors: {actors: ['guest'], liveGroups: [1]}
}
```

Pass reflectionProbe in Frame3D. A live slot addresses an entire group including all its instances. Use separate groups for contributors and receivers. The single live input uses slot 0. Missing guests are absent until loaded. The defaults recapture motion on every evaluated frame. Set refresh to false only for static content. Reused camera panels share one evaluation, so submit a new frame object after changes. Omit contributors to revert to world-only reflection. Probe positions and the selection of guests remain creative choices.

## Measure the first image

The viewport prepareFrameAsync function from /render3d and the camera bank prepareFrameAsync method from /cinematic accept the same optional measure setting. Both preserve the existing resolved stats and AbortSignal behavior. For example, after mounting a view and preparing the bank and panels, capture timings with

```ts
await bank.prepareFrameAsync(frame, panels, {
  signal,
  measure: {
    report(timing) { console.table(timing) },
    readback() { readCurrentPixels() }
  }
})
```

Supply your synchronous pixel readback in readCurrentPixels or omit readback for a null duration. Keep data stable until completion. Timings are host milliseconds. Setup includes actor and scene binding. Compile covers queueing shader programs. Link wait includes polling and scheduling. The upload stage explicitly initializes distinct mesh source textures, including warm visits. texturesVisited counts visits, not new allocations. Internal targets, bone textures, video and other late work stay in the stage that uses them. Presentation measures submission and any driver waits. GPU execution and display scanout are separate. newPrograms is the net change in the renderer's active program count. Use FrameProfiler3D for GPU samples. Omitting measure avoids explicit pre-upload and readback. Canceled preparations never report a finished image.

## Recover after an exception during a native draw

Aborting preparation and throwing inside a host callback are distinct from interrupting a WebGL call mid-draw. After an exception from native draw submission, stop dispatching frames, preserve the exception and last good host state, dispose the camera bank, profiler and viewport, and mount a fresh surface. Reload resources, resubmit the last good frame and resume clocks after preparation. Never reuse stale leases. For actual WebGL context loss follow the viewport status and restoration workflow. Do not force a context loss to handle a bad frame.

## Engine fixture results

Windows, headless Edge, AMD Radeon Graphics 0x1638, ANGLE D3D11. Three isolated runs on the 0.17.0 renderer overlay. Each table entry is a median of that column, so totals need not equal summed medians. These are diagnostic samples, not performance guarantees. The checks run from [the browser suite](../packages/render3d/test/browser.mjs) with the [reflection](../packages/render3d/test/reflection-fixture.mjs) and [camera bank](../packages/render3d/test/bank-ready.mjs) fixtures. GPU timings require timer-query support and used the browser developer extension switch.

At 384 × 384, the offscreen guest changed zero pixels with world-only capture. With guest capture, each side changed 274 red-channel pixels and Cel changed 300. Reversal, removal, transparent cutouts, role isolation, GLB reload and optional sharing passed. Both world and guest probes used seven passes and 98,304 estimated RGBA8 bytes. Times include the full draw. The live guest increases work across the cube faces. Keep this opt-in.

| Receiver | Count | World CPU ms | World GPU ms | World draws | Guest CPU ms | Guest GPU ms | Guest draws |
|---|---|---|---|---|---|---|---|
| Live | 1 | 0.7 | 0.067 | 4 | 1.0 | 18.009 | 11 |
| Live | 10 | 0.8 | 22.607 | 13 | 1.7 | 22.792 | 20 |
| GLB | 1 | 0.5 | 0.224 | 4 | 0.6 | 0.246 | 6 |
| GLB | 10 | 1.0 | 0.328 | 13 | 0.7 | 0.323 | 15 |

The 640 × 360 two-panel fixture uses skinned rigs, alpha, shadows and a textured prop. The late actor enters after the warm frame. Each measured preparation matched direct rendering in pixels and pose. Timing begins after GLB loading.

| Image | Setup | Compile | Link wait | Maps | Present | Readback | Total ms | New programs | Draws |
|---|---|---|---|---|---|---|---|---|---|
| Cold | 3.6 | 31.4 | 316.7 | 0.5 | 288.4 | 15.9 | 650.3 | 15 | 17 |
| Warm | 0.3 | 0.8 | 8.5 | 0.1 | 2.8 | 3.6 | 16.3 | 0 | 17 |
| Crossing | 0.2 | 0.7 | 8.4 | 0.1 | 16.6 | 3.4 | 29.2 | 2 | 22 |
| Retry | 0.2 | 0.8 | 9.3 | 0.1 | 4.0 | 4.4 | 19.0 | 0 | 22 |

At 128 × 128, throwing once from drawElements during inspection at 25% opacity produced 5,316 changed red-channel pixels on the next solid frame when reusing the same surface. The opaque control recovered here. A fresh surface matched every original byte after both faults, including subsequent Cel opacity at 100%, 25% and zero. This is a synthetic stress test.
