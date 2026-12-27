# Camera bank recovery and animated shadows in Maverick 1.1

## R06 · Resume a WebGL2 preview or capture

Keep the shot time, previous frame, panel descriptions, attachment records and
shutter seed in the host. Use the graphics session to replay assets when the
browser loses the context. Load GLBs through the session so it retains a copy.

```js
import { createGraphicsSession3D, FrameProfiler3D } from '@morvillestudios/maverick/production'
import { createCameraBank } from '@morvillestudios/maverick/cinematic'

const session = await createGraphicsSession3D(host, {
  requires: ['cinematic'], batchActorSkins: true
})
session.resize(width, height, pixelRatio)
await session.loadGLB('rig', glbBytes)
let bank = createCameraBank(session.view)
let profiler = new FrameProfiler3D(session.view)
const options = { attachments, batchShadows: true }

async function retry(previousFrame, frame, panels) {
  profiler.dispose()
  await session.recover()
  bank = createCameraBank(session.view)
  profiler = new FrameProfiler3D(session.view)
  // Recreate any host-managed screen resources here.
  const previous = bank.reference(previousFrame, panels, options)
  try {
    return bank.capture(frame, panels, 'motion', { ...options, previous })
  } finally {
    bank.resetHistory(previous)
  }
}
```

Stop the preview loop before retrying. The session replaces the canvas and
disposes the old viewport and its bank after successful recovery. Reconnect
canvas listeners, hooks and resources loaded directly on the old view. Release
host-owned leases and discard stale history. Reuse the same panels, attachment
IDs and frame inputs. For a cut, omit the previous frame and reset history.
At shutdown dispose the profiler, bank and session.

An interrupted `bank.capture` or `bank.expose` throws or rejects. A context
loss during an asynchronous shutter sample invalidates the whole exposure.
Retry from sample one with the original seed, dimensions and settings. Keep
Cinemo's retry button for user control and propagate recovery failures.

## R07 · Repeated skinned actors with authored shadows

Enable `batchActorSkins` on the view and pass `batchShadows: true` in bank
options for realistic beauty panels. Actors can play the same GLB at different
times. Keep separate actor IDs, poses and materials. Maverick batches eligible
visible parts and uses the original animated meshes to draw the shadow map.
This saves visible draws. Shadow-map work remains per caster.

```js
profiler.measure(1, () => bank.render(frame, panels, options))
const { draws, actorBatches } = profiler.latest()
console.log(draws, actorBatches.submissions, actorBatches.instances, actorBatches.fallbacks)
```

Use 2–1,024 compatible skinned instances per asset at distinct positions.
Mixed geometry, custom shaders, local poses, attached actors, skeleton display
and custom bounds can exclude actors. Incompatible materials, rigs or shadow
receivers and coincident positions retain separate draws. For this shadow
optimization avoid panel surface overrides, cascades, detail settings and
stylized looks. ID and other data passes preserve their capture path. Jittered
panels including shutter samples keep the original ordering (`jitter`) to avoid
single-pixel depth differences. Omit `batchShadows` to restore the default
fallback (`shadows`) when updating the map. Disable `batchActorSkins` for an
isolated reference. Compare the same assets before retiring a workaround.

## Verification

Run `node packages/render3d/test/browser.mjs --render-suite=session11` after
building. The [engine fixture](../packages/render3d/test/render-session11.mjs)
uses two Rowan walkers 0.37 seconds apart, a hand prop, two camera panels,
480 × 240 output and a three-sample shutter. The local WebGL2 run measured:

| Shadows | Isolated draws | Opt-in draws | Batch submissions / instances across panels |
| --- | ---: | ---: | ---: |
| Off | 100 | 52 | 2 / 4 |
| On | 200 | 152 | 2 / 4 |

Beauty, alpha, depth, normal, ID, shadow, motion and accumulated shutter output
matched byte-for-byte, including ID metadata. Two forced losses during exposure
rejected the interrupted frame. Both replacement banks matched the fresh
reference and retained the same 37 geometries, 18 textures and 18,621,812 GLB
bytes. Session disposal cleared retained bytes. These counts cover the engine
fixture. Cinemo owns production scenes, host leases and film regression.
Timing qualification remains deferred.
