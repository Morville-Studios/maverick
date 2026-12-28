# Room character looks and model tiers

Use this path when two actors share a model but need individual materials, or
when a close shot needs a more detailed model. Existing single-model Rooms can
keep using `prepareRoom`. For dynamic Rooms use one `createRoomCharacters3D`
presenter per view family. It loads the cast itself, including single-model
actors. Calling both loaders would also download the fallback models.

## Author the Room

Keep the original asset ID, byte length and SHA-256 for fallback loading.
Assign a validated cast build and character manifest to that asset. A member
lists one or more available tiers ordered by distance from zero metres.
Every tier must provide compatible clips. All referenced files come from the
game's own asset store. The engine never requires an authoring project.

```ts
import {
  CastLibrary3D, createRoomCharacters3D, createRoomSimulation, validateRoom
} from '@morvillestudios/maverick/production'
import { raycast3D } from '@morvillestudios/maverick/runtime-physics'

// The two Room actors reference the same room.assets[0].id.
room.assets[0].tiers = { manifest, build, member: 'lead', hysteresis: 0.5 }
room.actors[0].character = {
  priority: 'interactive',
  bounds: { radius: 0.35, height: 1.8 },
  portrait: { version: 1, materials: {
    Face: { role: 'skin', scattering: 0.8, detail: 'face-detail' }
  } }
}
room.actors[1].character = {
  portrait: { version: 1, materials: {
    Face: { role: 'skin', scattering: 0.35 }
  } }
}
validateRoom(room)
const sim = createRoomSimulation(room)
const library = new CastLibrary3D(view)
const cast = createRoomCharacters3D(room, library, readByHash, {
  'face-detail': detailTexture
})
```

Use exact GLB material names. The texture registry holds preloaded linear
textures owned by the host. `readByHash(sha256, signal)` returns a promise for
the matching GLB bytes. The cast library verifies content and shares leases by
hash. Bounds are metres from the actor's foot position. They drive the upright
controller and query box across all tiers. Painted landscapes use a common
0.25 m radius and 1.8 m height. Keep those defaults there.

## Present and pick

```ts
const frame = sim.frame()
const shown = await cast.present(frame, [{ camera: frame.camera, width, height }],
  sim.tick / 60, { profile: 'quality', maxHigh: 1, focus: room.actors[0].id })
view.render(shown.frame)
const selected = raycast3D(shown.targets, rayStart, rayEnd)?.id
```

Pass physical display dimensions and all active cameras. Optional
`tiers.pixels` uses the same descending display thresholds as CharacterStream3D.
Focus gets first choice of the limited material quality and shadow slots.
Interactive priority breaks ties. Projected size and distance determine
the model tier. Inspect `shown.decisions` and `shown.tiers` separately.
The simulation keeps the only motion clock. Supply a new simulation frame
each time. Keep at most one presentation pending. On a failed load, keep the
last successful frame and retry. The presenter releases staged leases and keeps
the previous models. An optional fifth argument accepts an abort signal.

Call `cast.dispose()` before replacing a view, then dispose the library when
its last presenter has exited. Recreate both with the recovered viewport
and its textures, then present the current simulation frame again.

## Shared transition trace

The [trace](../packages/render3d/test/room-character-trace.mjs) drives
INTEGRATION12-03 and provides the camera inputs for FIX12-06. Start at 24 m,
cut to 12, 6 and 2 m, transfer focus from actor a to b, then return through
6, 12 and 24 m. Use thresholds 0, 4, 9 and 18 m, a 1920 × 1080 perspective
view with a 1.2 radian vertical field of view, camera at (0, 0.9, 2 + distance)
looking at (0, 0.9, 2), quality profile and one high-quality slot. For one
actor keep focus on a. Release the presenter after each cycle.

The [engine fixture](../packages/render3d/test/room-characters.test.mjs)
checks staged failures, tier selection, identity, bounds, picking, motion,
portrait isolation, reconstruction with a fresh view adapter and lease release.
It uses a controlled asset loader. The [WebGL2 transition check](benchmarks/room-transitions12.md)
uses real GLBs and verifies graphics recovery and tracked memory separately.
