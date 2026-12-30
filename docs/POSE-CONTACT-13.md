# Authored hand orientation and surface clearance

## M5 · Limit a final local rotation

Use rig-provided neutral XYZW, local long axis and angles in radians. Bind and blend authored clips with the existing pose APIs. Give intermediate keys for a deliberate long rotation. Supply fresh actor inputs on every seek. Hold the same clock to pause, scale its progression for rate changes and feed transition elapsed seconds to `AnimationGraph3D.step`. A graph retains state, so restore or replay transition history before a backward seek.

```js
import {evaluatePose3D} from '@morvillestudios/maverick/production'

// sample(actor) submits the absolute scene and returns view.readPose(actor.id).
const result = evaluatePose3D(info, actor, sample, {
  seconds, diagnostics: true,
  constraints: [{ ...reach, endLimit: {
    rest: rig.neutralHand, axis: rig.handAxis,
    swing: rig.coneRadians, twist: rig.twistRange
  }}]
})
// Use result.actor for submission. Inspect result.diagnostics.overlaps for competing writers.
```

`endLimit` works on `constrainLimb3D`, `evaluatePose3D` constraints and `solveBodyEffectors3D` effectors. Omission preserves the original path. A positive weight applies a hard local cap after the requested orientation blend, including for a position-only solve. A zero-weight constraint leaves the authored pose alone. Keep source keys within limits near fades. Never overlay a baked joint. Use `limitJointRotation3D(localXYZW, endLimit)` directly on a sampled rotation when no reach solve is needed. Apply it once per channel. Axis reversal changes twist sign. Swing defaults to π and twist to [−π, π]. At an exact perpendicular half turn twist is undefined and falls back to zero before clamping. Invalid intervals or a zero axis fail explicitly.

## M6 · Check a posed surface

```js
import {closestSurfacePair3D, sweepAnimatedSurfaces3D} from '@morvillestudios/maverick/production'

const options = {
  regions: [
    { id: 'hand', mesh: skinId, triangles: handFaces },
    { id: 'torso', mesh: skinId, triangles: torsoFaces, excludeTriangles: shoulderFaces }
  ],
  vertexIds: seamIds,
  clearance: 0.002
}
const skin = view.readGeometry(actor.id, meshIndex)
const sample = closestSurfacePair3D(skin, skin, options)
// Use a validated, fixed-topology moving surface with an explicit world speed bound.
const report = sweepAnimatedSurfaces3D(movingSkin, movingSkin, start, end, {...options, cuts})
```

Use a mesh ID unique to the actor and layer. Supply *triangle ordinals* from that exact topology. Omit `triangles` for the full mesh and supply `excludeTriangles` to omit adjacent joints. Two regions on the same mesh automatically skip shared vertices. Optional per-vertex seam IDs identify split copies of the same vertex. For a separate garment or prop use distinct mesh IDs and omit seam IDs. Never reuse triangle ordinals after changing detail tier. Empty selections, invalid topology, fully excluded pairs and degenerate discrete faces raise errors.

The discrete result contains `a` and `b` with original triangle, world point, region and mesh, plus distance in metres. Gap is distance minus requested clearance. Two-sided sheets have no interior. Mark only watertight consistently wound inputs `closed: true` to sign the distance by witness containment in the full opposite mesh. An intersection has zero distance. Negative gap is a clearance violation or interior witness, not a depth estimate for an intersecting object.

The interval query uses the same masks and padding for conservative **surface proximity**, without a containment test. A wholly enclosed surface can be separated from its container wall. Check initial containment independently. Require a valid speed bound for every sampled vertex including rotation and deformation. Without it keep observations discrete. Split at cuts and review every possible interval. Never use a positive proxy gap as proof of skin or garment clearance. Corrective shapes and garment behavior remain with Avatarium.

For `sweepAnimatedSurfaces3D` and `bindSurfacePatch3D`, supplying `maxSpeed` still guarantees the bound between samples. Set `speedSource: 'guaranteed'` to make that promise explicit. Both APIs reject missing bounds and speeds marked `'estimated'` or `'unknown'`. Never silently turn an estimate into a guarantee by omitting that field.

For example, a patch translating by cos(4πt) metres on one axis has a maximum speed of 4π m/s from its derivative. It crosses zero four times in one second despite matching poses at 0, 0.5 and 1 seconds. Before returning separation with a stationary side over a positive interval, the sweep spends one extra pose pair at one third of the interval. A contradiction raises an error. An exhausted pose budget yields `possible`. Finite observations alone can never prove a speed guarantee.

## Verification and limits

Run the renderer unit suite and `node packages/render3d/test/browser.mjs --render-suite=joint13` after building. The paired 1.1.0 and 1.3.0 development checks used the same Rowan GLB, second actor and Edge WebGL2 view at 192 × 192. Fourteen time samples per build gave peak sign-aligned quaternion component error below 2.84 × 10⁻⁸. The candidate also checked the new joint lock, submitted transforms, posed indexed witnesses and exact repeat clearance on seven revisited samples. See [the browser fixture](../packages/render3d/test/render-joint13.mjs), [joint tests](../packages/render3d/test/joint-limit13.test.mjs) and [contact tests](../packages/render3d/test/surface-regions13.test.mjs).

At frames 1140 and 1251 the final reference showed directed reaches with partial occlusion. Recorded head/hand-to-microphone proxy gaps were 238.861/151.920 mm and 248.456/151.920 mm. These individual observations do not establish elbow or garment clearance. Preserve the sampled checks and authoring review. See [the paired control results](CONCERT-RUNTIME.md) for the 0.5 s crossing and 1 mm near miss.

## Decision record · 2026-12-28

M5 and M6 extend `@morvillestudios/maverick/production`. Keep the two-bone solver, clip ownership and fixed-topology sweep. The installed 1.1.0 package handles a keyed 270° turn, interruption, a 1 mm miss and a between-frame crossing. The gaps concern final joint-local limits and topology-aware witnesses. Rigid-body limits stay in the physics solver.

Reuse Three.js 0.180.0 quaternion and triangle math. Pair work grows with the product of selected face counts. Keep patches small and profile before expanding them. Omit limit metadata and region options to restore prior behavior.
