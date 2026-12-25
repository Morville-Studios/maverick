# Maverick 0.19.0 development guide

This local build is incomplete. Use a clean project to test the interim archive. Keep production consumers on their existing stable package. See [current evidence](benchmarks/evidence-019.md), [all 22 requirements](engineering/tasks/MAV-151.md) and the [0.18 API guide](MAVERICK-018.md).

```sh
npm install /absolute/path/to/morvillestudios-maverick-0.19.0.tgz
```

## Plan routes on two floors

The same grid can sample multiple floors. Each ceiling is the inclusive maximum height for one band. A missing floor creates an unwalkable tile. For level L use L × rows × columns + row × columns + column. Existing single-floor callers can omit levelCeilings.

```ts
import { NavigationTiles3D, generateTerrain3D } from '@morvillestudios/maverick/production'

const layout = { columns: 4, rows: 3, cellSize: 1 }
const ground = generateTerrain3D({ ...layout, elevation: () => 0 })
const upper = generateTerrain3D({ ...layout, elevation: () => 3 })
const offset = ground.vertices.length
const scene = {
  vertices: [...ground.vertices, ...upper.vertices],
  triangles: [...ground.triangles, ...upper.triangles.map(([a,b,c]) =>
    [a + offset, b + offset, c + offset] as const)],
  radius: 0.15, height: 1.7, maxSlopeRadians: 0.5
}
const map = new NavigationTiles3D(scene, {
  x: 0, z: 0, columns: 4, rows: 3, size: 1, stepHeight: 0.2, levelCeilings: [1, 4]
}, [{id: 'stairs', kind: 'ladder', from: 3, to: 15, cost: 5, capacity: 1}])
map.edit(1, {walkable: false})
const path = map.path(0, 12)
if (!path.some(step => step.link === 'stairs')) throw Error('No route to upper level')
const release = map.reserve('stairs', 'player', 3, 15)
if (!release) throw Error('Wait for the ladder')
try {
  if (map.path(0, 12).length) throw Error('The only crossing is occupied')
} finally {
  release()
}
```

Reserve at the start of traversal and release when the character arrives or cancels. An authored link grants a route. The game chooses when to play its traversal clip. Use `CrowdPaths3D.step` to respond to tile edits and `NavigationMesh3D.findPath` for arbitrary walkable triangles.

## Inspect a headset session

Keep the existing WebGL2 view for immersive sessions. Read the eye viewports after a successful draw. Dimensions belong to the runtime and can differ from the physical panel. An inactive headset returns an empty list.

```ts
import type { createHeadset } from '@morvillestudios/maverick/xr'
import type { AssetInfo } from '@morvillestudios/maverick/render3d'

export function inspect(headset: ReturnType<typeof createHeadset>, asset: AssetInfo) {
  return {
    eyes: headset.eyes,
    scale: headset.quality?.scale,
    skinnedTriangles: asset.meshes?.filter(mesh => mesh.skinned).map(mesh => mesh.triangles)
  }
}
```

The mesh counts describe source geometry. Use the frame profiler for submitted draws and triangle counts across passes. The [physical protocol](benchmarks/evidence-019.md#f--independent-measurements) requires the original PICO 4.

## Load one model ID with a compressed alternative

```ts
import { resolveGLBVariant3D } from '@morvillestudios/maverick/production'
import type { Viewport3D } from '@morvillestudios/maverick/render3d'

export async function loadPlayer(view: Viewport3D, signal: AbortSignal) {
  const get = (url: string) => async () => {
    const response = await fetch(url, { signal })
    if (!response.ok) throw Error('Model HTTP ' + response.status)
    return response.arrayBuffer()
  }
  const model = await resolveGLBVariant3D('player', get('/player.glb'), {
    meshopt: get('/player.meshopt.glb'), maxBytes: 32 * 1024 * 1024, signal
  })
  await view.loadGLB(model.id, model.bytes, signal)
  return model.codec
}
```

Both files must contain the same authored model and identifiers. Without decoder support Maverick requests the ordinary file. Cancellation, malformed data, network failures and budget errors propagate. The byte limit applies to the decoded binary payload. Budget textures and scene residency separately. Unload the player through the same viewport when finished.
