# Maverick 0.17 runtime guide

Use the single `@morvillestudios/maverick` package in a clean app. For an unreleased build follow [candidate installation](USAGE.md#before-publication) using the 0.17.0 archive. The game owns input intent, rules, objectives and content. Use the engine for simulation and rendering. See [controls, audio and replay](CONTROLS-017.md), [components and diagnostics](COMPONENTS-017.md), [animation](MOTION-017.md), [navigation](NAVIGATION-017.md), [world effects](WORLD-017.md) and [reflections and camera timings](RENDER-017.md).

## Runtime additions

- Use [MeshClusters3D and WorldCells3D](WORLD-017.md) for projected detail, stream budgets, location rebasing, cell routes and state restoration.
- Add [shader graphs and indirect light](benchmarks/light-graph-017.md) to the existing viewport and camera bank. Keep the original material as the fallback.
- Use [GPU playback and frame traces](GPU-017.md) for distance-based crowds, particle previews and measured frame budgets.
- Send inputs and authoritative snapshots with [ReplicationServer and ReplicationClient](REPLICATION-017.md). Your application supplies the authenticated connection and game rules.

## Delivery

Build the web project with relative asset paths. Run `npx --no-install maverick-deliver mygame dist release-1 all` from your project. Windows and Linux x64 packaging requires Go on the build machine. The mobile web target works independently. See [delivery, offline caching and optional Steam previews](GAME-DELIVERY-017.md).

## World physics and camera

```ts
import { PhysicsWorld3D, raycast3D, castShape3D, overlapShape3D } from '@morvillestudios/maverick/runtime-physics'
import { GameCamera3D } from '@morvillestudios/maverick/production'

const world = new PhysicsWorld3D({
  floor: 0, hz: 60,
  bodies: [
    {id:'wall', position:[0,1,2], geometry:{kind:'box', halfExtents:[2,1,.05]},
      surface:{friction:.6, footstep:'stone', impact:'chip'}},
    {id:'ball', mass:1, continuous:true, position:[0,1,0], geometry:{kind:'sphere',radius:.1}}
  ]
})
world.impulse('ball',[0,0,8])
world.step() // once per fixed tick
const shapes = world.colliders()
const camera = new GameCamera3D()
const frameCamera = camera.step(world.secondsPerTick, {
  view:'third-person', focus:[0,1,0], distance:4, obstacles:shapes, filter:{exclude:['ball']}
})
const hit = raycast3D(shapes,[0,1,0],[0,1,4],{exclude:['ball']})
const probe = {kind:'sphere' as const,radius:.25}
const swept = castShape3D(shapes,[-1,1,0],[-1,1,4],probe)
const inside = overlapShape3D(shapes,[0,1,0],probe)
```

Assign frameCamera to Frame3D.camera. Retain the controller across ticks. Use first-person, third-person, shoulder, isometric or strategy. Supply yaw and pitch in radians, focus in metres, optional lock position and orthographic height. Omit lock to release. The camera retracts immediately and extends at returnSpeed metres per second. Reset after a cut. Exclude the followed body. The game owns which target to follow.

Queries use +Y up, metres and world-space xyzw rotations. Pass the same collider snapshot to multiple queries. Rays are finite. A zero-length ray misses. Shape casts also accept a capsule with a unit axis and end-to-end height. The moving shape retains its orientation. Initial overlap and touching count. Ties preserve input order. Static triggers require triggers:true. Use ids, roles, exclude, groupMask and group to filter. Rig frame shapes are valid inputs. Keep CharacterPhysics3D.segment for rig probes.

Zero or omitted mass is fixed. Gravity defaults to −9.81 m/s². No implicit floor. Read state(id) after the tick. Continuous mode supports [box, capsule and sphere sweeps](benchmarks/continuous-017.md) including angular motion. Set maxImpacts to bound work and check lastSweep.remaining after a step. Use setKinematicVelocity for moving platforms. Surface tags name app-owned effects. Use world.surface(id) to look them up. Optional links reference existing body IDs a and b. A hinge uses local pivots and unit axes with angular limits in radians. A spring uses centre distance, stiffness and damping. Rope length is a maximum. Use collision masks to exclude touching linked parts.

## Material programs and compressed assets

```ts
import { validateMaterial3D, type MaterialProgram3D } from '@morvillestudios/maverick/production'
const paint: MaterialProgram3D = {layers:[
  {op:'multiply',pattern:'checker',frequency:8,color:0x5577aa,amount:.6},
  {op:'add',pattern:'pulse',phase:0,color:0xff9900,amount:.2}
]}
validateMaterial3D(paint)
```

Set materialProgram on a box or sphere node. Up to 16 ordered mix, add and multiply operations affect the sampled surface before standard lighting. Inputs are sRGB hex, amount 0–1, pattern solid, checker, stripes or pulse, frequency and phase. Update parameters without changing operation order for uniform updates. Set enabled to false or remove the program to restore the standard surface. No arbitrary shader source is evaluated.

Use `decodeMeshoptGLB3D(bytes,{signal,maxBytes})` from /production on embedded EXT_meshopt_compression data. Pass its returned ArrayBuffer to view.loadGLB. Output is bounded to 128 MiB by default. Use a separately supplied regular GLB on unsupported devices. Preserve cancellation. Plain GLBs still go directly to the existing loader.

Use `loadKTX2Texture3D(view,bytes,{availableBytes,signal})` with Uint8Array data and set the returned handle as paint.texture. Native BC3, ETC2 RGBA or ASTC 4×4 KTX2 requires matching GPU support and either one level or a full mip chain. Remove references before disposing the handle. On unsupported format or budget, retry a smaller compatible variant or omit the texture. Basis transcoding and arbitrary external GLB resources are outside this path.

## Adoption and rollback

- **Game projects** can start from [Dawn Relay](../examples/mission/README.md) or add one subsystem at a time. The [feature comparison](ENGINE-COMPARISON-017.md) lists limits. Keep the old save and profile until a complete restore and replay succeeds.
- **Avatarium** can use the [actor contributor list](RENDER-017.md) in place of a separate reflective guest scene for supported preview cases. Keep the existing world-only probe by omitting contributors. Use [loaded clip layers](MOTION-017.md) for independently timed preview actions, retaining source rig, weights, fit, animation authoring, baked ownership and asset validation. For an unexpected native draw exception, recreate the viewport on a fresh canvas.
- **Cinemo** can use [camera preparation measurements](RENDER-017.md) instead of estimating compile and presentation work together, [joint masks](MOTION-017.md) instead of manually mixing loaded tracks, and [pose caching](REPEATED-ACTORS-017.md) to reduce repeated uploads. Keep the shot timeline, framing, editing, color decisions and output in Cinemo. Compare the same camera, time and pass before retiring a host workaround. Keep optional caching and sharing off if timings or images regress.

There is no required asset conversion. Recreate the viewport without the new options to disable sharing and caching. Restore the previous application revision and exact 0.16.0 package together to roll back code using new imports. See [engine verification](engineering/RUNTIME-017.md).
