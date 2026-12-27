# Maverick 1.1.0 · Attached props and support marks

## R02 · Follow a wrist or stay upright

Use `createCameraBank` and `Options.attachments` from `@morvillestudios/maverick/cinematic`. Version 1.0.0 followed the evaluated joint position plus a world-space offset. Its `Actor3D.attachedTo` already applied the full joint transform to rigid GLBs. Keep using that path for rigid GLB actors.

For a root scene node or group, 1.1.0 adds `space` and `pivot` to each existing attachment. Choose `'joint'` for an object that rotates and scales with its holder. Set the grip's pivot in the unscaled coordinates of the prop. The root node still owns its XYZ rotation in radians and its three scale factors. The joint-local offset in metres places the pivot relative to the joint. No manual actor yaw or wrist offset adjustment is needed.

```js
const nodes = [
  { id: 'wand', shape: 'group', rotation: [0, 0.4, 0], scale: [0.2, 0.2, 0.2] },
  { id: 'handle', parent: 'wand', shape: 'box', scale: [0.1, 1, 0.1] },
  { id: 'mug', shape: 'box', rotation: [0, 0.2, 0], scale: [0.1, 0.15, 0.1] }
]
const attachments = [
  { node: 'wand', actor: 'host', joint: 'hand_r', space: 'joint',
    pivot: [0, -0.3, 0], offset: [0.02, 0, 0] },
  { node: 'mug', actor: 'host', joint: 'hand_l', offset: [-0.1, 0.025, 0.05] }
]
const frame = { camera, actors: [host], nodes }
bank.render(frame, panels, { attachments })
const ids = bank.capture(frame, panels, 'id', { attachments })
```

Supply the loaded actor with ID `host`, matching joint names, the camera and panel list. The bank substitutes the root position while bound. The joint mode applies the joint world matrix, offset, node rotation, node scale and negative pivot in that order. Children keep their local transforms. The default `'world'` mode preserves world orientation and size. It places the pivot at the joint position plus the world offset. An omitted pivot is the origin. Keep the old binding for upright coffee cups or authored world gestures, including any intentional yaw. The legacy single-group selector remains unchanged.

Replace the immutable binding list when changing hands. Pass it to preparation, inspection, reference and capture for each corresponding sample. Supply an empty list when releasing a prop and author its free pose in the frame. Cinemo still chooses offsets, timing, tilt and transfer intent. Do not bind the same node twice or combine the two attachment formats. Joint-local attachment is for the WebGL2 camera bank. It does not reparent the asset or change the source animation.

## R08 · Convert support marks

Version 1.0.0 provided world-cell conversions, pose matrices and rigid collision frames. Those have different scale or coordinate contracts. Use `transformSpace3D` from `@morvillestudios/maverick/production` for a reusable snapshot of one support's position, XYZ Euler rotation and signed three-axis scale.

```js
import { transformSpace3D } from '@morvillestudios/maverick/production'

const support = transformSpace3D(node)
const normalizedMark = support.inversePoint(worldHand)
const worldTarget = transformSpace3D(movedNode).point(normalizedMark)
const rotatedOffset = support.vector(localOffset)
const originalOffset = support.inverseVector(rotatedOffset)
const xyzw = support.orientation
```

Replace Cinemo's `orientation` with the normalized XYZW value. Replace `changeSpace(offset, node, false)` with `vector` and its true branch with `inverseVector`. These preserve length changes from scale and exclude translation. When capturing a world position in Contact Desk, use `inversePoint` directly, without subtracting the support origin first. For a normalized local mark in `supportTarget`, use `point` directly without adding the origin again. Retain Cinemo's world-offset branch and its choice of target and time.

Scale components with absolute value below 1e-7 are rejected. Reflections belong to signed scale and cannot be represented by orientation alone. The helper accepts mirrored supports. Existing frame node validation still requires positive scales. Supply a resolved transform for a parented node. The helper describes a single translation, rotation and scale without shear. It does not represent a normal matrix.

## Verification and rollback

Run the following after the renderer build.

```sh
node --test packages/render3d/test/attachments.test.mjs packages/render3d/test/transform-space.test.mjs
node packages/render3d/test/browser.mjs --render-suite=attachments11
```

Three unit tests passed, including invalid bindings, nonuniform signed scale, singular rejection and vector round trips at 1e-12 tolerance. The WebGL2 fixture used Rowan and the engine's rigid triangle, two asymmetric groups on opposite hands, two 400 × 400 panels and two complete setup and disposal cycles. It turned and scaled the host and rotated the wrists while seeking through 0, 0.43, 0.86, 0.43 and 0 seconds. The 70 captures covered beauty, depth, normals, IDs, alpha, shadow and motion. Across 280 prop and panel comparisons, the maximum grip error was 2.23e-16 metres or less and the largest world matrix component error was below 2.23e-16. Motion reference vertex error was below 4.70e-8 metres. All stayed under 1e-6. Repeated seeks, upright mug placement and unbinding passed.

The mirrored marker used a Three.js support in the same viewport with rotation [0.53, −0.6, 0.71] and scale [−0.73, 1.24, 1.6]. Its rendered centroid differed from the predicted point by at most 0.166 pixels against a one-pixel limit. No film or timing qualification was performed.

Keep the existing Cinemo adapters for comparison until each production case passes. To roll back, restore the previous package manifest and lockfile together with the old support conversion and authored rotation and offset calculations. Omit the new binding fields. No model or source animation migration is required.
