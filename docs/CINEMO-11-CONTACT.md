# Animated contacts and coordinated goals in Maverick 1.1.0

These APIs extend the 1.0.0 controls. Use the published `@morvillestudios/maverick/production` entry for all three. The fixtures use seconds, world metres and XYZW unit quaternions. Avatarium owns geometry, joint limits, landmarks, finger poses and baked motion. Cinemo chooses the subject, time, cuts, supports, transitions, edits and delivery.

## R01 · A moving surface crossing another surface

Keep `nearestAnimatedContact3D` for instantaneous probe distances and `sweepAnimatedContact3D` for a linear spherical probe with a guaranteed target speed. In the curved regression, both endpoint positions were identical. The linear probe returned no hit.

Use `sweepAnimatedSurfaces3D` when both sides move or deform. Give each `MovingSurface3D` a pure absolute-time sampler returning evaluated world triangle positions and optional indices. A fixed subset from the normal geometry evaluator works. The maximum speed is a guaranteed upper bound on every vertex over the entire interval, including joint rotation, skinning, morphs, scaling and attached motion. The two endpoint displacements alone cannot supply that guarantee. Without a valid bound keep the interval unresolved.

```ts
import { sweepAnimatedSurfaces3D } from '@morvillestudios/maverick/production'

const result = sweepAnimatedSurfaces3D(
  { sample: readFootPatch, maxSpeed: footSpeedLimit },
  { sample: readObstaclePatch, maxSpeed: obstacleSpeedLimit },
  start, end, { cuts, resolution: 0.00001, maxSamples: 257, signal }
)
if (result.status === 'cut') splitAtCut()
if (result.status === 'possible') inspectIntervals(result.intervals)
```

The query sorts the endpoints. It refuses cuts in the interval after the earlier endpoint through the later endpoint. Submit separate continuous pieces using the correct pose on each side of each cut. A midpoint separating plane can prove a pair remains apart when its gap exceeds the maximum possible motion of both sides plus a 10 nm margin. Unresolved intervals are subdivided. Adjacent flagged spans merge, with a reason of `resolution` or `budget`. Touches count as possible. Only `separated` clears the interval. This is a two-sided surface query. It gives neither signed penetration nor a containment test. Use small patches because each sample may compare every triangle on one side with every triangle on the other.

Malformed speeds, observed violations, invalid indices and observed topology changes throw. Sampling cannot certify unobserved motion or topology changes. Split whenever a mesh, rig, active member or topology changes. Cancellation throws. Callers retain their own poses and evaluation clock.

[Fixture](../packages/render3d/test/animated-surface-pair.test.mjs) · 93 sample pairs bounded the two analytical crossings at 0.14515686–0.14517212 s and 0.86107635–0.86109161 s, with the same result in reverse. The separated control cleared. A moving vertex, rotating prop, coplanar triangles, shared scratch arrays, a cut and invalid bounds were also exercised.

## R03 · Reach while retaining two planted feet

Keep `solveEffectors3D` for independent fixed-base chains. Keep `evaluatePose3D` for a direct goal, authored layers and absolute-time windows. A fixed base missed the first moving bar position by more than 60 mm in the new test.

Use `solveBodyEffectors3D(info, actor, sample, options)` when hands and feet share a translating body. Start each sample with the original actor at that absolute time. Use the same callback as `evaluatePose3D`. Provide one `BodyEffector3D` per disjoint two-bone chain, with id, base, middle, end, world target, stable world pole, numeric priority and tolerance in metres. Supply bend limits in radians and optional endpoint orientation. Higher priority wins. Equal priorities share the sum of squared errors above tolerance. A bounded search considers diagonal shifts, then prefers the smaller common translation for ties. Limits are per world axis.

```ts
import { solveBodyEffectors3D } from '@morvillestudios/maverick/production'

const result = solveBodyEffectors3D(info, actor, sample, {
  seconds, maxTranslation: [0, 0, 0.4], diagnostics: true,
  effectors: [leftFoot, rightFoot, leftHand, rightHand]
})
const warnings = result.residuals.filter(goal => !goal.satisfied)
renderActor(result.actor)
```

Read `translation` and the actual endpoint residuals from the final re-evaluated pose. The returned actor already contains its translation and joint changes. Do not apply them twice. Overlapping writers and baked-channel conflicts are rejected. Use one shared root with independent limb joints. The search is bounded and can leave residuals. It does not twist the spine, author finger motion or optimize arbitrary skeleton graphs.

[Four-goal fixture](../packages/render3d/test/body-effectors.test.mjs) · The bar moved from 1.06 to 1.14 m in five steps. With a 0.1 mm tolerance, both feet drifted by at most 0.0000072 mm and both hands missed by at most 0.09992 mm. Elbows and knees stayed within 0.12–2.6 radians and moved less than 50 mm per step. At 3 m each hand retained a 1.7658 m residual while each higher-priority foot remained within 0.1 mm. Reordering goals, changing priority, direct seeks and competing writers were checked.

## R04 · Acquire, carry, change hands and release

In 1.0.0 `constrainLimb3D` and `evaluatePose3D` already apply a known position and orientation relative to a moving reference. `gripTrack3D` now computes the relative transform at acquisition and rebases it at each contiguous handoff. Use a hand as the subject for a moving support, or a prop as the subject for one or more hands.

```ts
import { gripTrack3D } from '@morvillestudios/maverick/production'

const carry = gripTrack3D('prop', [
  { support: 'left', start: 0, end: 0.25 },
  { support: 'right', start: 0.25, end: 0.5 }
], readRigidPose)
const held = carry(seconds)
```

`readRigidPose(id, seconds)` returns a `GripSample3D` with matching id, seconds, stable source revision, world position and unit XYZW rotation. A track reads the uncorrected subject at initial acquisition and after gaps. Adjacent windows transfer the held world pose, including orientation. Use the returned world position and rotation for a rigid prop. For a limb, spread `held.constraint` into its existing `evaluatePose3D` limb goal and supply the chain, pole, limits and optional fades. Avoid a second attachment writer on the same prop. After the exclusive end, `undefined` means submit no correction. The host chooses how to resume free motion. Overlapping spans, stale or absent targets and changed support revisions throw. Recompile if authored inputs change. This path assumes rigid sockets without scale or shear.

[Grip fixture](../packages/render3d/test/grip-track.test.mjs) · The support rose 20 mm and turned 0.1 radian in 0.25 s. The evaluated hand followed within 2.81 × 10⁻⁸ m and 5.97 × 10⁻⁸ rad. The asymmetric prop remained continuous to 10⁻¹⁰ m and 10⁻⁷ rad at handoff. Reverse and direct samples matched. The released pose equalled the uncorrected source.

## Verification and rollback

After the renderer build run `node --test packages/render3d/test/animated-contact.test.mjs packages/render3d/test/animated-surface-pair.test.mjs packages/render3d/test/body-effectors.test.mjs packages/render3d/test/grip-track.test.mjs`. These are engine fixtures. Performance qualification remains deferred. Cinemo should keep its range scanner, planning and grip controls until matching inputs pass its own review. Revert the individual adapter with its previous manifest and lockfile if a migration fails.
