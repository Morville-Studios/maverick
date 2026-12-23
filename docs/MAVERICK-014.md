# Maverick 0.14.0 candidate

[Install the package](USAGE.md#before-publication) · [Verification record](engineering/tasks/MAV-146.md) · [Roadmap](SPEC-014.md)

Use the single `@morvillestudios/maverick` archive. All paths below belong to that package. Keep existing saves, scenes and the Three.js WebGL2 renderer. The [backend study](BACKENDS-014.md) explains why the defaults remain unchanged.

## Upgrade after publication

Avatarium and Cinemo stay on stable 0.13.0 until 0.14.0 is approved and published. After publication, each team runs this in its own project and keeps the resulting manifest and lockfile together.

```sh
npm install --save-exact --save-dev @morvillestudios/maverick@0.14.0
```

Both applications currently bundle Maverick at build time. If a deployment loads the package at runtime, install it as a production dependency instead. Keep the existing viewport. Import the public subpaths below from the installed package. Never copy renderer files or link the Maverick checkout.

Maverick checks the candidate in isolated consumers. Each team owns its application rollout and product tests. Use the recorded comparisons below to avoid repeating engine tests. To roll back, restore the previous manifest, lockfile, adapter and any file allowlist together, then run `npm ci`.

## Avatarium

Start with [the Avatarium handoff](AVATARIUM-014.md#host-verification-prompt). Update the viewport file allowlist and integrity manifest from the installed package, including the newly imported `render3d/actor-materials.js`. Keep the existing path restrictions.

For the first studio frame, import `prepareFrameAsync` from `@morvillestudios/maverick/render3d` and call `await prepareFrameAsync(view, frame, { signal })` once during loading. Keep the frame and its buffers stable until the promise settles. Cancel on teardown and surface unexpected errors. Continue using `view.render(frame)` for interaction. This addresses startup stalls, not ongoing input latency.

Studio skin now uses the green channel of the supplied metallic-roughness texture. Lower values give tighter highlights. Live parts use `surface: 'skin'` and `metalRough`. For GLBs, use `extras.surface` on the material and the standard `metallicRoughnessTexture`. Painted skin without this map keeps the 0.50 fallback. No host-side shader adjustment is required. See the [portrait comparison](AVATARIUM-014.md#studio-skin-roughness).

For animation sampling, import `bindPose3D` from `@morvillestudios/maverick/pose`. The existing production import remains valid. See [lean imports](LEAN-IMPORTS.md). Avatarium continues to own model creation, fitting, garment order, rigging, animation and artistic presets.

For a new hit on an already simulated character, use `rig.applyImpulse(bodyId, impulse, options)` on CharacterPhysics3D. Use the bound body ID and world-space impulse in newton seconds. Retain the original impact for entering the fall. Replaying the launch for later hits resets motion.

### Compatibility for existing garment calls

**Current ownership.** [Garment ownership and compatibility](adr/0054-garment-ownership.md) supersedes earlier garment assignments. Avatarium owns garment construction, fitting, garment-specific collision correction, cloth behavior and animation baking. Existing APIs remain available. Specialized solver work in Maverick is paused. Prioritize generic runtime physics, animation playback, material rendering and scene performance. Cinemo owns direction and film production.

For secondary motion, configure `SecondaryMesh3D` with `damping` (velocity decay per second, default 1.5) and `edgeStiffness` (fraction of isolated edge error corrected per substep, default 1). For example, 0.6 removes 60 percent of a single edge's error across all iterations. Shared vertices, pins and contacts can change the final result. Use `surfaceDensity` in kg/m² and `dragCoefficient` for air response. Vary one parameter at a time against the same checkpoint.

Create one index per surface and reuse it. Pass full resolution positions in metres, with all surfaces in the same space and obstacle faces wound outward. Each frame, update the skin before correcting the output of cage deformation.

```js
import { GarmentLayer3D } from '@morvillestudios/maverick/production'

export function bindOutfit(body, panel) {
  const skin = new GarmentLayer3D(body)
  const cloth = new GarmentLayer3D(panel)
  return {
    correct(skinPositions, deformed, normals, cage) {
      skin.update(skinPositions)
      const remaining = cloth.correct(deformed, [skin], {
        passes: 24, clearance: 0.001, selfContact: true
      })
      cage.normals(deformed, normals)
      return remaining
    },
    dispose() {
      cloth.dispose()
      skin.dispose()
    }
  }
}
```

For a dense folded mesh, try `foldRelaxation: 'local'` alongside `selfContact: true` in the call above. It smooths the immediate crease eight times before searching again and widens the patch every other pass. It changes the resulting shape. Compare the visible folds, seam offsets and unresolved count on the same input clip. Keep one strategy for the entire replay. Omit the option or use `'progressive'` to restore the default. See the [comparison](GARMENT-SHAPE-014.md#local-fold-relaxation).

Supply `positions`, triangle `indices`, optional `welds` and vertex `pins` at binding. The output is a writable Float32Array. Welded anchors stay fixed. Use `excludeSelfPairs` only for intentional overlaps, with pairs of zero-based triangle numbers from the original index buffer. Clearance controls outward correction at crossings. It does not enforce a minimum distance between every pair of nearby surfaces. Check nonzero residuals, including immovable conflicts. Supply the exact obstacle geometry you need to test. A game mesh can omit covered skin that is still present in an authoring mesh. See the [mounted hardware comparison](GARMENT-SHAPE-014.md#editor-materials-and-mounted-details). Update normals after the last correction.

For multiple layers, include already corrected inner surfaces in the next obstacle list. For the tested fitted hem, include the posed shoe for up to ten passes. If correct returns zero, the hem already clears every obstacle. Otherwise remove the shoe and allow fourteen more passes. Finally, correct the shoe against the finished hem. Review [shape measurements](GARMENT-SHAPE-014.md) before changing wardrobe order. Keep native fitting and authored attachments until the host verifies shape, motion and latency. To revert, omit selfContact and the optional exclusions and restore the previous layer order.

## Cinemo

| Where | Reuse from Maverick | Keep in Cinemo |
| --- | --- | --- |
| Cast loading | Import `prepareGLB` from `@morvillestudios/maverick/render3d`. Call `const lease = await prepareGLB(view, id, url, { signal, clips })`. Call `lease.release()` when unloading the model and `view.dispose()` on teardown. | Which actors and clips are needed, progress, retry and error presentation. |
| Blocking and lighting | Import `timedTravel3D` and `studioLights` from `@morvillestudios/maverick/cinematic`. Replace the matching crossing calculation and light setup using the [tested settings](CINEMO-014-ADAPTERS.md). | Paths, timing, camera, light placement, lens and saved look. |
| Props and effects | Pass named root nodes in `bank.render(frame, panels, { attachments })`. Use a separate `ParticleEmitter3D` from `@morvillestudios/maverick/production` per independently timed effect. Use the same attachments for capture. | Joint selection, offsets, start times, continuity and cuts. |
| Preview and delivery | Prepare the opening image during loading. Use [screen and exposure helpers](CINEMO-SCREEN-014.md) for overlays. | Playback timer, timeline, sound mix, encoding and final export. |

Studio GLBs inherit the same skin fix automatically. Keep existing camera and preview settings when opening older projects.

Start with the [Cinemo migration checklist and film results](CINEMO-014.md). Use the [adapter comparison](CINEMO-014-ADAPTERS.md) for model loading, timed crossings, light order and simultaneous attachments. Check [screen composition](CINEMO-SCREEN-014.md), [focus and materials](CINEMO-OPTICS-014.md) and [preview timing](CINEMO-PREVIEW-014.md) separately. Preserve Cinemo's direction, media clock, fonts, decoding, mixing and export. Retain each old path until its paired checks pass on the intended graphics hardware.

For exact seeks into weighted animation, [preserve the clip order](CINEMO-SCREEN-014.md#stable-clip-order-for-a-fresh-seek) when creating each actor. The same technique applies to game replays.

## Games

Use `shell.cycleShading()` for an in-game style button. The Graphics menu reflects the same choice. When holding a throwable still, `advance(seconds)` keeps the last hand target and lets its estimated velocity settle before release.

Enable [moving actor collisions](ROOM-STUDIO.md) on stacked terrain with `createRoomSimulation(room, undefined, {actorCollisions:true})`. Give actors separate starts and provide passing space in narrow corridors. Omit the option to restore legacy overlap behavior.

```js
import { ThrowableSphere3D } from '@morvillestudios/maverick/production'

const ball = new ThrowableSphere3D([0, 1, 0], {
  radius: 0.12,
  obstacles: [{
    position: [0, -0.1, 0], rotation: [0, 0, 0, 1],
    geometry: {kind: 'box', halfExtents: [5, 0.1, 5]}
  }]
})
ball.grab([0, 1, 0])
ball.advance(1 / 60, [0, 1.04, -0.1])
ball.release()
const position = ball.advance(1 / 60)
```

Use world metres, Y up, seconds and static obstacles. Supply the tracked hand position each update while held. Release estimates velocity from the hand motion. Use `release([0,0,0])` when tracking is interrupted. The game owns pickup eligibility, scoring and respawns.

In [Town Square](../examples/spatial/README.md), open Town Hall with M, A/X or the sign. Use `/xr` for createHeadset, attachXRInput and pickScene3D. Mark targets with `userData.action` and decorative pointer geometry with `userData.ignorePicking`. Pick against the whole scene to respect walls. During a session call `setLook('anime')` or `setQuality(1.25)` on the headset. Read its quality report. Compatibility uses `setQuality(1,true)`. Dispose input bindings before the headset. Check hands on a physical device because browser tracking support varies.

## Crowds with repeated GLBs

For repeated instances of a loaded asset, test the following viewport setting. It is available from the same package as animation playback.

```ts
import { createViewport, type Frame3D } from '@morvillestudios/maverick/render3d'

export async function drawCrowd(canvas: HTMLCanvasElement, bytes: ArrayBuffer, scene: Frame3D) {
  const view = createViewport(canvas, { studio: true, shareActorMaterials: true })
  try {
    view.resize(1920, 1080, 1)
    await view.loadGLB('guest', bytes)
    view.render({ ...scene, actors: [
      { id: 'left', asset: 'guest', position: [-1, 0, 0] },
      { id: 'right', asset: 'guest', position: [1, 0, 0] }
    ] })
    return view
  } catch (error) {
    view.dispose()
    throw error
  }
}
```

Keep the returned viewport for subsequent draws. Call view.dispose() when done. mountViewport accepts the same option. Each actor still has its own rig, morphs and animation time. A named color override switches the affected mesh to a private material. Remove it to resume sharing. The viewport retains the private variant for subsequent changes until that actor is removed.

Sharing applies to eligible opaque, depth-writing standard materials with the same source within one GLB. Material arrays, transparent layers, physical materials and studio hair fringes stay private. Omit the option to keep the original draw order. Check overlapping surfaces at equal depth against the original images before enabling it on a saved scene. It does not reduce the draw count. See the [crowd measurements](benchmarks/production-014.md).

## Preparing the first visible 3D frame

Use this when the first camera and model are known and the host can show a loading cover. Register models, set the final viewport size and supply the actual light and material settings first.

```ts
import { prepareFrameAsync, type Frame3D, type Viewport3D } from '@morvillestudios/maverick/render3d'

export async function showFirstFrame(
  view: Viewport3D, frame: Frame3D, cover: HTMLElement, signal: AbortSignal
) {
  const stats = await prepareFrameAsync(view, frame, { signal })
  signal.throwIfAborted()
  cover.hidden = true
  return stats
}
```

Wait for the promise before advancing animation or mutating the supplied arrays. It resolves after submission of the first frame. Display presentation remains browser controlled. Abort when navigating away. A newer draw, size change, unload, disposal or lost context supersedes the pending frame. On failure leave the cover visible and offer retry after the viewport becomes ready again. Shader errors retain their diagnostic messages.

A driver without parallel shader compilation may block on first use. Changing materials, textures, shadows or passes can require later work. For a directed camera bank use [its own preparation option](CINEMO-PREVIEW-014.md). Existing synchronous prepareFrame and regular render calls remain available.

## Measuring camera draws

Read `draws` and `triangles` from each `bank.render(frame, panels)` result. The counters include every camera panel and its postprocessing for that call. Reusing an immutable frame can skip scene evaluation. Drawing two panels still costs two views. A full-screen effect adds work even if the underlying geometry stays unchanged.

For example, in the single-box browser test a plain view took one draw, two plain panels took two draws and one anime view took two draws. The counts agreed with `FrameProfiler3D`. Keep the number of rendered instances, draw calls, CPU submission time and browser frame intervals separate when comparing crowded scenes.
