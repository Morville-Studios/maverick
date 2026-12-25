# 1.0 native contacts and animated queries

## 019-B1

Keep existing sphere, capsule and box descriptors. Build richer geometry once through `@morvillestudios/maverick/production`. The same [PhysicsWorld3D](../../packages/render3d/src/physics-world.ts) consumes these shapes. Units are metres, kilograms and seconds. Poses use the centre of mass and xyzw quaternions.

```ts
import { convexGeometry3D, compoundGeometry3D, PhysicsWorld3D } from '@morvillestudios/maverick/production'

const hull = convexGeometry3D([[0,0,0], [1,0,0], [0,1,0], [0,0,1]])
const geometry = compoundGeometry3D([
  { id:'base', geometry:hull, position:hull.center, rotation:[0,0,0,1], mass:3 },
  { id:'tip', geometry:{kind:'sphere', radius:0.05}, position:[0,1,0], rotation:[0,0,0,1], mass:1 }
])
const world = new PhysicsWorld3D({ floor:0, bodies:[
  { id:'prop', position:[0,2,0], geometry, mass:4, continuous:true }
] })
world.step()
```

Subtract each returned `center` from the corresponding authored mesh origin offset. Supply noncoplanar hull points. Three.js ConvexGeometry supplies the triangulated boundary. Compound parts take relative mass weights, rigid local poses and unique IDs. Flatten nested compounds and supply separate parts for concavities. Author static triangle or heightfield sweeps separately through SolidSurface3D with primitive movers. A fixed convex or compound world body can collide with all five dynamic shapes.

Prepared shapes are immutable runtime objects. Send source points or child descriptors to workers and construct the geometry there. Ordinary primitive descriptors remain serializable. Omit the new factories to revert. The lightweight runtime entry retains its existing primitive solver without importing Three.js.

[Polyhedral mass properties](https://www.geometrictools.com/Documentation/PolyhedralMassProperties.pdf) use signed tetrahedral volume and second moments. CompoundBody3D applies the parallel-axis theorem. [Separating axes](https://www.geometrictools.com/Documentation/MethodOfSeparatingAxes.pdf) include face normals, edge cross products and closest rounded-feature axes. The existing continuous solver checks child pairs using their parent’s angular velocity about the actual mass centre. Inspect `lastSweep.remaining` for time withheld on a search or impact limit. No arbitrary dynamic triangle soup support.

## 019-B5 · M07

```ts
import { nearestAnimatedContact3D, sweepAnimatedContact3D } from '@morvillestudios/maverick/production'

const target = {
  id:'door', actor:'gate', maxSpeed:4,
  sample:(t:number) => ({positions: new Float32Array([
    t*4-2,-1,-1, t*4-2,1,-1, t*4-2,0,1
  ])})
}
const hit = nearestAnimatedContact3D([target], [0,0,0], 0.25, 0.2)
const crossing = sweepAnimatedContact3D([target], [0,0,0], [0,0,0], 0, 1, 0.2)
```

Use a pure preview at arbitrary seconds. Return the result of `viewport.readGeometry(actorId, meshIndex)` directly. It carries world positions and copied triangle indices for indexed meshes. Reuse the returned object for subsequent samples of the same mesh. For new targets, supply that sample, or a bound joint’s geometry, position and rotation. Only set `closed:true` on consistently wound watertight meshes. The default two-sided sheet measures point-to-triangle distance minus the spherical probe radius. Closed meshes use signed solid angles and primitives use analytical interior distances. Negative clearance gives penetration depth. Filter by `exclude`, `excludeActors` or `excludeAttachments`. Ties use input order.

For sweeps, bound the speed of every moving surface point, including deformation, in metres per second. Advancement uses signed clearance divided by combined probe and target speed. Contacts within 1e-8 m count. Split camera cuts and teleports. A convergence limit throws to prevent a false miss. Prefer joint proxies for broad testing and sample selected meshes only where needed. Queries do not modify animation state or implement character, garment or film direction.

## Local evidence

- [Dynamic pairs](../../packages/render3d/test/dynamic-pairs.test.mjs) passed 25 ordered pairs × two insertion orders × collision masks enabled or disabled × discrete 3 m/s or continuous 360 m/s. Central equal masses exchanged velocities within 0.00001 m/s. Extra checks passed for inertia and friction, 480-tick mixed stacks, hinges, 600 m/s against a 1 mm barrier, cavity queries, rotated tetrahedron, rotating-child impact time and authored breakage.
- [Animated contacts](../../packages/render3d/test/animated-contact.test.mjs) passed indexed surface and edge distances, closed mesh interior, rotated joint proxies, reverse and shuffled time, identity filters and fast between-sample crossings. The 4 m/s plane first touches the stationary 0.2 m probe at 0.45 seconds.
- Isolated TypeScript compilation passed. 112 tests passed across dynamic-pairs, animated-contact, physics-018, physics-reference, physics-world, world-query, surface-sweep, physics, contact-precision and secondary-contact. Preserve the separate packed physics endurance and worker comparison checks.
