# Character playback in 0.17.0

Use clips, skeletons and baked channels exported with the asset. Maverick samples the motion. The host chooses actions and cue timing.

## Move and gesture independently

Use the original AssetInfo from the viewport's loadGLB call. The names here represent a game's own asset. Define bindings once per loaded asset. Each actor uses a separate clock.

```ts
import {bindLocomotion3D, bindLoadedMotion3D} from '@morvillestudios/maverick/production'
import type {Actor3D, AssetInfo} from '@morvillestudios/maverick/render3d'

export function player(info: AssetInfo) {
  const gait = bindLocomotion3D(info, 'idle', [
    {speed: 2, forward:'walk', back:'reverse', left:'stepL', right:'stepR'},
    {speed: 5, forward:'run', back:'reverse', left:'stepL', right:'stepR'}
  ])
  return (right: number, forward: number, cycles: number, gesture: number): Actor3D => ({
    id:'player', asset:info.id, ...gait.sample(right, forward, cycles),
    clipLayers:[{clip:'wave', seconds:gesture, loop:false, mask:{shoulder:0.5, elbow:1}}],
    bakedJoints:['hair']
  })
}
```

Supply local right and forward speeds in metres per second and cumulative stride cycles. Each clip shares normalized phase even across different durations. The binder also ships through /pose. Clips used here should be in place with corresponding footfalls. Use CharacterAnimator3D for simple idle, walk, run and jump transitions.

The mask replaces only authored rotation, translation or scale channels on named joints. The final weight is the joint's weight multiplied by the layer's optional weight. Root joints, unknown names and conflicting writers reject the frame before the actors change. Keep morph controls separate. Read the pose or use attachedTo as usual. Omit clipLayers for legacy playback.

## Extract travel or play events

```ts
export function walking(info: AssetInfo) {
  const walk = bindLoadedMotion3D(info, {
    clip:'walkForward', root:'hips', events:[{name:'footstep', time:0.25}]
  })
  const cursor = walk.cursor()
  return {tick:cursor.advance, seek:cursor.seek, sample:walk.sample}
}
```

Pass absolute seconds to tick once per simulation step. Apply the returned delta in the root parent's coordinate system, transformed once to world units by the character controller. Spread sample(seconds) into the actor to remove the local root travel. Omit root when the controller already owns translation. Repeated camera samples never emit events. Seek before rewinding. Rebind after replacing or unloading the asset.

## Place a foot on terrain

From /production call plantFoot3D(view.readPose('player'), {hip:'hipL', knee:'kneeL', ankle:'ankleL', pole:[0,1,1], contact:[0,0.2,0], normal:[0,1,0], clearance:0.08}). Feed the world-space contact and normal from the terrain or collision query. The pole is a world point in front of the knee. Set soleAxis if local +Y does not point away from the sole. Use weight to release a swinging foot. Apply result.jointOffsets on the same base pose. Never feed back the corrected pose. The returned error reports unreachable contact distance in metres. Do not correct baked legs or assign those joints to a clip layer.
