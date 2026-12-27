# Maverick 1.1.0 developer guide

[Avatarium rendering and recovery](benchmarks/avatarium11.md) covers close-up shadow settings, retained clip metadata, WebGPU iris brightness and authored cel contrast.

[Device Score](DEVICE-SCORE.md) adds optional PC and headset tests to GameShell. Existing games need no changes. Use the production and XR exports for custom launchers.

After publication install `npm install --save-exact @morvillestudios/maverick@1.1.0`. For pre-release work use the [local archive](USAGE.md#before-publication). Keep existing 1.0 game APIs and direct GLB paths. Everything below is optional. Existing saves stay in their existing namespaces.

[Post-publication adoption prompts for Avatarium, Cinemo and Maverick IDE](ADOPTION-110.md)

## Character rendering

Start with [the material guide](CHARACTER-RENDERING.md), [per-actor budgets](CHARACTER-QUALITY.md) and [first-frame preparation](CHARACTER-PREPARATION.md). Existing GLBs remain valid.

## Cinematic runtime and character interactions

Use the [nine integration recipes](CINEMO-11.md) for two-surface contact, multi-limb constraints, grips, prop attachments, video snapshots, context recovery, shadow batching, signed support coordinates and indirect lighting. Keep shot decisions in Cinemo and authored poses in Avatarium.

## Choose an approach

| Game situation | Use | How to check |
| --- | --- | --- |
| A game with many stages | [GameAssetDelivery](BROWSER-ASSET-DELIVERY.md) and LoadingSession | On a cold visit inspect the Network tab for the start scene. Repeat a stage and change one file. Check that the new revision replaces just that file. |
| Three save slots, checkpoint mode or hardcore | [SaveManager.slots and createSaveMenu](SAVES-AND-MENUS.md) | Restore after a browser restart. Try a fourth slot and try to save in hardcore mode from custom UI. |
| Several copies of a character | One CastLibrary3D per viewport with independent CharacterStream3D instances | Count one transfer per shared asset. Try different motions and release one actor. |
| Limited graphics hardware | Use an authored device export. Set a byte and triangle budget before choosing detail. | Start [Town Square](https://maverick.morvillestudios.com/town/) and open VR controls & fit. Compare original models reloads the full version. |
| Static third-party prop without authored detail | [StaticDetailCache3D](STATIC-DETAIL.md) in a dedicated worker | Check cold and warm loads and compare silhouettes. Preserve the original on failure. |

## Stream an authored character

Use a trusted, versioned Avatarium glb-build manifest. Match the expected project, revision and member supplied by your game. Device profiles are export recommendations. Select the appropriate pack for the target device. Unknown hardware defaults to the cheapest available compatible tier. The app decides its memory and transfer limits. For third-party or older assets without this metadata, keep using prepareGLB or CastLibrary3D.acquireGLB.

```js
import { GameAssetDelivery } from '@morvillestudios/maverick'
import { CastLibrary3D, CharacterStream3D, deviceCharacter3D, chooseCharacter3D }
  from '@morvillestudios/maverick/production'

// build is the verified JSON manifest. Share library and delivery across actors.
const delivery = new GameAssetDelivery({gameId: 'town', currentVersion: '1.1.0'})
const library = new CastLibrary3D(view)
const pack = deviceCharacter3D(build, projectId, revision, member)
const stream = new CharacterStream3D(library, pack.manifest, build, async (file, signal) => {
  const entry = pack.costs.find(item => item.file === file)
  return (await delivery.readAsset({url: './tiers/' + file, sha256: entry.sha256}, signal)).buffer
}, 'walker-1')
const choice = chooseCharacter3D(pack, {
  device: 'pico4', visible: 3, preference: 'auto',
  transferBytes: 7 * 1024 ** 2, residentBytes: 40 * 1024 ** 2, triangles: 360000
})
if (choice.entry) {
  const actor = await stream.switchTo(member, choice.entry.lod, latestPose, signal)
  show(actor)
} else {
  console.info(choice.reason)
}
```

Provide the viewport, a function returning the latest game pose, an AbortSignal and your scene's show function. See [Town's working implementation](../examples/spatial/town/celia.js). The GLB hash identifies shared bytes. The library verifies clip compatibility, and the stream checks rig, sockets, materials and morphs before replacing its prior lease. Validate companion descriptors with validatePhysics from /physics and their exported binding before use. Keep the same game ID, attachments, collision body and events when replacing only the visual asset.

For subsequent choices pass current, projected and visible. Obtain projected from stream.detailForViews using both eyes or all active cameras. Use projectedDetail3D to skip invisible actors. Supply descending pixel thresholds with margins and a separate distance margin. Schedule transfers outside drawing. Abort when the view changes, leave the previous model visible on failure, and dispose each stream before its shared library. The shell profile and render resolution are independent. Use physical display dimensions for level selection. Performance favors the cheapest level, Balanced and Auto follow the export and visible size, Quality may start at gameplay. Manual permits developer choices. An explicit override must fit or returns a reason. Cinematic always requires an explicit request.

The estimated overlap includes both resident tiers during a swap. Reserve unrelated assets and graphics buffers separately. Transfer limits bound a single GLB request, including its embedded textures. Use readAsset with separate hashes for independently served textures. Use FrameProfiler3D to check actual draw counts, timing and resource estimates on target hardware. Do not infer GPU memory or frame rate from a GLB file size.

### Reduce scenery draw calls

Use `batchScenery3D(group)` from /production for a small group of stationary decorations. Town groups the buildings on each street separately. Build props with the same geometry and material objects. Call once after placing them. The return value reports instances and batches. Its dispose method restores the original children and releases the instance buffers. Keep individual interaction targets, named objects, animated meshes, custom shader hooks and moving objects outside the group. Each group shares visibility bounds, so avoid grouping an entire world. The [Town source](../examples/spatial/town/square.js) shows what stays separate.

For repeated compatible actors enable batchActorSkins and cacheActorPoses when creating the view. [Measurement and exclusions](../packages/render3d/README.md). Use poseTime3D only for distant visual sampling. Pass true for interactions and returning actors. Keep gameplay, baked motion ownership and collision on the original clock. Follow [PICO qualification](../examples/spatial/town/PICO-4.md) before claiming standalone headset performance.
