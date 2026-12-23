# Impacts, hair and clothing

**Current ownership.** [Garment ownership and compatibility](adr/0054-garment-ownership.md) supersedes earlier garment assignments. Avatarium owns garment construction, fitting, garment-specific collision correction, cloth behavior and animation baking. Existing APIs remain available. Specialized solver work in Maverick is paused. Prioritize generic runtime physics, animation playback, material rendering and scene performance. Cinemo owns direction and film production.

Use `@morvillestudios/maverick/production` from the single Maverick package.
Avatarium supplies fitted assets, animation, rig IDs, joints, pins, collision
probes and response settings. Maverick evaluates physics in metres at a fixed
step. Cinemo can record the resulting transforms and geometry for playback.
Keep one simulation per actor. Dispose it on removal.

## Release a character after a hit

```ts
import {
  CharacterPhysics3D, type RigArticulation3D, type RigPhysicsSnapshot,
  type RigImpact3D, type RigPhysicsPose
} from '@morvillestudios/maverick/production'

export function release(
  snapshot: RigPhysicsSnapshot, pose: RigPhysicsPose,
  articulation: RigArticulation3D, body: string, hit: RigImpact3D
) {
  const actor = new CharacterPhysics3D(snapshot, pose, 60, 0, articulation)
  actor.impact(body, [0, 0, -45], hit)
  const start = actor.checkpoint()
  const firstFrame = actor.step(pose)
  return { actor, start, firstFrame }
}
```

- `body` must identify an active ragdoll shape. Supply world-space `hit.point`
  in metres to apply torque at a contact. The default applies the impulse at
  the selected centre of mass.
- Pass inherited motion as `hit.motion` with one entry per moving link, each
  containing `id`, world velocity in m/s and angular velocity in rad/s.
  Unspecified links start at rest. Use `maxSpeedChange: 6` to transfer excess
  impulse along the constraint chain from child `b` to parent `a`. The root
  absorbs the remainder. Use an unambiguous parent chain.
- Supply `articulation.probes` as body-local sphere offsets and radii in
  metres. They add contact locations without mass. Joint overrides carry
  constraint IDs, unit local axes, swing, twist limits and optional directional
  stops in radians.
- `actor.preview(pose)` reads the proposed binding without advancing time.
  Live ragdoll bodies and their root keep ownership. `actor.restore(start, pose)`
  resumes at release. Supply the exact same inputs for replay. Call
  `actor.recover(pose)` once on return to controller ownership.
- Existing `fall(id, impulse, angularVelocity)` retains its launch behavior.
  It assigns every link the selected body's speed change. In the jump fixture
  the total-to-selected mass ratio was about 4.92, so a 45 N·s launch produced
  221.34 N·s of whole-body momentum. Use `impact` for a single physical hit.

## Attach hair to a moving shoulder

Create one `ContactSurface3D` per oriented contact region. Choose a local
frame with +Y up and exterior toward −Z. Each tick call
`surface.update(localXYZ, triangleIndices, localToWorld)` with posed skin
coordinates, vertex indices and a rigid column-major transform. Reuse the
updated surface for all chains. An empty region produces no contact.
The grid stores the nearest local depth over each triangle's projected
bounds. It can hold material away from the exact silhouette. Use `maxDepth`
to ignore the far side when necessary.

Pass `{pin, colliders, surfaces:[surface], guide}` to `Wearable3D.step`.
The guide supplies posed world targets, a restoring rate in radians/s and
optional travel in metres before collision response. Use `wearable.seek(frame)`
to resume from a saved state. Restore the corresponding body pose for the
next step. The caller owns and disposes shared contact surfaces.

## Simulate a fitted garment

For small panels use `SecondaryMesh3D` directly. Set `inverseMass: 0` for
exact attachments. Pass triangle `indices` for face crossings, `welds` to
stitch duplicate vertices, and `layerOrder` from inner to outer. Existing
`joins` identify intentional overlaps and leave raw contact counts visible.
The third step argument remains acceleration in m/s². For relative air drag
supply `surfaceDensity` in kg/m², an optional `dragCoefficient` and
`airVelocity` in m/s as part of the fourth argument. Convert a 40 g/m²
fabric to 0.04 kg/m². Supply relative travel for in-place clips once.

For large meshes bind the render surface to a small simulation. The following
example accepts packed XYZ triples in world metres, vertex indices in
triangles and an outward-facing body mesh. Update the body once per frame.

```ts
import {
  GarmentCage3D, GarmentLayer3D, type GarmentLayerOptions3D
} from '@morvillestudios/maverick/production'

export function fit(mesh: GarmentLayerOptions3D) {
  const cage = new GarmentCage3D({ ...mesh, maxPoints: 128 })
  const layer = new GarmentLayer3D(mesh)
  const solver = cage.createSimulation({
    group: 1, accepts: 1, layer: 'outer', radius: 0.0005,
    surfaceDensity: 0.16, dragCoefficient: 0.1
  })
  const output = new Float32Array(mesh.positions.length)
  const normals = new Float32Array(output.length)
  return {
    tick(posed: Float32Array, obstacles: GarmentLayer3D[]) {
      const state = solver.step(cage.targets(posed), [], [0, 0, 0], {
        airVelocity: [1, 0, 0], guide: cage.guide(posed, 40, 0.003)
      })
      cage.deform(posed, state.positions, output)
      const unresolved = layer.correct(output, obstacles)
      cage.normals(output, normals)
      return { output, normals, layer, unresolved }
    },
    dispose() {
      solver.dispose()
      layer.dispose()
      cage.dispose()
    }
  }
}
```

Start with `const skin = new GarmentLayer3D(body)`. Run
`skin.update(posedSkin)`, then `inner.tick(posedInner, [skin])` and
`outer.tick(posedOuter, [skin, innerResult.layer])`. Check `unresolved`.
Opposing constraints or pinned intersections can prevent clearance.
`layer.crossings()` audits nonadjacent self faces. Use
`layer.crossings(other)` for an independent layer count. After correction
evaluate trim anchors with `cage.attachments(output, items, hardwareXYZ)`.
Each item has a dense triangle number, three barycentric weights summing to
one and an optional offset in metres along the normal. Copy returned buffers
when archiving frames because this example reuses them.

Cages retain particle contact. Enable `triangleContacts: true` on the cage
simulation only after checking that reduced faces preserve sleeves, openings
and disconnected panels. Sparse remapping can otherwise create false faces.
A pin must fit the control budget. The existing 256-point and 2,048-edge
limits still apply. Test actual deformed render triangles independently.

## Isolated development measurements

The following results use the supplied Avatarium character on Node 22.24.0.
These are local solver checks. Repeat with the packed candidate before any
migration decision. Each runner expects a disposable Avatarium copy under
`.artifacts`, including its fixtures and a clean installed candidate package.
Run from that copy, passing the absolute path to the indicated Maverick test
script. Omit `--local` to exercise the installed package.

### Impacts

`packages/render3d/test/avatarium-falls.mjs` sampled 240 ticks per row.
All five inherited-velocity releases and all five direct impact releases
passed the 45 cm pelvis and 45 mm pivot limits. The spin input was confined
to the spin case. Floor penetration rounded to 0.000 mm throughout.

| Pose | Direct momentum along Z (N·s) | Direct / matched final pelvis (cm) | Direct / matched worst pivot gap (mm) |
| --- | ---: | ---: | ---: |
| Idle | 0 | 9.20 / 9.20 | 8.03 / 8.03 |
| Spin | 0 | 5.82 / 5.82 | 5.35 / 5.35 |
| Jump | −45 | 1.80 / 1.80 | 2.30 / 2.30 |
| Combat | −45 | 8.37 / 8.32 | 3.75 / 3.75 |
| Run | −49.47 | 8.57 / 8.57 | 0.87 / 0.87 |

The run includes inherited forward momentum. These bounds verify collapse
and constraint stability. They do not establish matching rest poses.

### Fabric and contact

`packages/render3d/test/avatarium-fabric.mjs` measured separate 40 and
160 g/m² bandanas with ten exact pins over 60 moving steps, 170 vertices
and 424 edges. The run used 5.6 m/s nominal travel, drag coefficient 0.1,
ten iterations and a guide rate of 26 radians/s. Peak tip difference was
44.62 mm against Avatarium's 31.53 mm. Edge RMS error was 0.835 / 0.599 mm
against 1.338 / 0.785 mm. Weight response varied by motion. With 3 m/s
crosswind the peak tip differences were 16.00, 21.39 and 59.35 mm for
idle, walk and run. The trajectories remain distinct from authored motion.

The separated-vertex crossing cleared after 18 ticks. All seven shoulder
proxy variants produced zero conservative depth flags in 1,800 moving hair
samples each. The mean tip difference was 38.56 mm. Additional tests
checked three strand lengths on three independent rotating shoulder sizes.
The grid result alone cannot certify exact geometric or visual equivalence.

Shorts, tee and gilet used 128 controls with 343, 358 and 306 edges for
929, 2,320 and 1,620 render vertices respectively. Each restored simulation
repeated the next frame exactly.

`packages/render3d/test/avatarium-outfit.mjs` started from one fitted idle
pose. The host supplied skeleton motion, with floor handling on the body.
Each garment used 48 controls and 1 mm of pre-contact guide travel. An
independent Avatarium triangle readout measured the full corrected mesh
against visible skin. Four layers at each weight had zero visible skin
crossings over 90 fall frames and a second 90-frame sequence covering
jump launch crouch, landing, front kick, transitions and recovery.

### Prepare an outfit during loading

Where the first pose is known during asset loading, exercise the same skin, garment and normal updates before revealing the actor. Save each solver's `frame`, call the normal update path on the first posed input and call `restore(savedFrame)` before each repeat and before playback. Do not advance the animation clock, apply contacts to gameplay, reuse the warm-up output as a gameplay tick or publish events during preparation. Recompute the first visible pose from the restored state.

Run `avatarium-outfit.mjs --prepare` from the isolated consumer to measure three preparation passes separately. The latest archive took 11.69–39.66 ms to prepare each outfit and motion. All 540 subsequent frames matched the cold geometry digest and cleared the independent contact audit. The slowest measured correction was 9.25 ms or less. The cold run had one 40.15 ms outlier and the concurrent run had five frames over budget. Preparation is optional and costs loading time. The comparison measures correction alone.

### Full-resolution solver timing

A CPU profile identified repeated updates to triangle bounds and buffer
conversions as the main costs. Maverick now stores bounding boxes as
contiguous doubles, preserves triangle traversal order and writes
deformation and area-weighted normals directly into the supplied buffers.
The triangle tests, contact passes, mesh density and four layers are unchanged.

The same 540 posed meshes were replayed on both builds. The table reports
the optimized wall time from the skin update through corrected normals.
These measurements exclude asset fitting, rig posing, the independent
audit and rendering.

| Body weight | Fall peak shift (mm) | Motion peak shift (mm) | Fall p50 / p95 (ms) | Motion p50 / p95 (ms) |
| --- | ---: | ---: | ---: | ---: |
| 15 | 54.89 | 24.60 | 6.67 / 9.02 | 6.13 / 9.11 |
| 50 | 22.93 | 39.78 | 7.32 / 11.03 | 6.01 / 10.51 |
| 90 | 6.61 | 38.49 | 7.35 / 12.13 | 7.68 / 12.62 |

| Implementation | p50 (ms) | p95 (ms) | Worst (ms) | Frames above 16.67 ms |
| --- | ---: | ---: | ---: | ---: |
| Before optimization | 29.55 | 51.73 | 138.55 | 540 / 540 |
| Optimized | 6.90 | 11.23 | 49.03 | 3 / 540 |

All 540 corrected outputs were distinct. Each frame's positions and normals
matched the previous build byte for byte. The outfit runner hashes the
ordered panel buffers per frame, then hashes the concatenated hexadecimal
digests. The combined SHA-256 in this fixture was
`eddef929ecc77cc1c091ffd1597459f468762b632e098aa3dd6368ca308a79a7`.

The corrected npm archive also produced that digest in the direct outfit test.
Its six medians ranged from 5.61 to 7.00 ms, with two frames above 16.67 ms.
Another direct run in the isolated development tree had 49 over budget.
The development machine had concurrent workloads. Recheck the complete
host frame budget under representative load before choosing real-time
correction over precomputation. Review large shifts visually and validate
layer-to-layer, trim and seam behavior on the intended outfit before
replacing a host implementation.
