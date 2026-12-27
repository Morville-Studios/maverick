# Maverick unified rendering

Maverick 0.11.0 includes all rendering APIs in @morvillestudios/maverick. The optional `/production` entry includes ParticleEmitter3D, mountParticleEditor3D, WaterSurface3D, Breakable3D, Wearable3D, swapWardrobe3D, terrain and crowd controls. Use `/cinematic` for captureSequence, per-camera rim lighting and shadow settings. These additions require no changes to existing scenes.

Three.js 0.180.0 powers 2D, isometric and 3D rendering. The ESM entry @morvillestudios/maverick/render3d also supports standalone apps that supply a canvas or host element and manage their own clock. This directory is a private compiler workspace. Build and pack from the repository root.

Use AssetError from /render3d to identify GLB failures by assetId. For optional rig physics, validate the descriptor with @morvillestudios/maverick/physics and pass the resulting snapshot to CharacterPhysics3D from /production.

Import attachXRInput from /xr to combine pinch, select and squeeze, handle tracking loss and turn once per stick deflection. Attach before starting the headset, call update() after tracking each frame and dispose before closing the session.

## Repeated walkers and headset shadows in 1.1.0

For several walkers sharing a GLB, use one asset ID per model and detail level. Give each actor its own ID, transform and clip time.

```js
import {createViewport} from '@morvillestudios/maverick/render3d'
const view = createViewport(canvas, {cacheActorPoses: true, batchActorSkins: true})
await view.loadGLB('walker', bytes)
```

Batching groups compatible opaque skins. Transparent surfaces keep their draw order. Single actors, coincident roots, unsupported rigs and passes that update shadows use the original meshes. Different assets or detail levels form separate groups. Check `FrameProfiler3D.latest()?.actorBatches` after a measured frame for actual submissions and fallback reasons.

The WebGL2 headset draws the shadow map once per tracked frame and reuses it for the other eye. This preserves separate eye projections, resolution and refraction. After `headset.prepare(frame, space)` succeeds, read `headset.views` for each eye's projection and transform in that frame. It is empty on tracking loss or stop.

Run `node packages/render3d/test/browser.mjs --render-suite=celia11` from the repository root after building. The isolated 1.1.0 renderer passed these desktop Edge WebGL2 comparisons with zero changed pixel values across both views.

| Celia v21 scene | Draws before | Draws after |
|---|---:|---:|
| One walker, shadows off | 86 | 86 |
| Six walkers, shadows off | 516 | 96 |
| One distant walker, floor and shadows | 136 | 113 |
| Six distant walkers, floor and shadows | 786 | 443 |

The unshadowed comparison covered all four Town exports at three clip times with unchanged triangle counts. The shadow comparison used the headset stereo submission helper at two clip times, comparing separate shadow updates against reuse with batching. These measurements cover draw submissions only. Original PICO 4 timing, clarity and comfort still require physical testing.

## Cel shading for painted models

For cinematic and headset cel views, use `createViewport(canvas, { authoredCel: true })` from `@morvillestudios/maverick/render3d`. The toon pass keeps the original mesh vertex colors, opacity and depth-write settings. Omit the option to reproduce earlier projects. In [Camera Study](../../examples/spatial/README.md), choose Celia Leung and inspect the hair and eyes with Cel reaction enabled. This option does not change the animation or asset.

## Anime scenes

Pass a perspective camera with `look: 'anime'` to the cinematic camera bank in games or film previews. The shader paints scene geometry and actors together. Changes stay local to each camera.

```js
import {createCameraBank} from '@morvillestudios/maverick/cinematic'
const bank = createCameraBank(view)
const shot = { ...frame.camera, id: 'paint', rect: [0,0,1,1], look: 'anime',
  settings: {bands: 4, ink: 0.85, inkWidth: 1.5, brush: 0.35,
    inkColor: 0x19152c, shadowTint: 0x8785d9} }
bank.render(frame, [shot])
// Dispose when leaving the scene.
bank.dispose()
```

Use 2–8 integer bands, 0–5 pixel ink width, 0–1 ink strength and brush intensity, and 24-bit RGB colors. Set brush to zero for crisp flat color. Depth, normals, IDs and motion outputs remain independent of the painted finish.

## Optional production tools

Use the production entry for room simulation, Avatarium cast leases, sparse facial poses, retargeting, character physics, terrain routing and crowd budgets.

```js
import { starterRoom, createRoomSimulation } from '@morvillestudios/maverick/production'

const game = createRoomSimulation(starterRoom())
game.step() // one 60 Hz simulation tick
view.render(game.frame()) // reuse the mounted viewport
```

For an authored room, fetch its JSON and await prepareRoom(view, room, readByHash, signal) before drawing. The reader returns embedded GLB bytes as an ArrayBuffer. Call the returned release() on teardown. Use secure contexts for SHA-256 verification. See [cast integration](https://github.com/Morville-Studios/maverick/blob/master/docs/ROOM-STUDIO.md) and [Room Studio](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/ROOM-STUDIO.md). Avatarium supplies fitted variants. The renderer samples models and consumes prepared simulation data.

## Avatarium stage integration

Use `mountViewport(host, { studio: true })` on a sized HTML element. The return value implements the existing viewport API and exposes its owned `canvas` for pointer controls and capture. The initial size uses the host client dimensions and window pixel ratio. Call `resize(cssWidth, cssHeight, devicePixelRatio)` on later changes. Zero size suspends rendering. After context restoration resubmit the current snapshot. The host owns playback, input listeners and resize observation. Remove those listeners and call `dispose()` on teardown. A second mount on a live host throws `surface-busy`. The existing `createViewport(canvas)` leaves canvas ownership with the caller.

Supply one `live` skin or a `liveGroups` array in stable wardrobe order. Each group has shared parts, fit settings and materials. Its base palette defines joint count. Omit `instances` for the original single pose. An empty array draws no actors. Each instance supplies a column-major 16-float model matrix and a palette matching the base palette length, both Float32Array. Use rigid transforms or uniform scale and keep actor placement out of the joint palette. Use separate groups for different meshes, textures or outfits. Group diagnostic segments are already in world coordinates. Omit unused groups to release resources.

Set the group style to `material` (default), `cel` or `clay` and optionally enable `grayscale`. These switches affect live meshes, including feathered hair, and leave the exported GLB and editor data intact. Instance rows use four texture pixels per matrix including the model matrix. Both actor count and row width must fit the device texture limit. Verify actual editor appearance and frame rate separately.

## Try the viewport

Run the following from Maverick's root with Node 20.19 or later on the Node 20 line, or Node 22.12 or later. The root build compiles the rendering workspace.

```powershell
npm ci
npm run build
Set-Location packages/render3d
npm test
node server.mjs
```

Open [the standalone viewport](http://127.0.0.1:8123/) or [the Game HUD](http://127.0.0.1:8123/?game). Scrub the same 240-frame motion in either view. Toggle shadows and compare perspective, which shrinks distant objects, with orthographic projection, which preserves their apparent size. Stop the local server with Ctrl+C. Set PORT to select another port.

## Animated Avatarium actors

Build Maverick as above. The repository demo reads the two character models from docs/tutorial/office. Run these checks from the Maverick repository root.

```powershell
Set-Location packages/render3d
npm run test:actors
node server.mjs
```

Open [both characters](http://127.0.0.1:8123/?cast=both) or [the game HUD](http://127.0.0.1:8123/?game&cast=both). Select a character, scrub the timeline, overlay the skeleton or inspect the rest pose. The slider interpolates between walk and run, matching stride phase across different clip durations. The slider preserves the current phase as cadence changes. The demo loops a ten-second timeline.

For player-controlled movement and several independently animated characters, open [the office demo](http://127.0.0.1:8123/office). See [the example instructions](../../examples/office3d/README.md).

## Use from a separate application

Run `npm pack` after building at the repository root, then install the resulting local tarball in the consuming project. The tarball contains the renderer and declarations. A bundler resolves its pinned Three.js dependency. The following browser TypeScript example assumes a dedicated canvas.

```ts
import { createViewport, type Sample } from '@morvillestudios/maverick/render3d'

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
- **Maverick games** use game.Viewport.Three to prepare models after mounting. Submit game.Viewport.draw3D(frame) inside onDraw, then draw the HUD. One clock, canvas and WebGL2 context present both layers. Game unmount releases the shared view.

## 3D character controller and animation

`CharacterController3D` advances a bottom-centred upright character against host-provided world-space axis-aligned boxes. Call `step(dt, input, obstacles)` on the game's fixed update, with `dt` in seconds (at most 0.25); the returned state has position, heading, velocity, grounded, moving and running. The controller normalizes diagonal movement, sweeps against obstacles, slides along walls, applies gravity, and permits an edge-triggered jump only when grounded. Configure radius, height, walk/run speed, gravity and jump speed in the constructor. Supply updated obstacle boxes on each step for moving characters; the controller does not move those obstacles or resolve initial overlaps. Spawn outside colliders, and make the ground a box. This is an upright box controller, not a rigid-body solver: slopes, steps, pushing, rotating colliders and collision callbacks are not supported.

`CharacterAnimator3D` maps grounded/moving/running state to supplied idle, walk, run and jump clip names. Its host-clocked `step(dt, state)` returns weighted `motions` for an actor. Interrupted transitions retain the current weights; jump is sampled once and clamps. The renderer also retains its existing `motion`/`blend` API, and accepts the new `motions` array separately when weights sum to one. Assets must provide the named clips and animation root motion must not duplicate controller travel. See [Maverick Office](../../examples/office3d/) for a working integration.

## Character sight and facing

Use the character’s world heading, in radians from +Z toward +X. The view angle is the entire horizontal cone. Supply world positions at the height you want to check. The interaction range is in metres. Omit the two participants from the obstacle boxes. Touching a blocking box counts as obstructed.

```ts
import { canSeeCharacter3D, headingTo3D } from '@morvillestudios/maverick/render3d'

const hero = { x: 0, y: 0.8, z: 0, heading: 0 }
const worker = { x: 0.3, y: 0.8, z: 1, heading: 0 }
const canTalk = canSeeCharacter3D(hero, worker, 1.5, Math.PI / 2, [])
if (canTalk) {
  // Use these angles for the conversation pose after the player chooses Talk.
  const heroYaw = headingTo3D(hero, worker)
  const workerYaw = headingTo3D(worker, hero)
}
```

[Office](../../examples/office3d/simulation.mjs) uses this query for both the prompt and interaction. It preserves navigation headings while displaying the conversation pose.

## Flat-ground NPC navigation

`NavigationGrid3D` builds an A* search grid over a rectangular X/Z area, using supplied axis-aligned boxes and character radius/height as clearance. It finds paths around solid obstacles without cutting corners and returns an empty path for unreachable or invalid destinations. `NavigationAgent3D` owns a goal and follows it using a `CharacterController3D` with matching dimensions. On each fixed step, supply the current boxes for other characters or temporary obstacles. An obstructed agent replans, approaches an occupied destination and retries, or reports `blocked`; it reports `arrived` only at the requested destination. `setGoal(undefined)` stops navigation. The caller chooses destinations and supplies changed obstacles; this is not a navmesh, moving-platform, slope, or large-crowd solver. See the office example for four agents and the player sharing a room.

For larger workloads, `grid.findPathIncremental(start, goal, dynamic, nodesPerStep)` returns a generator. Call `next()` once per update until `done` is true, then use its path in `value`. Each call processes at most the specified number of queued search entries or path-reconstruction entries (default 128), plus initial validation and setup. The search snapshots positions and obstacle boxes on its first `next()`; discard and restart it when those inputs change. This is an operation limit, not a millisecond guarantee. `findPath` remains synchronous. `NavigationAgent3D` uses incremental planning, including blocked-goal and detour searches: its fourth constructor argument sets the per-update budget (default 128), and `step` reports `planning` while a route is pending. A changed goal cancels that search. Searches snapshot obstacles; the controller still checks current obstacles and replans if the resulting route is blocked. Total update cost also depends on agent count, obstacle processing and path output, so profile the intended workload.

```ts
import { CharacterController3D, NavigationAgent3D, NavigationGrid3D } from '@morvillestudios/maverick/render3d'

const obstacles = [{ min: [-5, -1, -5] as const, max: [5, 0, 5] as const }]
const grid = new NavigationGrid3D({ minX: -5, minZ: -5, maxX: 5, maxZ: 5,
  cellSize: .4, radius: .25, height: 1.8, obstacles })
const body = new CharacterController3D({ position: [-2, 0, 0], walkSpeed: 1 })
const npc = new NavigationAgent3D(grid, body)
npc.setGoal({ x: 2, z: 0 })
// Inside the game's fixed update, pass current boxes for other characters:
// npc.step(dt, movingObstacles); render at [body.state.x, body.state.y, body.state.z].
```

The extended `npm run test:actors` browser regression uses SwiftShader by default because forced WebGL restoration of skinned models can stall on some hardware drivers. Full-resolution assets still run the image, joint and context-loss checks. For 50 reloads it keeps the real rigs, geometry, clips and texture counts, downsizes textures, and retains one actor to keep shaders warm; each cycle checks resources return to baseline, followed by a full cleanup check. The verification harness can execute its checked render on a timer if a headless browser delays a host animation frame. Set `MAVERICK_TEST_GPU=hardware` to run the same suite on the host GPU. The regular `npm run test:browser` continues to use the host GPU.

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

Run `npm run test:browser` after the root build. The runner uses Edge on Windows or an EDGE executable override. It writes isolated profiles and screenshots to .artifacts. It tests actual pixels, clock control, projection, lighting, contact shadows, loss and restoration, 50 remounts and the real Game HUD. Run `npm run typecheck` for declaration input checks. Avatarium editor integration remains a separate milestone.

## Layered frames

Use `view.render2D({width, height, items}, backgroundColor)` for a logical pixel surface. Submit isometric tiles in projected back-to-front order. Each item has x, y, width and height. Supply a hex color, text and optional font, or a loaded image. Crop and clip use [x, y, width, height] in source and logical pixels respectively. Image sources are immutable by default. Mark a reused canvas with `dynamic: true` to upload changed pixels at presentation. A full-size upload costs bandwidth and is reserved for compatibility drawing. Neighboring items using the same texture share a batch.

For a world frame, append passes to `frame.overlays` in presentation order. Give an overlay `capture: false` to exclude it when calling `view.render(frame, {capture: true})`. To display an interactive pass on a box, add it to `frame.screens` with the box ID as `node`. After rendering, call `view.pickScreen(u, v)` with canvas-relative coordinates from zero to one, starting at top left. Advance the simulation once per fixed tick in the host. The renderer never advances it on capture or picking.

## Native 2D

Generated games use the same Three.js renderer. The default Game viewport requires WebGL2. Use Viewport.clear() to paint the background. Resize and unmount through Game.

The adapter records Maverick primitives in logical pixels. Cropped sprites, affine transforms, particles, full circles, clips, transitions and normal, additive and multiply blends use GPU batches. Labels, rounded controls and gradient strips use individual raster textures. Linear and nearest sampling can share a source. Lighting2D finishes the current pass so subsequent HUD items stay unlit. Vignette, tint and glow apply at flush. Direct ScreenPass callers can set effects with ambient and tint as RGB integers, darkness, glow and vignette in [0,1], and lights with logical x, y, radius, RGB color and intensity. Effects require an RGBA framebuffer.

Canvas2DContext is a drawing command adapter. Use renderer: 'canvas2d' when older code needs arbitrary paths, patterns, filters or raw pixel reads. It draws to a detached texture and presents through Three.js. The legacy 'webgl2' quad API also uses Three.js. Read game.Viewport.Canvas2DContext instead of requesting a 2D context from the visible canvas. The default Game and synchronous viewports require WebGL2. Eligible scenes can use Auto or explicit WebGPU through createGraphicsSession3D. XR and camera banks use WebGL2. For external views the host controls presentation.

## Loading preparation

The /render3d entry exports prepareGLB and prepareFrame for launch and scene transitions. In a loading batch, pass the task's signal and progress callback to prepareGLB. The viewport owns the GLB after decode. Keep the returned lease until the scene exits. Its release function is idempotent. Use distinct IDs per viewport and let the loading session share leases. The self-contained GLB profile still applies.

```ts
batch.task('pilot', (signal, progress) =>
  prepareGLB(view, 'pilot', './pilot.glb', {signal, progress, clips: ['idle']}),
  false, lease => lease.release())
```

Resize before calling prepareFrame(view, firstFrame) under the cover. This submits the initial materials, textures and geometry for rendering and rejects an unavailable surface. It does not wait for a GPU fence or compile future scene variants. See the Office example for a complete launch and retry flow.

## Cinematic views and capture

For scenes with many materials, try `bank.render(frame, panels, {precompile:true})` on the first non-cel beauty view. This queues material programs once per bank with the panel lighting active. Compare [startup and warm timing](../../docs/CINEMO-PREVIEW-014.md) before adopting it. The default leaves the original rendering order intact.

Import the camera bank directly. Remove any earlier Three interception plugin and private engine copies. Supply one immutable frame for all panels. Panel rectangles use normalized bottom-left coordinates. Vertical field of view uses radians, roll uses degrees and focus uses metres.

```ts
import { createViewport } from '@morvillestudios/maverick/render3d'
import { createCameraBank, scopes } from '@morvillestudios/maverick/cinematic'

const view = createViewport(document.createElement('canvas'))
view.resize(640, 360)
const bank = createCameraBank(view)
const camera = {kind:'perspective', position:[0,0,4], target:[0,0,0], fov:0.7} as const
const frame = {camera, nodes:[{id:'subject',shape:'box' as const}]}
const image = bank.capture(frame, [
  {...camera, id:'left', rect:[0,0,.5,1]},
  {...camera, id:'right', rect:[.5,0,.5,1], look:'cel', settings:{exposure:.3}}
])
console.log(scopes(image).histogram)
bank.dispose()
view.dispose()
```

Use bank.render for preview. Capture returns top-down RGBA for beauty, alpha, depth, normal, id, shadow or motion. For motion pass the result of bank.reference on the previous frame as options.previous. Match panel IDs across samples. Discard references on cuts. The same entry exports frameSeconds, captureRange, shutterSamples, accumulate, playback, parseCube and safeAreas. Dispose LUTs after use. Hosts own shot data, time, encoding and the output sink.

## Optional WebXR presentation

Import createHeadset from `@morvillestudios/maverick/xr` only for headset views. Supply a live viewport, a Three Group for the rig and an optional beforeDraw(scene, camera) hook returning a cleanup function. The host acquires the session, makes the WebGL context XR compatible and requests a reference space. Call start(session, scale, space), then prepare(frame, space) on each session frame. Render once if it returns true. Use getController and getHand for slots 0 and 1. Call stop on session end and dispose on teardown. A headset and a camera bank each require exclusive use of the viewport's world pass.

### Drawing a room

Import `roomDisplay` from `@morvillestudios/maverick/production`. After preparing assets, reuse one display per viewport. If a camera bank already owns the viewport, pass it as the second argument and dispose it separately. The editor and exported games use this same function.

```js
const display = roomDisplay(view)
// Each frame, after stepping the simulation
display.draw(game.frame(), room.shading, room.particles, game.tick / 60)
// When closing the room
display.dispose()
```

Replace the particle array when changing effects. Painted and cel looks require a perspective camera. For instanced live crowds, capture beauty or alpha. Use individual actors for depth, normal, ID, shadow and motion passes.
