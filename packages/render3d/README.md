# @maverick/render3d

Experimental private ESM package, 0.1.0-alpha.3. Three.js 0.180.0 powers the WebGL2 adapter. A standalone consumer supplies a dedicated canvas and a scene. The package starts no scheduler and imports no Maverick game or IDE code. The root 2D package remains separate.

## Try the viewport

Run the following from Maverick's root with Node 22. Build the root once for the optional Game demo. The standalone page needs only the renderer build.

```powershell
npm run build
Set-Location packages/render3d
npm ci --ignore-scripts
npm test
node server.mjs
```

Open [the standalone viewport](http://127.0.0.1:8123/) or [the Game HUD](http://127.0.0.1:8123/?game). Scrub the same 240-frame motion in either view. Toggle shadows and compare perspective, which shrinks distant objects, with orthographic projection, which preserves their apparent size. Stop the local server with Ctrl+C. Set PORT to select another port.

## Animated Avatarium actors

Build Maverick and the renderer as above. From the repository root, regenerate the same local fixtures as 3D-0 using a trusted Avatarium checkout. The generator imports code from that checkout. The model files remain ignored.

```powershell
node tools/benchmarks/3d-0/fixtures.mjs D:/adoni/repos/modeler
Set-Location packages/render3d
npm run test:actors
node server.mjs
```

Open [both characters](http://127.0.0.1:8123/?cast=both) or [the game HUD](http://127.0.0.1:8123/?game&cast=both). Select a character, scrub the timeline, overlay the skeleton or inspect the rest pose. The slider interpolates between walk and run, matching stride phase across different clip durations. The slider preserves the current phase as cadence changes. The demo loops a ten-second timeline.

## Use from a separate application

Run `npm pack` after building this directory, then install the resulting local tarball in the consuming project. The tarball contains the renderer and declarations. A bundler resolves its pinned Three.js dependency. The following browser TypeScript example assumes a dedicated canvas.

```ts
import { createViewport, type Sample } from '@maverick/render3d'

const view = createViewport(document.querySelector('canvas')!)
view.resize(960, 540, 1)
const sceneAt: Sample = seconds => ({
  camera: { kind: 'perspective', position: [0, 1, 4], target: [0, 0, 0], fov: 0.7 },
  sun: { position: [3, 6, 3], intensity: 3, shadows: true },
  nodes: [
    { id: 'turntable', shape: 'group', rotation: [0, seconds, 0] },
    { id: 'subject', parent: 'turntable', shape: 'box', color: 0x60c4c8 },
    { id: 'floor', shape: 'box', position: [0, -0.55, 0], scale: [4, 0.1, 4] }
  ]
})
view.sample(120 / 24, sceneAt)

// Load once, then submit actor snapshots from an editor, game or timeline.
async function preview(bytes: ArrayBuffer, signal: AbortSignal) {
  const asset = await view.loadGLB('rowan', bytes, signal)
  const phase = 0.25
  const time = (name: string) => phase * asset.clips.find(c => c.name === name)!.duration
  view.render({
    ...sceneAt(0),
    nodes: [],
    camera: { kind: 'perspective', position: [0, 1, 4], target: [0, 1, 0], fov: .6 },
    actors: [{
      id: 'lead', asset: asset.id, showSkeleton: true,
      motion: { clip: 'walk', seconds: time('walk') },
      blend: { clip: 'run', seconds: time('run'), weight: .4 }
    }]
  })
  return view.joints('lead')
}
// When the host closes the viewport, call view.dispose().
```

- **Avatarium** can call `view.render(frame)` on edits and use `view.sample(seconds, sceneAt)` for playback. Keep IDs stable to reuse materials. Use a ResizeObserver on the host container and call resize with CSS dimensions and device pixel ratio. Disconnect it on exit. The current viewer remains the reference until model loading and visual checks land.
- **Cinemo** can request any frame in any order. Pass frame index times frame-rate denominator divided by numerator. Use pixel ratio 1 and the intended output size. The host must supply deterministic scene data. A sample draws synchronously to a canvas. Export, encoding and audio synchronization remain future work.
- **Maverick** can create the view in onReady, advance simulation in onUpdate, submit one scene in onDraw and dispose in onDisengaged. See [demo.html](demo.html) for the complete two-canvas example. One clock drives the scene and 2D HUD. Give pointer input to one surface. Avoid sharing the WebGL2 canvas with GameViewport.

## Scene and lifetime

Each frame replaces the full node list. Parent links can appear in any order. Use right-handed metre units, +Y up, local XYZ Euler angles in radians and positive scale. Unit boxes and unit-diameter spheres use sRGB hex colors, roughness and metalness in [0,1]. Set castShadow and receiveShadow per mesh. Directional light points toward the origin with a fixed studio shadow volume. Camera fov is vertical radians, orthographic height is in metres, and clipping defaults to 0.05–500 m.

Invalid hierarchy, transform and projection values raise RangeError before scene mutation. ViewportError codes include surface-busy, webgl2-unavailable and disposed. Resize to zero suspends draws. A lost WebGL context releases stale resources and resumes on the next host draw after restoration. If restoration never arrives, show a fallback and replace the canvas. Calling dispose twice is safe. The host retains its canvas. Draw and triangle counters describe the main pass. Geometry and texture counts are renderer counters, separate from process memory.

## GLB ownership and sampling

Use trusted, single-scene, embedded GLB 2 files with dense accessors, PNG or JPEG textures and no required extensions. External resources, compression, sparse accessors and general-purpose glTF validation are outside this profile. The host owns fetch and supplies the bytes and optional AbortSignal. Duplicate asset IDs and invalid files reject with AssetError and the asset ID. Cancellation rejects with AbortError. In-flight decoding can finish before cancellation is observed. Late results are discarded. Context loss cancels pending imports and retains the CPU sources of completed assets for redraw.

Each actor ID owns a pose, transform and cloned materials. Multiple instances can share the same asset's geometry, textures and clips. Use colors keyed by material name for individual sRGB overrides. Remove an actor from the next snapshot to release its instance. Call view.unloadGLB(id) to remove all its instances and release the source. Viewport disposal releases everything. Omit motion for rest pose. Times wrap by default or clamp with loop set to false. Blend a second distinct clip with a weight from 0 to 1. The host supplies timing and fade curves. No locomotion extraction, retargeting, collision solving or audio clock is implied. Joints reports world positions by bone name after rendering.

The actor checks use the source bind translations for these identity-rotation fixtures and the Three.js joint samples from 3D-0 at 0, 137, 310 and 510 ms. They compare 640 × 640 renders against both archived Three.js PNGs, then exercise independent actors, intermediate blends, context loss and 50 reloads. Run the actor suite separately from the fixture-free browser smoke test.

## Live authoring input

Avatarium uses the optional Frame3D.live input for its evaluated character. Pass the dressed mesh parts with typed arrays in bind space and a packed palette of column-major world times inverse-bind matrices. The host owns all arrays and ImageBitmaps. Replace the parts list when topology, materials, UVs, weights or image references change. Positions and normals may change in place. Omit changed to upload all or provide the indices that changed. Optional segments contain pairs of XYZ endpoints. Stop sending live to release its resources. The GLB loader remains the separate export verification path.

## 3D-3B studio materials

Use `createViewport(canvas, {studio:true})` for character work or open the demo with `?cast=both&studio`. For Avatarium lighting use ambient 1, background 0x1c212b and a shadowed sun at [3.3,5.1,2.7] with intensity 1.88. Leave studio unset to retain the default game response. Box and sphere materials stay standard.

Set SkinPart.surface or glTF material extras.surface to skin, eye, hair, oral, fabric or standard. Legacy Avatarium names provide a fallback. Masked hair uses an opaque core and a second translucent draw per part. The host supplies tinted iris images and linear color factors. A GLB retains its standard PBR inputs. Other viewers choose their own lighting. Verify shader hooks after Three upgrades with npm run test:actors and Avatarium check-materials.mjs.

## Scope and verification

Run `npm run test:browser` after both packages are built. The runner uses Edge on Windows or an EDGE executable override. It writes isolated profiles and screenshots to .artifacts. It tests actual pixels, clock control, projection, lighting, contact shadows, loss and restoration, 50 remounts and the real Game HUD. Run `npm run typecheck` for declaration input checks. No public release or root API migration. Avatarium editor integration remains a separate milestone.
