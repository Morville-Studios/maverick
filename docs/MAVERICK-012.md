# Using Maverick 0.12.0

Install one [engine archive](USAGE.md#install-one-version). The package name is `@morvillestudios/maverick`. Existing 0.11 projects can keep their imports and Three.js canvas. Keep the current lockfile and project data together before upgrading. To roll back, restore both. Older room editors cannot represent stacked decks.

## Try the changes

- In [Room Studio](ROOM-STUDIO.md) paint the ground, select Deck 1 and raise a crossing. Connect the heights with stairs. Place a patrol on each surface and try Play. Old bridges use Deck 1.
- In [Code Studio](engineering/IDE-DELIVERY.md#debug-a-line-in-play-0120) save a script and choose a statement inside a function. Use **Break at cursor**, reload the Scene Editor and Play. Inspect the values captured before the line ran. The editor pauses at the end of the frame. The optional browser debugger stops at the line itself. Clear the breakpoint and reload to remove it. Development tools are distributed with generated projects.
- In Market, use Tab to select **Walk to store**. Game authors can supply `liveLabels` to `mountManagedUI` for changing status labels. The names must match label IDs in the layout. Check both narrow and wide layouts.
- In After School, select the reaction shot and scrub past frame 90. The listener nods on the same timeline as the speaker. Try split view, then **Test render** and stop and resume. See [recording](CINEMATIC-SEQUENCES.md).
- For character creators, export fitted GLBs and tracks. Use the engine to [play expressions, change models and align contact](CHARACTER-EFFECTS.md). [Compare asset variants](ASSET-COMPARISON.md) before changing delivery formats.

## Measure an existing viewport

```js
import { FrameProfiler3D } from '@morvillestudios/maverick/production'

const meter = new FrameProfiler3D(viewport, 120)
function present(requestedRevision) {
  const pose = meter.time('animation', () => evaluate(requestedRevision))
  meter.measure(pose.revision, () => viewport.render(pose.frame), requestedRevision)
  return meter.report()
}
```

Supply your own synchronous `evaluate` function. Keep the revision on the sampled pose. A different requested revision flags a stale pose even when rendering is fast. Use `time('fit', ...)` and `time('physics', ...)` to measure those steps. The submission percentiles cover the draw callback only. A camera bank can draw several views in that callback.

Read `meter.capabilities` for WebGL2 limits. When supported, GPU results arrive on later calls to `report()`. Missing, disjoint or pending timings are null. New program counts indicate shader activity. WebGL2 does not expose a separate shader stall duration. `memory()` counts shared geometry buffers in the scene and estimates base RGBA8 texture bytes. It excludes driver allocations, mipmaps and render targets.

Use `meter.overdraw(frame)` for a diagnostic world draw. Brighter overlapping surfaces indicate repeated shading. Use ordinary meshes without custom vertex deformation for this approximation. For crowds pass `debugTiers: true` in the view supplied to `CrowdDirector3D.prepare` and draw its overlay. Green means full detail, amber means reduced detail and blue means a billboard. Call `meter.dispose()` when finished. Disposing the viewport also releases the profiler.

## Replay simulated movement

```js
import { rigPlayback3D } from '@morvillestudios/maverick/production'

const take = rigPlayback3D(validatedRig, tick => ({
  pose: poseAt(tick / 60),
  wind: [0.1, 0, 0]
}), { hz: 60, interval: 30, capacity: 60 })
const later = take.seek(120)
const earlier = take.seek(42)
take.dispose()
```

Supply a validated rig and a deterministic pose function. Seek uses simulation ticks starting at zero. Return the same forces, obstacles and pose for a given tick. A new take is needed after changing inputs. Seeking restores position and velocity from the nearest available checkpoint and simulates the remaining ticks. Each take owns its own solver. Use an abort signal as the second seek argument to reject cancelled work.

See [required 0.12.0 verification](RELEASE-012-QA.md), [local checks](engineering/tasks/MAV-137.md) and [external testing](EXTERNAL-TESTING.md) for the evidence available for this version.
