# Character effects

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

Open Office and click **Outfit** or press **V** while walking. The same actor cycles through a coral scarf, a braid and an amber shirt. Drag with the right mouse button and scroll to see the cloth move. Switching preserves the character's position, motion clock and controls.

## Fitted variants

Avatarium prepares fitted models. The host validates the asset build, binding and mesh coverage, then loads the models into the viewport. Use the returned asset descriptions and the verified binding ID to change a character's outfit while keeping playback time.

```js
import {swapWardrobe3D} from '@morvillestudios/maverick/production'

const coat = swapWardrobe3D(actor,
  {binding: oldBinding, info: currentAsset},
  {binding: newBinding, info: coatAsset})
```

Submit the returned actor in the next frame. A mismatched binding, missing joint, current animation, morph or invalid color override throws before changing the original. The wardrobe helper checks names and supplied binding identity. Asset hashes, the fit of the garment and matching skeleton proportions are responsibilities of asset preparation. Office uses one existing model with a changing top color and an additional moving attachment.

## Live motion and recorded playback

```js
import {Wearable3D} from '@morvillestudios/maverick/production'

const scarf = new Wearable3D({
  id: 'runner-scarf', kind: 'cloth', width: .12, color: 0xff492c,
  points: [[0,1.45,0],[0,1.33,0],[0,1.21,0],[0,1.09,0]]
})
const frame = scarf.step({pin:[.01,1.45,0], wind:[2,0,1]})
const pieces = scarf.nodes()
```

Advance once per fixed tick at 60 Hz by default. Positions are in world metres. Wind is acceleration in metres per second squared. Use a unique ID per item. Supply a live pin position and nearby body shapes in `colliders`. Append the returned pieces to the 3D scene or use the returned positions for custom geometry. A wearable models one chain of 2–64 points. For a cloth panel use `SecondaryMesh3D`.

For an offline take, stream inputs to `scarf.record(inputs)` and save the yielded frames. Use `scarf.seek(savedFrame)` followed by `scarf.nodes()` when displaying a recorded tick. Skip the live step at that tick. Restore only frames from the same item and configuration. The next live step resumes with the saved velocities. Call `scarf.dispose()` on removal.

## Nearby collisions and crowd cost

Pass up to 256 nearby `BoundShape3D` objects as the third argument to `CharacterPhysics3D.step(pose, wind, nearby)`. They can represent static boxes, spheres, capsules and snapshots of another character. The solver moves the active bodies and leaves those snapshots unchanged. Touching surfaces do not push. Collision masks and role exclusions apply. This is discrete collision detection, so high speed motion can still pass through a thin wall between samples.

Set `instanceBudget` and `spriteBudget` on `CrowdDirector3D` to cap rendered actors and fallback images per view. These are separate from the existing animation and physics budgets. Excess actors appear in `deferred`. Leaving the new limits unset preserves previous behavior. The 2,000-actor unit test verifies submission counts. Frame rates depend on assets and hardware.

## Stream a fitted model in 0.12.0

Use `CharacterStream3D` when several complete GLB files represent the same character. The host supplies a trusted version 1 `avatarium.glb-build` with project ID, revision and entries. Each member and detail tier must identify one GLB by filename, byte count, SHA-256, rig profile, rig version and clips with durations in seconds. Maverick checks the selected file against this build before decoding it. Avatarium owns model creation, fit and the geometry inside each file.

The following excerpt expects a mounted `view`, a pinned `build`, a `read(file, signal)` function returning a promise for an ArrayBuffer and an animation clock in seconds. The example files have members named coat and vest with the same rig and a walk clip.

```js
import { CastLibrary3D, CharacterStream3D } from '@morvillestudios/maverick/production'

const library = new CastLibrary3D(view, 32 * 1024 * 1024)
const character = {
  version: 1, projectId: 'festival', revision: 'take-2', character: 'lead',
  rigProfile: 'human', rigVersion: 1, coverage: ['torso'],
  sockets: { bag: 'LeftHand' }, morphs: ['mouthOpen'],
  variants: ['coat', 'vest'].map(member => ({
    member,
    tiers: [{ lod: 'gameplay', from: 0 }, { lod: 'crowd', from: 12 }],
    layers: [
      { id: member, slot: 'top', layer: 0, covers: ['torso'] },
      { id: 'satchel', slot: 'prop', layer: 0, covers: [], socket: 'bag' }
    ]
  }))
}
const lead = new CharacterStream3D(library, character, build, read, 'lead-instance')
const pose = () => ({ motion: { clip: 'walk', seconds: clock.seconds, loop: true } })
let actor = await lead.switchTo('coat', 'gameplay', pose)
async function changeOutfit(member, distance) {
  const tier = lead.detail(member, distance, 1)
  if (tier !== lead.lod || member !== lead.member) {
    actor = await lead.switchTo(member, tier, pose)
  }
}
```

Call the switch on a change of outfit or tier, never on every draw. With the one-metre margin above, the current gameplay model changes to crowd at 13 metres and returns below 11. Keep advancing the old actor from the host clock until the replacement resolves. The callback samples the current pose after loading. Submit the returned actor in the next frame. A later request cancels an earlier one. Catch cancellation separately from integrity or compatibility failures and keep the current actor if a switch rejects.

Use `fixed: true` with a single variant for a fixed outfit. Each slot and layer pair must be unique. A layer can list incompatible IDs in `conflicts`, for example when a helmet requires a different hairstyle. Every required coverage region must be declared by a layer. Optional variant `materials`, character `morphs` and socket joint names must exist on the decoded asset. These checks use exported metadata. Visual verification of seams and skin coverage remains an authoring check.

Share one library per view. Its idle budget measures source bytes, not GPU memory. Give every actor its own stream. Call `lead.dispose()` when removing the actor, then `library.dispose()` after the last actor and before disposing the view.

## Play expressions and synchronize contact

`facialTrack3D` binds host-provided names to model morphs and joint offsets. It can play captured weights, speech shapes, eye movements and blinks. Compile after loading a model and rebind after changing its asset ID. The names below must exist on the selected model.

```js
import { facialTrack3D, alignInteraction3D } from '@morvillestudios/maverick/production'

const speak = facialTrack3D(lead.asset, [{
  name: 'aa',
  keys: [{ frame: 0, weight: 0 }, { frame: 3, weight: 1 }, { frame: 6, weight: 0 }],
  morphs: { mouthOpen: 0.8 }, joints: { Jaw: [0.15, 0, 0] }
}])
const speaking = speak(actor, 3)
const [a, b] = alignInteraction3D(
  { actor: speaking, anchor: leftHandWorld },
  { actor: partner, anchor: rightHandWorld },
  1, 0.5
)
```

Sample each actor from its original body pose at an absolute output frame. Weights interpolate linearly and drop to zero outside each channel. Morph contributions add before clamping to the range −1 to 1. Joint contributions use local radians in channel order. Input mappings remain in the host.

Use fresh hand positions in world metres for each sample. Progress from zero to one moves the two roots smoothly until the supplied contacts meet. The last argument sets the fraction moved by the first actor. Zero keeps the first actor fixed. This visual correction leaves simulation, clip clocks and collision decisions with the host. Use `solveLimb3D` for constrained limb placement.
