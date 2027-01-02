# Maverick 1.0.0 package guide

[Choose a feature by gameplay goal](AI-GUIDE.md#choose-a-feature-for-your-game) · [Practice with guided lessons](TRAINING.md)

Upgrade directly from 0.18.1 with `npm install --save-exact @morvillestudios/maverick@1.0.0` after publication. A 0.x caret range will not select 1.x. Keep your existing imports and lockfile history for rollback. SPEC-019 and the 019 identifiers refer to this release. Earlier measurements labeled 0.19.0 describe development builds.

Import hexagonal and staggered Tiled maps with timed tile animations. Compose nested masks and in-game video on the existing canvas. Bake static lighting and skip occluded objects using visibility cells or WebGL2 depth queries. See [usage and limits](COMPETITOR-REVIEW-019.md).

Use the [standalone archive](USAGE.md#before-publication) before release. After publication verify the exact registry version and install `@morvillestudios/maverick@1.0.0`. Existing synchronous calls keep WebGL2. See [evidence and limits](benchmarks/evidence-019.md), [32 ledger entries](engineering/tasks/MAV-151.md) and [0.18 APIs](MAVERICK-018.md).

```sh
npm install /absolute/path/to/morvillestudios-maverick-1.0.0.tgz
```

## Select graphics and preserve the game

```ts
import {createGraphicsSession3D} from '@morvillestudios/maverick/production'
import type {Frame3D} from '@morvillestudios/maverick/render3d'

export async function preview(host: HTMLElement, bytes: ArrayBuffer, frame: Frame3D) {
  const session = await createGraphicsSession3D(host, {storageKey: 'preview'})
  try {
    session.resize(1920, 1080)
    await session.loadGLB('hero', bytes)
    session.render(frame)
    console.log(session.info.requested, session.info.actual, session.info.reason)
    return await session.capture()
  } finally {
    session.dispose()
  }
}
```

Omitting the backend restores a saved choice or starts on Auto. For a compatible scene Auto tries WebGPU on a secure origin. Supply requiredFeatures for device capabilities. Declare requires up front for xr, cinematic, probes, shaderGraphs, liveSkins, screenEffects or batching. These select WebGL2 in Auto. Use explicit webgl2 for a camera bank or headset. A forced webgpu failure raises GraphicsUnavailable3D. Offer a retry with webgl2. Never drop an effect silently.

For a continuing game, keep state, input and saves on the host. Load retained models through the session and use immutable frame snapshots. Await session.switchBackend('webgl2') or session.recover() after loss. These replace the canvas and view on success. Rebind canvas-specific controls and rebuild view-bound resources. Listen on the parent when possible. Unload unused models with session.unloadGLB(id). Dispose at game exit. Capture immediately after drawing.

### Graphics menu

Use mountGameShell with profile set to 'balanced', independentResolution true and a game-specific storageKey. Apply onSettings changes to PreviewQuality3D and resize the view using renderScale. Performance spends less on shadows and optional effects. Quality keeps more detail. Balanced suits general play. Auto adapts to measured frame cost. Set the controller's scale override to the user selection so a profile change preserves resolution. Start at High (100%). Pick Medium (80%) or Low (65%) separately for slower devices. Existing games can retain linked settings. Only expose backend when the game can await a switch and explain failures. [Town XR](../examples/spatial/town/PICO-4.md) keeps Auto at native resolution.

Read the saved profile before starting the [model loading session](engineering/QUALITY-019.md). Performance allows one simultaneous task, Balanced two and Quality three. Manual preserves the game's existing limit. Resolution changes the number of rendered pixels independently. These settings leave the downloaded model detail intact.

### Simulation and streaming

Use createCompute3D from /production for typed storage and ordered WGSL passes. Declare bindings in group zero order, after dependencies, readback names and an equivalent CPU callback per pass for Auto fallback. Check backend and reason, await recover after device loss and dispose when done. Use the [component table](engineering/SIMULATION-019.md) for fixed updates. Prefer serial updates for small jobs. [SceneStream3D](engineering/STREAMING-019.md) coordinates authored mesh clusters, pages and cells. Await update, use current for the committed selection and cancel pending work on cuts. Keep a coarse resident fallback.

## Avatarium and Cinemo handoff

- Avatarium keeps character construction, garment fitting, cloth, motion design and baking. Use [pose evaluation and constraint diagnostics](engineering/ACTORS-019.md) for playback. In /production use nearestAnimatedContact3D and sweepAnimatedContact3D with time-dependent mesh or joint proxies. Supply a conservative speed bound for sweeps. Exclude the actor and its attachments as needed. Never write live constraints onto a baked channel. [PhysicsWorld3D](engineering/PHYSICS-019.md) accepts convex and compound bodies. Keep a single engine version across deterministic replays. Keep concave scenery static.
- Review the [Cinemo 0.18.1 comparison](benchmarks/cinemo-019.md). Use FrameProfiler3D.latest()?.actorBatches to see actual group submissions and fallback reasons. Pass a new frame object whenever a pose changes.
- Cinemo keeps direction, timing, edits and output. Use [scene lighting](engineering/LIGHTING-019.md) for diffuse bounce and probes. Use prepareFrameAsync on the actual camera bank with the intended panels and assets. Inspect textureUploadMs, uploadSubmitMs, uploadYields, linkWaitMs and presentationMs separately. These are host observations. Profile GPU work separately. Test batchActorSkins with independent motions and compare first use as well as sustained draws. Leave it off when cold cost outweighs reuse.
- Replace duplicate lens projection with bank.inspect. Use [pass decoding](engineering/CAPTURE-019.md) and [history and poses](engineering/ACTORS-019.md) for reproducible seeks. Route a SoundMixer through connectOutput(destination) to an AudioNode in mixer.outputContext. Keep the returned disconnect function and invoke it on teardown. Speaker playback remains live. Avoid another path back to the speakers.
- Both products should compare their own saved scene at fixed time, camera and resolution before retiring a workaround. Keep the previous version and path available for rollback. Report differences with minimal authorized assets and the actual backend. No sibling repositories or private imports are needed.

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
