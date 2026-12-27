# Preparing character materials in Maverick 1.1.0

Use `CharacterPreparation3D` from `@morvillestudios/maverick/production` when the first playable frame has a skinned actor, a detailed outfit or shadows that can stall interaction. Use the existing `prepareFrameAsync` for a simple scene. A cinematic bank has its own `bank.prepareFrameAsync` for lenses, effects and attachments.

## Prepare only the opening view

Pass a full frame containing the immediately visible actors with the actual skin, hair, eyes, outfit, lighting and shadow settings. Register their GLBs before submitting it. Leave unneeded assets outside the opening request. The host owns downloaded bytes, loaded GLBs and the viewport.

```js
import { LoadingSession } from '@morvillestudios/maverick'
import { CharacterPreparation3D } from '@morvillestudios/maverick/production'

const loading = new LoadingSession()
const queue = new CharacterPreparation3D(view)
const intro = loading.run('arrival', batch => {
  batch.task('arrival-programs', (signal, pulse) =>
    queue.first(openingFrame, { signal, pulse }))
})
await intro.ready
const report = loading.get('arrival-programs')
console.log(report.mode, report.timing, report.primeMs, report.presentationPrograms)
```

The player can interact once the opening request finishes. Use `intro.cancel()` during loading and `intro.retry().ready` after a recoverable task failure. The loading session retains completed tasks by ID. Release the scene before reusing a task ID for changed data. Pass a different ID if the earlier task must stay resident.

## Prepare optional variants after interaction

```js
const outfits = await queue.variants([
  { id: 'travel', frame: travelFrame },
  { id: 'rain', frame: rainFrame }
], {
  signal,
  progress: (id, complete, total) => console.log(id, complete, total)
})
```

Schedule this in a quiet handoff such as a wardrobe preview or scene transition. Each variant yields to the event loop before starting. The engine uses the same viewport and evaluates the supplied snapshot. During preparation it can change the sampled pose, picking data and material residency. Keep all required actors in the snapshot. Do not query a prepared pose as gameplay state. Draw the authoritative frame again before resuming simulation. Rendering during an outstanding compile supersedes it. Call `queue.cancel()` when the player leaves the menu or a scheduled snapshot becomes stale. Call `queue.dispose()` before disposing the viewport. The host releases its GLBs separately.

On WebGL2, Maverick compiles the actual scene, checks link completion and uploads source textures through the existing preparation path. A zero-area output scissor exercises draw-only variants, including shadow depth programs, before the visible draw. Optional variants use this step without presenting to the canvas. Keep lightweight differences such as tint, wrinkle amount and layer weights in the same material structure. Three.js can reuse programs while matching materials are resident. Replacing maps, light counts, geometry formats or shader structure may require a new program. Disposing the last material frees its program. This mechanism retains no driver binaries.

On WebGPU the first frame uses asynchronous device compilation and reports `webgpu-first`. A hidden optional WebGL2 pass is unavailable and reports `webgpu-deferred` without presenting a replacement frame. Do not count this as a successful optional warm-up. Route incompatible shaders, XR and cinematic views through the established WebGL2 path. Retry the first frame after context recovery. A replacement graphics session view requires a new queue.

## Measure the handoff

`timing` is the existing WebGL2 preparation trace in milliseconds. Setup, compile submission, link wait, texture upload and presentation are separate. `primeMs` is part of presentation time. `presentationPrograms` is the increase in live programs during visible submission. A zero count alone cannot rule out program replacement. The regression also instruments actual WebGL program creation. Use `FrameProfiler3D` separately for GPU timings.

After building the renderer and browser bundle run `node packages/render3d/test/browser.mjs --render-suite=preparation11`. The fixture uses Rowan's skin, eyes, hair and clothing, a 256 × 256 viewport and a shadowed directional light. It compares exact pixels with direct drawing and reports download, GLB loading, first visible frame, first interaction, outfit material change and worst frame. The first-use samples include synchronous pixel reads. Repeat preparation on a retained viewport has a warm engine cache. Driver caches can survive a fresh viewport. Use an idle device and alternate run order before drawing performance conclusions.

### Local fixture evidence

The 1.1.0 development build ran on headless Edge 159, WebGL2, using the hardware browser path. One diagnostic run measured a 95.5 ms local fetch shared by the two trials. Direct drawing ran first. The second trial had a fresh viewport on the same browser and driver. These observations cannot establish a speedup or qualify target hardware.

| Elapsed time in milliseconds | Direct | Prepared |
| --- | ---: | ---: |
| GLB load and decode | 247.6 | 204.7 |
| First visible frame after load | 3152.0 | 524.7 |
| First interaction redraw | 34.9 | 8.0 |
| First outfit material change | 6.1 | 5.3 |
| Worst frame including startup | 3152.0 | 524.7 |

The preparation trace measured 2.0 ms of setup, 28.6 ms of compile submission, 64.6 ms of link wait, 281.3 ms for 15 visited textures and 126.6 ms of presentation including priming. A repeat on the retained view took 5.0 ms. The prepared first interaction created zero programs compared with seven on the unprepared path. Parameter-only edits and actor identity replacement created zero new programs. The separate optional coat layer created one program invisibly, then zero on display.

Direct and prepared snapshots matched byte for byte. Cancellation, supersession, retry after a missing asset, forced context loss, restoration and disposal passed. Run `node --test packages/render3d/test/character-preparation11.test.mjs` after the renderer build to check deferred material release and the fallback contract. The latter uses an initializer fixture and does not qualify a physical WebGPU device.
