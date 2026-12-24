# 0.17 continuous rigid bodies and platforms

Use [PhysicsWorld3D](../MAVERICK-017.md) through the engine package. Distances are metres. Velocities use metres or radians per second. Rotations are xyzw quaternions. The vertical axis is Y.

```ts
import { PhysicsWorld3D } from '@morvillestudios/maverick/runtime-physics'

const world = new PhysicsWorld3D({
  hz: 120,
  bodies: [
    { id: 'lift', kinematic: true, position: [0, 0, 0],
      geometry: { kind: 'box', halfExtents: [2, 0.1, 2] } },
    { id: 'parcel', mass: 1, continuous: true, position: [0, 2, 0],
      geometry: { kind: 'box', halfExtents: [0.25, 0.25, 0.25] },
      angular: [0, 0, 3], velocity: [0, -300, 0] }
  ]
})
world.setKinematicVelocity('lift', [0, 0.5, 0])
const prediction = world.sweep('parcel')
world.step()
const { impacts, remaining } = world.lastSweep
world.setKinematicVelocity('lift', [0, 0, 0])
```

- A kinematic body has zero mass. It follows its prescribed velocity and can push a dynamic body. The optional third argument to `setKinematicVelocity` is angular velocity and defaults to zero. Use a fixed body for stationary scenery.
- `sweep(id, seconds)` predicts the first contact using both bodies’ current velocities. It defaults to one tick and returns `undefined` on a miss. A `WorldImpact3D` contains seconds, world point, normal toward the queried body and obstacle ID, undefined for the infinite floor. Touching counts at time zero. Collision masks apply. This query leaves the world unchanged. Gravity, constraints and subsequent bounces can change the stepped result.
- Enable `continuous` on a fast dynamic or kinematic body. Each event advances the world to the earliest impact, solves impulses with the same inertia and contact model as ordinary rigid bodies, then checks the rest of the tick again. Multiple events can involve one pair. `lastSweep.impacts` counts resolved sweep events. `step()` also counts ordinary contacts.
- The budget is 32 events by default. Set `maxImpacts` to an integer from 1 through 256. A nonzero `remaining` indicates seconds of motion withheld across the world after reaching an impact or search limit. The clock still advances one tick. Use shorter fixed steps or a larger impact budget for repeatable overloads. An independent prediction that exhausts 96 search iterations raises a range error. Shorten the prediction interval.
- `translate([dx, dy, dz])` adds a shared offset to every position and shifts the floor vertically. It preserves velocities, ticks, orientations and local pivots. Rebase the other scene systems at the same boundary.
- Spheres, capsules and oriented boxes share separating planes. The sweep bounds the change in vertex projection using relative speed, spin and a bound on angular acceleration of the projection. Normals on nearly parallel box faces can act across their shared footprint. Residual closure under 0.1 mm at a persistent contact is handled by the resting solver. A single sweep uses a 1 nm contact tolerance at ordinary scene scale. Use local coordinates near the origin.
- Continuous candidates are checked against the world per event. Enable this selectively. The comparison excludes triangle meshes, deformables and continuous joint limits. A hinge or rope still solves at the fixed tick. Keep garment processing and baking in Avatarium. For rollback, omit the new options and restore the previous package if exact historical trajectories matter. Stored scene descriptors need no migration.

## Reproduction

See [predeclared bounds](../engineering/tasks/MAV-149-physics.md), [original fixture](physics-017.md), [independent comparisons](../../packages/render3d/test/physics-reference.test.mjs) and [angular and replay tests](../../packages/render3d/test/continuous-world.test.mjs). Run `npm --prefix packages/render3d test`. Set `MAVERICK_PHYSICS_REPORT=1` for numeric rows. Windows x64, AMD Ryzen 7 5700G, Node 22.12.0, Rapier 0.12.0 WASM from the existing development lockfile. Both solvers requested 120 Hz and 12 iterations. Values below are rounded. The tests compare unrounded outputs to the target and each other unless stated.

| Quantity | Target | Maverick | Rapier | Absolute bound |
|---|---:|---:|---:|---:|
| Slide distance at friction 0.5 from 2 m/s | 0.407747 | 0.399426 | 0.410304 | 0.06 m |
| Final slide speed | 0 | < 1e-12 | 0.0000155 | 0.025 m/s |
| Platform payload after 1 s | 0.5 | 0.476569 | 0.473946 | 0.05 m |
| Payload speed before stop | 0.5 | 0.5 | 0.500004 | 0.04 m/s |
| Payload speed 1 s after stop | 0 | < 1e-12 | 0.000009 | 0.025 m/s |
| Largest height error, six cubes at 10 s | 0 | 0.002276 | 0.007738 | 0.03 m |
| Largest speed, same tower | 0 | < 1e-12 | 0.000086 | 0.025 m/s |
| Largest height error, alternating 3 cm offset | 0 | 0.000579 | 0.008755 | 0.03 m |
| Largest speed, offset tower | 0 | 0.005224 | 0.000060 | 0.025 m/s |
| Longest of three 1 m rope links over 600 ticks | 1 | 1.000133 | 1.000082 | 0.03 m |
| Largest door radius error over 600 ticks | 0 | 0.0000524 | 0.00000106 | 0.015 m |
| Box centre at first collision tick, 300 m/s | −0.26 | −0.26 | −0.259949 | 0.01 m |

The sliding and platform tests establish contact for 60 ticks before applying a 2 N·s impulse to a 1 kg cube or starting the platform. Starting motion before contact settled gave Rapier 0.704068 m slide and 0.404701 m carry. Maverick’s single-point face response initially left 0.03061 m/s of slide speed after settling. Distributing support over the face fixed this. The chain receives a sideways and downward impulse every 60 ticks. The door receives a 1 N·s push every 60 ticks. The separate angular stop test in [physics-world](../../packages/render3d/test/physics-world.test.mjs) checks 1 rad within 0.005 rad.

**Reference discrepancy.** A 0.5 m box aimed at a 0.02 m wall advances 2.5 m per tick without collision. The solvers both prevent crossing. With zero friction and restitution, Maverick stops at −0.26 m with zero speed. Rapier clips travel on tick one but retains velocity, then rebounds. At tick ten it reaches −1.517784 m at 18.197334 m/s. With default friction it also rebounds, ending at −1.153823 m. The reference fails the resting target. The regression enforces the first-contact bound on both, checks no crossing throughout and independently requires Maverick to meet both resting bounds.

## Analytical and replay checks

- A sphere at 600 m/s between walls at ±1 m previously ended at −3.4 m. The sphere, capsule and box now hit three times and finish at −0.2 m and −600 m/s within 0.00001 in each unit. The impact cap test stops after one event and reports 0.007 seconds withheld.
- A rotating box of half spans 1 and 0.1 m reaches a ceiling at 0.7 m after `asin(0.7 / hypot(1, 0.1)) - atan(0.1)` radians. A capsule of core half span 1 m and radius 0.1 m reaches it after `asin(0.6)`. Each initial and final half-turn pose is clear. Both first contacts are within 0.00001 rad.
- Eight rotating box drops use 0, 1, 10 and 100 rad/s over a floor or fixed box. Each settles within 0.005 m and 0.025 m/s after 500 ticks with zero time withheld.
- Two main-thread runs and one Node worker run produce identical states and event counters at all 120 ticks with a moving wall command at tick 60. This checks replay within one runtime and machine. Other hardware is tracked separately.
