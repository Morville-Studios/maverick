# Mesh-specific facial playback in 1.2

Use a scoped morph when several meshes have a target with the same name but should move independently. Use the existing actor-wide `morphs` or `morphOffsets` when every matching mesh should move together. Both paths use the loaded model and the same Three.js animation mixer. No GLB rewrite is needed.

## Bind once per loaded revision

```ts
import { facialTrack3D } from '@morvillestudios/maverick/production'
import type { Actor3D, AssetInfo } from '@morvillestudios/maverick/render3d'

export function bindMouth(info: AssetInfo) {
  const teeth = {mesh:'Character_teethMat', target:'jawOpen', gain:1}
  const dental = facialTrack3D(info, [{
    name:'jawBite', meshMorphs:[teeth],
    keys:[{frame:425,weight:0},{frame:430,weight:0.2},{frame:435,weight:0}]
  }], {layer:'speech'})

  const smile = {mesh:'Character_bodySkin', target:'smile', gain:1}
  const grin = facialTrack3D(info, [{
    name:'grin', meshMorphs:[smile],
    keys:[{frame:425,weight:0},{frame:430,weight:0.25},{frame:435,weight:0}]
  }], {layer:'expression', relative:true, meshMask:[{...smile,gain:0.5}]})

  return (body:Actor3D, frame:number) => grin(dental({
    ...body,
    inspectMorphs:true,
    bakedMorphs:[{mesh:'Character_bodySkin',target:'seal'}],
    meshMorphs:[
      {layer:'speech',channel:'jaw',mesh:'Character_bodySkin',target:'jawOpen',weight:0.5},
      {layer:'speech',channel:'tongue',mesh:'tongue',target:'jawOpen',weight:0.35}
    ]
  },frame),frame)
}
```

Pass the result of `session.loadGLB` to `bindMouth`. Each frame start with a fresh body actor for that same asset. Set its motion time to `frame / 24` for a 24 fps clip. Submit the returned actor in the frame. At frame 430 the jaw weights are 0.5, 0.2 and 0.35. Smile adds 0.125 to its sampled value. This example owns both scoped arrays. Compose any other scoped layers explicitly. Use a unique mesh name from `info.meshes` or a zero-based index for the exact loaded revision. A numeric track records the mesh name to detect reordering. Bind again when the asset changes. A raw numeric binding can also supply `meshName` for this guard.

## Reserve baked clip channels in 1.3

Use `info.clips[i].morphBindings` when the clip owns its entire authored weight vector. Each `ClipMorphBinding3D` gives the loaded mesh ordinal (`mesh`), its resolved `meshName`, the weight `index` and the `target` name. A channel controls every entry in that vector, including constant zeros. Two meshes can have the same original name. Never infer ownership by sanitizing or matching GLB names.

```ts
// Run once for this load and active clip set. This example starts without reservations.
function reserve(info: AssetInfo, clipIndex: number) {
  const rows = info.clips[clipIndex]?.morphBindings
  if (rows == null) throw new Error('Keep the whole clip protected. Cannot resolve its channels.')
  return { bakedMorphs: rows }
}
```

An empty array means the clip has no weight channels. A null value means the loader could not prove the mapping. Older versions can omit the field. In either uncertain case play the original clip with live facial writers disabled. Never turn a missing mapping into an empty list of reservations.

For a blend, reserve the union of the active clips and existing manual reservations. Resolve names to unique ordinals using `info.meshes`, check any existing `meshName` guards, and include each mesh ordinal and target pair once. Assign that list to `actor.bakedMorphs`. The metadata alone does not change existing live override behavior. Rebind on reload or graphics recovery. Verify the loaded index with `readGeometry(actor.id, row.mesh).weights[row.index]`. Run `node packages/render3d/test/browser.mjs --render-suite=ownership13` for the duplicate and sanitized name controls.

## Resolve layers and diagnose conflicts

1. The GLB supplies the starting pose. A shared absolute value applies before scoped replacements in array order. Explicit zero replaces the current value. To return control to the clip, omit the override. A sampled absolute track supplies zero outside its keys.
2. Shared offsets and scoped additions follow. Live results are bounded once to [−1, 1]. The mask for scoped targets is `meshMask`. A supplied mask skips unlisted targets and zero gains. The older `morphMask` applies only to shared targets.
3. Reserve clip-only targets in `bakedMorphs`. A live writer, even an explicit zero, fails validation there. Duplicate scoped writers with the same layer and channel on a target also fail. Submit a new sample from the original body each time.
4. After rendering use `session.view.readMorphs?.(actor.id)`. Each detached row identifies the actor, asset, mesh, target index, weighted clip contributions, sampled mixer result, ordered writers, changes before saturation and final weight. Two absolute live writers set `conflict`. Additions alone do not. Compare `row.final` with `session.view.readGeometry(actor.id, row.mesh).weights[row.index]`. Turn off `inspectMorphs` outside debugging. Reacquire `session.view` after graphics recovery.

## Verification and migration

Run `node packages/render3d/test/browser.mjs --render-suite=facial12` with `MAVERICK_RENDERER_DIST` set to the installed package's `dist/render3d` directory. Use `--baseline11` for the legacy subset. Confirm both backends appear in the result. A fallback alone cannot qualify WebGPU.

The synthetic three-mesh fixture covers frames 425, 428, 430, 433 and 435 at 24 fps, repeated and independent seeks and reverse playback to 430 before and after recovery. It compares isolated O and U vowels with authored clips separately from a layered reference, checks two actors, IK, a rigid attachment, joint and expression coexistence, masks and clip contributions. The [fixed tolerance and legacy result](adr/0073-mesh-morph-playback.md) predate runtime edits. The isolated engine build on Edge reported 726 geometry samples across WebGL2 and WebGPU with maximum absolute error 9.5367431640625e-7. These are functional checks. No hardware timing claim follows.

Cinemo can replace target renaming and per-frame dental patches after checking its original shots. Avatarium supplies the rig, authored target deltas and anatomical corner correctives. The fixture verifies supplied deformation only. For rollback remove the scoped fields and options and restore the existing shared controls or host adapter. Never apply both adapters to the same target.
