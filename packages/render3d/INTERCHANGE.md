# Playing authored characters

Use the public entries of `@morvillestudios/maverick`. Avatarium creates the model and animation. Maverick plays them. Cinemo owns the shot, the clock and the final export.

## Inspect and play one GLB

Supply a canvas, an ArrayBuffer containing a complete GLB with a walk clip and a smile morph, and a time in seconds. For a running scene keep the library and lease between frames. Release the lease when the character leaves.

```js
import { createViewport } from '@morvillestudios/maverick/render3d'
import { CastLibrary3D, facialTrack3D, inspectGLB } from '@morvillestudios/maverick/production'

export async function sampleWalk(canvas, bytes, seconds) {
  const { clips, metadata } = inspectGLB(bytes, { metadata: true })
  if (!clips.includes('walk') || !metadata.morphs.includes('smile')) {
    throw Error('Expected a walk clip and smile morph')
  }
  const view = createViewport(canvas)
  const library = new CastLibrary3D(view)
  try {
    const lease = await library.acquireGLB(bytes)
    try {
      const { asset } = lease
      const expression = facialTrack3D(asset, [{
        name: 'greeting',
        keys: [{ seconds: 0, weight: 0, ease: 'smooth' }, { seconds: 1, weight: 1 }],
        morphs: { smile: 1 }
      }], { relative: true, morphMask: { smile: 1 } })
      const hero = { id: 'hero', asset: asset.id, motion: { clip: 'walk', seconds } }
      const camera = { kind: 'perspective', position: [0, 1, 4], target: [0, 1, 0], fov: 0.65 }
      view.render({ nodes: [], actors: [expression(hero, seconds)], camera })
      return view.readPose('hero')
    } finally {
      lease.release()
    }
  } finally {
    library.dispose()
    view.dispose()
  }
}
```

`inspectGLB(bytes)` keeps its existing clips-only result. The optional metadata includes the parsed glTF document, JSON and binary chunk offsets and lengths, morph names and each skin's joint names in palette order. A skin's optional `rig` comes from its checked Avatarium extras. A GLB without those extras can still play. Keep the bytes and metadata immutable while in use.

`acquireGLB(bytes, signal)` and `acquire(entry, read, signal)` share assets with matching content hashes in the same library. Keep independent actor IDs and animation times. The second argument to `new CastLibrary3D(view, idleBytes)` sets the allowance for unused source bytes. The default is zero. Release each lease once and dispose the library before the viewport.

## Read the last rendered frame

- Use `lease.asset.meshes` to select a mesh by index, name, vertex count, skin or morph list. `view.readPose('hero')` defaults to the first skinned mesh. Pass an index as the second argument for another skin.
- The returned translations, XYZW quaternions and scales are local to each parent. Translations use metres. Matrices are column-major. The sample includes world matrices, world quaternions, inverse bind matrices and the current skinning palette. World quaternions ignore parent scale. Use world matrices when transforming offsets under nonuniform scale.
- `view.readGeometry('hero', index)` returns deformed world positions, geometric vertex normals, morph indices and current weights. Reserve the per-vertex work for inspection or export.
- Samples belong to the caller. To reuse buffers pass a previous matching result as the third argument, for example `view.readPose('hero', index, sample)`. Allocate a fresh sample after changing the asset or mesh. Copy data before reuse if you need previous frames.

## Layer motion and attach a prop

Bind authored offsets with `const pose = bindPose3D(clip, binding)` from `/production`. Set `hero.localPose = pose.sampleInto(seconds, hero.localPose)` each frame. Root translation defaults to controller ownership. Pass `false` as the third argument when the clip should move the root itself. Joint offsets apply after the local quaternion and translation layer.

Use a fresh base actor for each facial sample. Choose seconds or integer frames throughout a track. The outgoing key selects linear, smooth or hold interpolation. The default uses absolute weights. Relative weights add to the animated expression. A supplied morph or joint mask suppresses unlisted targets and scales listed targets from zero to one. This lets a smile play over authored speech without overwriting the jaw.

To follow a moving head, include `{ id: 'hat', asset: hatLease.asset.id, attachedTo: { actor: 'hero', joint: 'head' } }` in the same actors array. Use the exact joint name in the sample. The prop's position, rotation and scale are local to the joint. Use a rigid prop and a directly placed parent. Remove the prop from the frame before releasing its lease.

## Keep hit timing independent of rendering

Open a packaged descriptor with `openPhysics(manifest, binding, readBytes, profileId)` from `@morvillestudios/maverick/physics`. To inspect an already authenticated JSON descriptor, call `validatePhysics(descriptor, binding, profileId)`. Both reject missing capabilities and unsupported tiers. A visual detail switch alone should leave the active physics snapshot in place.

For an explicit fallback decision, call `resolvePhysicsProfile(descriptor, binding, profileId)` from the same entry. It only follows the descriptor's fallback links after a capability or tier rejection. Inspect `result.requested`, `result.fallbacks` and `result.snapshot.profile` before activating. The profile reports its ID, budget, required features and each channel's live, baked or inactive authority. Invalid geometry and unknown profile names always fail. Keep the previous actor on failure.

Commit a validated change with `actor.switchProfile(result.snapshot, pose)` at a fixed tick boundary. Keep the current action ID and clip phase in the host. The actor preserves its root and retained live velocities. A change that would drop the active ragdoll is rejected.

```js
import { PhysicsContacts3D, contactFrame } from '@morvillestudios/maverick/production'

const hits = new PhysicsContacts3D() // one per simulation
function sampleAttack(tick, source, target, attack, poseAt) {
  return hits.step(tick, progress => {
    const frame = contactFrame(attack, progress)
    const pose = poseAt(progress, frame)
    return [
      { id: 'lead', action: attack.id, frame: source.preview(pose) },
      { id: 'target', frame: target.frame }
    ]
  }, [attack], 8)
}
```

For a 12-frame looping clip crossing frame 6, supply `{ id: 'swing-1', clipId: 'strike', frames: 12, loop: true, previousFrame: 5, frame: 7 }`. Keep these counters unwrapped through loops. Give each new action a fresh ID. Supply a pure `poseAt` function returning root, anchors and the current clip ID and wrapped frame. Use a preview for the target as well when both actors move.

Submit one increasing tick per step. The collector samples every crossed frame boundary and the requested number of uniform substeps. Fast traversal needs enough samples to cover the smallest target. This is a sampled sweep. It can miss contacts between samples. Active intervals include the start and exclude the end. Removed contacts produce one exit on the next tick. Submit an empty sample to end all contacts. Direct `queryRigHits3D` calls and `preview` leave event history and the clock unchanged. Advance the physics actors separately once per fixed tick. The game decides whether any contact deals damage.
