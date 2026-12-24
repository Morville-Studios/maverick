# Streamed worlds, terrain and atmosphere

World effects and streaming use @morvillestudios/maverick/production. [Navigation](NAVIGATION-017.md) describes terrain generation and character ground queries.

## Stream a world

Create a WorldStream3D with immutable chunks. Each chunk has a unique id, min and max XYZ bounds in metres, and a bytes estimate. The load function receives a chunk and AbortSignal. Return a lease with value and a nonthrowing release method, for example a wrapper around the existing CastLibrary3D lease. The application owns URLs and authored zone definitions.

```ts
import { WorldStream3D } from '@morvillestudios/maverick/production'

const chunks = [
  {id: 'hall', min: [0,0,0], max: [8,4,8], bytes: 512},
  {id: 'yard', min: [9,0,0], max: [17,4,8], bytes: 512}
] as const
const stream = new WorldStream3D({
  chunks, budgetBytes: 1024, concurrency: 2,
  async load(chunk, signal) {
    const response = await fetch('/areas/' + chunk.id + '.json', {signal})
    if (!response.ok) throw Error('Area unavailable')
    return {value: await response.text(), release() {}}
  }
})
const active = await stream.update(chunks[0], chunks[1])
// Validate and use active.get('hall') before switching regions.
await stream.update(chunks[1])
stream.dispose()
```

Update on region changes. The second bounds argument reserves optional predicted chunks in manifest order if budget allows. All admitted chunks must finish before swapping. Calls supersede older pending requests. A failed or canceled request retains the previous playable region. Retry with update. If optional data is unavailable, omit predicted bounds. The budget caps committed estimates. During replacement, account for the previous set and in-flight decodes separately. Track resident, visible, bytes, loading and queued through stats. Do not keep borrowed values after eviction.

## Terrain and decals

```ts
import { generateTerrain3D, TerrainSurface3D, SurfaceMarks3D, Weather3D } from '@morvillestudios/maverick/production'

import type { Frame3D, SamplingViewport3D } from '@morvillestudios/maverick/render3d'

export function mountTerrain(view: SamplingViewport3D) {
  const terrain = new TerrainSurface3D({
    ...generateTerrain3D({columns: 16, rows: 16, cellSize: 1}),
    radius: 0.25, height: 1.8, maxSlopeRadians: Math.PI / 4
  }).attach(view)
  const marks = new SurfaceMarks3D({capacity: 64}).attach(view)
  marks.stampGround(terrain.navigation, {
    position: [2,3,1], size: [0.12,0.28], start: 0, lifetime: 5
  })
  const weather = new Weather3D({
    initialHour: 8, hoursPerSecond: 0.1, wind: [1,0,0],
    fogDensity: 0.01, precipitation: {preset: 'rain', count: 400}
  }).attach(view)
  return {
    render(frame: Frame3D, seconds: number) {
      marks.update(seconds)
      const {lighting} = weather.update(seconds, [8,8,8])
      view.render({...frame, ...lighting})
    },
    dispose() {
      weather.dispose()
      marks.dispose()
      terrain.dispose()
    }
  }
}
```

Pass a decoded image to SurfaceMarks3D for footprints or an impact texture. Without artwork each mark is an ellipse. For walls use stamp with position and normal. Dimensions are metres and angle is radians. Tangent marks do not conform to curved receivers or wrap at edges. One instanced batch retains the latest capacity insertions. Absolute-time playback replays only retained marks. Keep borrowed artwork available until disposal.

Use one weather rig per viewport. Call configure with replacement settings for a weather change. Reuse wind for other simulations and use sampleSun3D independently for custom lighting. Weather controls the existing particle emitter and optional scene fog. The returned lighting is opt-in. Avoid applying a cinematic hour on top of an already scaled sun. Detach restores the previous fog. Dispose attached effects on zone exit, or let viewport disposal release them.

The isolated 128 × 128 Edge WebGL2 software-rendering check sampled center RGB 110/136/88 on terrain, 240/14/9 after a red stamp and 30/39/22 at night after expiry. Terrain alone took one draw, adding a mark took two and adding rain took three. These counts describe one fixture.

## Stream patches of a single mesh

Use `MeshClusters3D` for static surfaces that need different detail levels in one frame. Attach it to the game's existing viewport. The application supplies an immutable cluster manifest and an asynchronous decoder. Keep shared edges identical in world space across neighbouring patches. Each tier supplies positions relative to its cluster centre, optional normals and UVs, and an indexed triangle list. Specify every unpaired edge in `boundary` in the same local coordinates. A closed patch has an empty boundary. The loader checks actual edges against the manifest before swapping. Supply matching normals on both sides for smooth lighting.

```ts
import { MeshClusters3D, type MeshClusterOptions3D, type ClusterDetail3D } from '@morvillestudios/maverick/production'
import type { SamplingViewport3D } from '@morvillestudios/maverick/render3d'

export async function mountPatches(view: SamplingViewport3D,
    options: MeshClusterOptions3D, views: ClusterDetail3D['views']) {
  const surface = new MeshClusters3D(options).attach(view)
  try {
    const {selection, unavailable} = await surface.update({views, maxErrorPixels: 1.5})
    return {surface, selection, unavailable}
  } catch (error) {
    surface.dispose()
    throw error
  }
}
```

Supply each view's camera and display width and height. Keep the same surface while changing views. Call `update` on camera changes, coalescing motion during a pending load. Each request cancels its predecessor. Pass a second argument of type AbortSignal for cancellation. Dispose the surface when finished.

Order each cluster's levels from coarse to full. Give each level a globally unique ID and a decreasing maximum geometric deviation in metres, ending at zero. The engine projects that bound to display pixels for the most demanding visible view. It reserves all visible base levels and spends the rest on the largest projected errors first. Inspect `selection[].errorPixels` when the budget prevents meeting the target. Missing refinement loads appear in `unavailable` and trigger coarser requests unless `fallback` is false. A missing base, damaged geometry or insufficient base budget rejects the update and retains the previous surface.

Budget the backing buffers in bytes, including three Float32 values per vertex if normals are generated. Use independent buffers per patch to avoid charging shared storage repeatedly. `stats.bytes` reports committed estimates. `stats.peakReservedBytes` includes staged and pending leases. Replacement can reserve up to twice the committed budget. Decoder scratch space, scene objects, driver allocations and host caches need separate headroom. Use `WorldStream3D.select(ids, signal, prepare)` for custom residency. A synchronous validation failure in `prepare` leaves the old set active.

## Cross terrain cells without losing precision

Use safe integer cell coordinates in X and Z, plus small local offsets in metres. Cell coordinates count from the minimum corner. Positive edges belong to the next cell. Y remains an elevation. Avoid constructing an absolute position by multiplying a distant grid index by the cell size.

```ts
import { WorldCells3D, generateTerrain3D, TerrainSurface3D,
  worldPoint3D, localPoint3D } from '@morvillestudios/maverick/production'
import type { SamplingViewport3D } from '@morvillestudios/maverick/render3d'

export async function crossCell(view: SamplingViewport3D) {
  const far = 2 ** 45
  const world = new WorldCells3D<{quest: number}>({
    worldId: 'valley-v1', cellSize: 4, budgetBytes: 8192,
    traversal: {radius: 0.2, height: 1.8, maxSlopeRadians: 0.6},
    cells: [
      {id: 'west', cell: [far,0], bytes: 4096, links: ['east']},
      {id: 'east', cell: [far+1,0], bytes: 4096, links: ['west']}
    ],
    async load(cell, signal) {
      signal.throwIfAborted()
      const value = generateTerrain3D({columns: 4, rows: 4, cellSize: 1, elevation: () => 0})
      return {value, release() {}}
    }
  })
  const first = await world.update('west')
  const start = worldPoint3D(first.origin, [3,0,2], 4)
  const goal = worldPoint3D(first.origin, [4.0005,0,2], 4)
  const path = world.findPath(start, goal)
  world.setEntity({id: 'guide', point: goal, state: {quest: 2}})
  const next = await world.update('east')
  const terrain = new TerrainSurface3D(next).attach(view)
  const position = localPoint3D(next.origin, goal, 4)
  return {world, terrain, path, position}
}
```

`update(id, radius = 1, signal)` selects the square neighbourhood in cells. Supply matching terrain edge segments with identical heights. Resident cells share a navigation mesh and obstacles. Holes and mismatched heights stay disconnected. Use `routeCells` to plan distant travel over directed manifest links, then `findPath` to validate walkable segments as they load. A link can represent a portal. It never opens a path through a wall. Preserve waypoints as cell coordinates through rebasing.

At a simulation tick boundary, call `physics.translate(region.shift)` on an existing `PhysicsWorld3D` when the shift is present. Apply the same offset once to any independent local cameras or transforms. Build the next terrain surface from the region and dispose the previous one. The surface reuses the navigation mesh. On distant cuts or initial load, create bodies from `world.entities()` and the game's collider definitions. Save a moving actor's anchored point with `worldPoint3D` and store its velocity, angular velocity, rotation and NPC state with `setEntity` before eviction. Refresh state at save time. `snapshot()` captures entity records independently of geometry residency. Save the current centre ID alongside it. Use serializable game data, validate it on load, call `restore`, then request the saved centre. Dispose the world separately from the terrain.

## Regression evidence

The Edge WebGL2 software fixture compared 18 frames of a 64-patch surface with every full patch resident in a reference pass. It crossed seams, reversed, cut cameras and lost a refinement. The 504-byte live budget held against 9,216 bytes of full geometry. Across 41 loads the measured vertex and index payload peaked at 864 bytes during replacement. Mean absolute RGB error was 0.139 and maximum error was 2 on a 0–255 scale. Four terrain frames matched exactly after adjacent crossings, a distant jump and return at cell magnitude 2⁴⁵. These are small controlled comparisons. Physical device memory and performance remain separate measurements.

Run the renderer tests for `mesh-clusters`, `world-cells` and `world-stream` plus the packed browser consumer. The world test crosses 64 cells with a three-cell budget and verifies sub-millimetre offsets, cancelled loads, blocked paths, JSON save continuity and resumed body motion.
