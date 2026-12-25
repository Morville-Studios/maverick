# Browser runtime and content checks for 0.18

## Gameplay and 2D rendering

Import these features from `@morvillestudios/maverick`. Step once per fixed update. A zero mass body is fixed. Use seconds, logical pixels and radians.

```ts
import { RigidWorld2D, PolygonMesh2D, TileLayout2D } from '@morvillestudios/maverick'

const world = new RigidWorld2D({x:0, y:980})
const ball = world.add({x:100, y:40, shape:{kind:'circle', radius:10}, mass:2})
const rail = world.add({x:100, y:120, shape:{kind:'rectangle', width:130, height:5}, mass:0})
const disconnect = world.connect({kind:'spring', a:rail, b:ball, length:30, stiffness:50, damping:5})
world.step(1/60)
disconnect()
ball.impulse({x:0,y:-50}, {x:ball.x+4,y:ball.y})

const grid = new TileLayout2D('pointy-hex', 32, 36)
const {x,y} = grid.cell(125,78)
const next = grid.neighbors(x,y)
const mesh = new PolygonMesh2D([{x:0,y:0},{x:80,y:0},{x:0,y:80}])
const route = mesh.findPath({x:10,y:10},{x:20,y:50})
```

- G001–G003 use `RigidWorld2D` for dynamic motion and pin, groove or damped spring constraints. `shapeContact2D` operates on posed shapes. Use `spriteCollider2D` for the resolved parent position, local pivot, flip, scale and rotation. Preserve the rectangle and circle descriptor path for existing sprite contacts. Use short fixed steps for fast-moving 2D objects.
- G004 uses supplied local keys, joint-local offsets and normalized weights in `sampleSpriteSkin2D(skin, seconds, mirror)`. Reverse playback by decreasing seconds. Pass image-pixel UVs to `drawSpriteSkin2D(viewport, image, skin, seconds, mirror)`. Keep rig editing in the asset tool.
- G005 adds `new Lighting2D({shadows:{blockers,normalAt}})`. Supply world-coordinate polygons and decoded normals, positive Y down and Z toward the viewer. `lightAt2D` exposes the same illumination test. This optional per-pixel pass trades CPU time for precise occlusion. Omit shadows to retain the existing fast path.
- G006–G008 cover flat and pointy hex, staggered and half-offset layouts. `TerrainTiles2D` takes 256 rules in clockwise mask order starting north. Use `set` to get dirty cells, `isWalkable` with the grid pathfinder and `blockers` with lighting. Pass a polygon and walkability holes to `PolygonMesh2D`. Supply clearance around obstacles for agents with width.

## Three-dimensional dynamics

Use `@morvillestudios/maverick/runtime-physics` for the small fixed-step solver. The additional surface, compound, fracture, wheel and force systems are exported by `@morvillestudios/maverick/production`.

```ts
import { PhysicsEffects3D, ForceField3D, SolidSurface3D, castBox3D } from '@morvillestudios/maverick/production'

const ground = new SolidSurface3D('ground', {
  kind:'heightfield', origin:[-1,0,-1], spacing:2, columns:2, heights:[0,0,0,0]
})
const world = new PhysicsEffects3D({
  hz:60, surfaces:[ground],
  field:new ForceField3D([{id:'lift', min:[-1,1,-1], max:[1,2,1],
    mode:'add', gravity:[0,5,0], priority:0}]),
  bodies:[{id:'ball', mass:1, geometry:{kind:'sphere', radius:.15}, position:[0,2,0]}]
})
world.step()
const hit = castBox3D(world.colliders(), [0,3,0], [0,0,0], {halfExtents:[.2,.1,.4], spin:[0,.2,0]})
```

- G009–G011 use world-space static convex hulls, indexed triangles and heightfields. Hole indices identify cells in row order. `SolidSurface3D.ray` and `castSphere` are finite queries. PhysicsEffects3D applies these surface contacts to spherical dynamic bodies. `CompoundBody3D` combines offset shapes using the full inertia tensor and returns transformed collider snapshots. Its `impulse` and `step` handle free motion. `castBox3D` accepts a starting quaternion and world spin across the query.
- G012–G014 use `drives` for linear and angular speed constraints, equal stops for locks and `takeBreaks()` for one-shot joint events. `sliderJoint3D` locks all other axes. Call `applyWheels3D` before the world tick and provide a road ray query that excludes the car. Use `ForceField3D` to add or replace gravity and damping in ascending priority.
- G015–G016 use `FractureTree3D.impact` to release authored children and `reset` to restore the root. Supply the current parent state when it moves. Use `floats` or `buoyancy3D` for upright spheres, cylinders and boxes. Supply the water height and flow at the body each tick.
- G017 adds optional `platformYaw` in radians to a named `GroundController3D` obstacle. Provide the current axis-aligned bounds each step. The top centre is the rotation pivot. Supply zero yaw to enable translation momentum without rotation. Inspect `platformVelocity` on release. Omitting yaw preserves legacy translation behavior.

## Browser input

```ts
import { InputManager, BrowserPointerLock, GamepadFeedback, SensorInput } from '@morvillestudios/maverick'

const input = new InputManager()
input.bindAction('left',['a'])
input.bindAction('right',['d'])
input.bindAction('sprint',['Shift'])
input.bindComposite('run',{all:['sprint'], axis:{negative:'left', positive:'right', stick:0}, holdTicks:2})
input.update()
const direction = input.actionValue('run')
```

For a mounted game use `game.Input` and let the existing fixed tick call `update()`. G081 composites reference base actions. Bind them after loading a profile. G082 uses `new GamepadFeedback(pad)` with `play(milliseconds, weak, strong)`, pause, resume and stop. G083 uses `new BrowserPointerLock(canvas)` and `read()` for accumulated CSS pixel deltas. G084 uses `new SensorInput(window)` and `sample`. Call `enter()` and `request()` from user gestures. Support denied or unavailable hardware, use drag fallback for pointer lock, and dispose each helper on teardown.

## Browser assets and updates

```ts
import {BrowserAssetBuilder, ContentCatalog} from '@morvillestudios/maverick'

const builder = new BrowserAssetBuilder()
const data = new Map<string,Uint8Array>()
const output = await builder.build([
  {id:'tile', path:'assets/tile.rgba', texture:{width:2,height:2}, data:new Uint8Array(16), labels:['level']}
], {id:'mobile',format:'rgb565',scale:.5}, (entry,bytes)=>{data.set(entry.url,bytes)})
const catalog = new ContentCatalog('1', async entry=>data.get(entry.url)!)
await catalog.installBase(output.pack)
const lease = catalog.acquire(...catalog.resolve('level'))
try { const tile = lease.bytes('tile') } finally { lease.release() }
```

Keep the builder and its output store across edits. G095 builds full RGBA or packed little-endian RGB565, optionally downsampled. Supply decoded image bytes. RGB565 discards alpha. Output URLs include dependency hashes. Deploy changed bytes before the new manifest. `BrowserAssetError.diagnostic` includes the bad source, resource ID and corrective action. Use `FixedReplay.snapshot()` and `FixedReplay.restore()` for headless input reproduction.

G094 and G096 use SHA-256 for content identity. The default loader uses fetch. Supply a trusted manifest and a secure browser context. `installBase` replaces the same base ID. `install` and `unload` handle optional pack IDs with matching compatibility versions. Revisions publish only after the entire dependency graph resolves. Concurrent changes reject a stale update. Existing leases retain their bytes until released.

## Reproduction and measured checks

- `node --test .tmp-test/test/runtime2d-018.test.js` passed eight tests including two synthetic weighted fixtures and 1,000 hole routes.
- `node --test packages/render3d/test/physics-018.test.mjs` passed nine tests. Combined with existing world, query, sweep, platform and fall tests, 42 passed.
- G018 and P33 use `node tools/qa/physics-endurance-018.mjs`. 500 dynamic spheres, 50 hinges and 20 moving platforms ran at 60 Hz for 36,000 ticks. The first run measured 14.81 ms p95. The optimized run measured 6.08 ms. Resting penetration, separation error and withheld seconds were zero. All 1,000 directed trials hit the thin wall. Main and worker state SHA-256 matched at `fc087db47e152f7f8d9cca37a21980c3b9950b4a3bdeffaa409b30fe7af5ef08`. The script records per-tick and per-trial results in `.artifacts/physics-endurance-018.json`.
- `node tools/qa/browser-controls018.mjs` passed in headless Edge 159 with simulated hardware. It exercised 100 composites, 50 haptic sequences, 20 pointer cycles and 100 sensor samples.
- `node --test .tmp-test/test/content-018.test.js` passed three tests including P34. The generated headless project had ten scenes and 1,000 source entries. Twenty edits each rewrote exactly one texture and its dependent scene per variant. Both variants combined measured 402.50 ms p95 in the local run. Every clean build matched incremental output, ten diagnostic cases were identified and the saved input reproduced the same missing scene.
- After compiling tests with `tsc -p tsconfig.test.json`, run `node tools/qa/installed-physics018.mjs <consumer/node_modules/@morvillestudios/maverick>` for the installed candidate. It stages only tests in the clean consumer, exercises public exports, bundles the installed root for browser input tests and measures the lean entry. These measurements concern Maverick's own fixtures.

## Draw and context recovery

Mounted Three.js games keep the same loop through transient drawing errors and WebGL context loss. Inspect `game.DrawIssue` or supply `onDrawIssue` in GameConfig. The game freezes updates while recovering and discards abandoned drawing commands. Context loss reports immediately and waits for browser restoration. A permanently unavailable device may require checking hardware acceleration and remounting the view. After 120 consecutive draw exceptions, correct the error and call `game.retryDraw()`. Set `recoverDraws:false` to propagate draw errors immediately. Headless draws retain their existing error behavior.

Keep simulation changes in update hooks. The engine can repaint without advancing time. For a PNG of the running or paused canvas, await `game.captureFrame(signal)`. Capture is unavailable during managed scene loading. A concurrent draw request can reject while another recovery is pending. Terminate the game to release its managed assets. Unmounting alone preserves managed state for a later remount.

G036 and P30 use `node tools/qa/browser-recovery018.mjs`. Headless Edge 159 restored 20 injected draw errors and 20 WebGL context losses during loading, ordinary play and capture in at most two frames after availability. Every recovered frame matched baseline RGBA. One loop remained active, 40 keys produced 40 input callbacks, saves and camera were preserved, and no leases remained after termination. A separate unrestored loss reported a recovery instruction within two seconds.
