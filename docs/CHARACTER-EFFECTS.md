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
