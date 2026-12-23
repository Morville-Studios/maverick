# Room runtime and cast loading

See [Maverick IDE’s Room Studio](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/ROOM-STUDIO.md) to author rooms visually. The game loads the saved room and its referenced assets with the public engine. See [room preparation](../packages/render3d/README.md) and the [0.16.0 migration guide](MAVERICK-016.md).

## Bind an Avatarium build in a host

```js
import {CastLibrary3D, castEntry, swapVariant} from '@morvillestudios/maverick/production'

const library = new CastLibrary3D(view)
const read = async (file, signal) => {
  const response = await fetch(new URL(file, manifestURL), {signal})
  if (!response.ok) throw Error(file)
  return response.arrayBuffer()
}
const current = await library.acquire(castEntry(build, member, 'gameplay'), read)
const actor = {id: 'lead', asset: current.asset.id, motion: {clip: 'walk', seconds: 0.5}}
const next = await library.acquire(castEntry(outfitBuild, member, 'gameplay'), read)
try {
  const changed = swapVariant(actor, current, next)
  view.render({...frame, actors: [changed]})
  current.release()
} catch (error) {
  next.release()
  throw error
}
// Keep next alive until the actor leaves the view. Dispose the library at shutdown.
```

Pin the exported project and revision in the host. Resolve files against their own manifest URL if variants live in different directories. Swaps check compatible rig and motion metadata plus referenced joints, materials and morphs. They do not infer garment fit or simulate missing layers. Use one lease per borrower. Pass an AbortSignal to acquire to abandon a pending load.

For dialogue, compile `performanceTrack` with loaded asset information, absolute frame keys, clip transitions and frame rate. Sample once per actor per frame. Pass the resulting frame to the cinematic camera bank for all views. Named morph weights and local XYZ joint offsets return to the base pose on an empty key. Advance events once from the host clock. Use silent seek for scrubbing and a fresh playback instance to restart.

## Stack walkways in 0.12.0

A room's `landscape` array accepts `{x:4,z:3,y:2.1,deck:1}` and `{x:4,z:3,y:4.5,deck:2}` together. Decks 0–7 run from low to high. Omitted deck numbers still mean ground, or deck 1 with the original `bridge: true` flag. Use 0.12.0 or later for rooms with stacked decks. A shared edge permits crossing between levels when neighbouring centres differ by no more than 0.6 metres and the swept actor fits. Allow 1.8 metres for the actor beneath the 0.1 metre slab. Sloping ceilings use their lower edge for clearance. The automatic grid checks static solids and headroom. Crossing actors may share a tile by default.

### Actor collisions on stacked walkways

In 0.14.0, enable actor collisions when creating a painted room simulation.

```js
import { createRoomSimulation } from '@morvillestudios/maverick/production'

const game = createRoomSimulation(room, undefined, { actorCollisions: true })
game.step({ x: 1 }) // one tick at 60 Hz
```

Give each actor a separate starting space. Moving actors snap to tile centres. Static actors keep their authored coordinates. A 0.5 metre wide, 1.8 metre tall upright box reserves the full walk between centres. Faces can touch. Actors on separate decks can pass at the same X and Z when vertical clearance permits. The room rejects overlapping starts and unpainted rooms with this option enabled.

Actors take turns in room order. Players wait for a clear step. Patrols search around obstacles in slices of up to 128 nodes per tick, checking each step again before moving. Failed searches retry after 11 idle ticks. For opposing patrols, provide a side bay along the straight corridor. A patrol checks up to 128 cells behind it for a reachable bay, using only reversible steps. If someone takes the bay, the patrol checks for another route and retries the pending step once clear. A patrol stepping aside waits 40 ticks to let traffic pass. An occupied destination or a corridor with no passing space can block progress indefinitely. This local strategy cannot guarantee a solution for every crowd layout. Removing the option restores the original movement rules.
