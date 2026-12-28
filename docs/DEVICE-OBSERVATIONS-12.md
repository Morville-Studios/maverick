# Reading the Device Score report in 1.2

Open [Device Score](https://maverick.morvillestudios.com/device-score/) or use Graphics → Device Score in Town Square. Choose the same backend, drawing dimensions and target cadence that you plan to use. Start the immersive test separately on the headset. Stay on the page and cancel if necessary. No grade prevents play.

A browser's logical processor count is an approximate hint. Worker and WebAssembly SIMD availability indicate supported APIs, not parallel work performed. WebGPU adapter availability is also a hint. A device request can still be denied. Texture compression lists the families exposed across the probed backends. It does not imply that a specific game ships those formats. No adapter name or hardware identifier is collected.

Read the CPU, graphics and working-memory grades independently. The report shows the frame interval at each resource's highest passing grade, or at F when that resource has no passing grade. At 60 Hz a frame budget is about 16.67 ms. A p95 of 20 ms means 95% of observed intervals were at most 20 ms. The test exercises additional blocks up to 32 MiB. The passing working set does not measure total available system or graphics memory.

The standalone page can validate a local GLB up to 32 MiB. It reports validation time separately from grading and excludes reading the file. Town Square reports model startup including transfer. Neither observation establishes GPU rendering cost. Avoid comparing unlike asset operations.

## Show the same report in a game

```ts
import {describeDevice, inspectDevice3D, testDevice3D}
  from '@morvillestudios/maverick/production'

export async function run(signal: AbortSignal, progress: (label: string) => void) {
  const score = await testDevice3D({
    backend:'webgpu', width:1280, height:720, hz:60, signal, progress
  })
  const hints = await inspectDevice3D()
  signal.throwIfAborted()
  return describeDevice(score, undefined, hints)
}
```

Use the existing [GameShell runner](DEVICE-SCORE.md) to pause play and resume after cleanup. Pass validated game requirements in the second argument when available. A host can supply `hints.asset = {operation:'GLB validation', ms:elapsedMs}` for a separately timed operation. Call the immersive test directly within a click gesture, then inspect hints when it settles. Report hints only on user request. They do not belong in the v1 score or game metadata.

## Distinguish GPU and frame times

A WebGPU device test requests timestamp queries. Denial retries on the same backend without that optional feature. A device lost during the run invalidates the test. The screen test uses Three.js render-pass timestamps, subtracts each pair in nanoseconds before converting the total per measured frame to milliseconds and excludes warm-up. A failed mapping, unsupported query pool or fewer than 30 valid graphics observations leaves that GPU series absent. Frame delivery can still be reported separately. CPU timings never stand in for GPU observations.

The [controlled clock tests](../packages/render3d/test/device-observations.test.mjs) use two passes totalling 1.125 ms, denied support, readback failure and device loss. The [browser check](../packages/render3d/test/render-device12.mjs) records series lengths without assigning acceptance to a hardware grade. Run `node packages/render3d/test/browser.mjs --render-suite=device12` outside unrelated measurement windows. The [architectural decision](adr/0078-device-observations.md) explains the compatibility and privacy boundaries.
