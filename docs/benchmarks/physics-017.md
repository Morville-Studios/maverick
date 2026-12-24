# 0.17 physics comparison

## Reproduce

Use the locked dependencies and run `npm --prefix packages/render3d test`. For a detailed report after the build, set `MAVERICK_PHYSICS_REPORT=1` in the environment and run `node --test packages/render3d/test/physics-reference.test.mjs`. The [comparison fixture](../../packages/render3d/test/physics-reference.test.mjs) imports the compiled runtime-physics entry and the dev installation of Rapier 0.12.0 already locked through @types/three. No physics backend dependency is added to the published runtime.

Windows x64, Node 22.12.0. Both solvers use 120 Hz, twelve requested solver iterations, metres, kilograms, seconds and the same geometry, initial velocities, impulses and gravity. The solvers' internal substeps, damping and tolerances differ. The controls compare observable outcomes. Each solver must fall within the stated bound of the analytical or equilibrium target and of the other solver. The reference is independent of the Maverick solver. Its WASM build and results do not establish cross-platform determinism.

## Numerical results

| Quantity | Target | Maverick | Rapier | Absolute bound |
|---|---:|---:|---:|---:|
| Height after 1 s from 5 m at −9.81 m/s² | 0.095 | 0.054125 | 0.091576 | 0.042 m |
| Horizontal speed, 4 N·s on 2 kg | 2 | 2 | 2 | 0.00001 m/s |
| Center at first rebound, 0.25 m sphere dropped 2 m onto a fixed box, restitution 0.75 | 1.375 | 1.389922 | 1.387284 | 0.09 m |
| Equal 1 kg spheres, ±2 m/s, restitution 1, outgoing first body | −2 | −2 | −2 | 0.08 m/s |
| Total horizontal momentum after that impact | 0 | 0 | 0 | 0.00001 kg·m/s |
| Resting sphere center at 3 s | 0.25 | 0.249900 | 0.248924 | 0.005 m |
| Bottom / middle / top centers of three 0.5 m cubes after 5 s | 0.25 / 0.75 / 1.25 | 0.249854 / 0.749730 / 1.249730 | 0.248773 / 0.747597 / 1.246525 | 0.015 m |
| Largest final speed in stack | 0 | < 1e−12 | 0.000029 | 0.025 m/s |
| Maximum rope reach | 1 | 1 | 1 | 0.015 m |
| Spring length after 3 s | 1 | 1.0000002 | 1.0000134 | 0.01 m |
| Maximum hinge radius | 1 | 1.0000000 | 1.0000011 | 0.005 m |

The fall position error is consistent with semi-implicit integration at 120 Hz. Doubling the interval would require a new error analysis. Repeating the fall and impulse run produced identical per-tick observations on this machine. These rows do not establish arbitrary stacking stability, constraint equivalence or whole-game replay.

## Defects isolated by phase and obstacle order

- With the built-in floor, the drop control initially lost up to 1.101 m of rebound height. A continuous sphere over a fixed box lost up to 1.140 m. The constrained velocity needed for partial-tick travel was being carried into the next tick. The new world resolves the outgoing velocity after integrating partial travel. Legacy character rig falls retain their original policy. Ten start heights spaced by 5 mm each gave maximum analytical errors of 0.03332 m on the floor, continuous sphere and continuous capsule. Two continuously colliding 1 kg spheres starting at ±1 m with velocities ∓180 m/s also returned to ±1 m with reversed velocities in one tick.
- At 600 m/s, a fixed wall at 1 m with restitution 0.25 had a second parallel wall 0.5 m behind it with restitution 0.95. The earlier implementation let the distant wall return −570 m/s. Resolve the nearest parallel contact first and preserve independent normals for corners. The test requires −150 m/s in either insertion order. See [the extended comparisons](continuous-017.md) for rotating bodies, fast boxes, multiple impacts, platforms, stacks, doors, links and the reference solver discrepancy.
