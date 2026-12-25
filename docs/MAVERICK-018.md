# Using Maverick 0.18.0 in browser games

This is the candidate guide. Check [local results](engineering/tasks/MAV-150.md) before relying on any performance target. Follow the [archive and registry instructions](USAGE.md#before-publication). Keep one WebGL2 viewport per game. Use the same engine package for 2D, 2.5D and 3D. Nothing in this release requires an IDE, an authoring project or a demo checkout.

## Gameplay and camera controls

Use the root package for game time, local players, input and 2D collision. Set `game.timeScale = 0.5` for half speed or restore 1 for normal play. At zero, simulation stops while drawing continues. Keep using pause for menus that need pause behavior. [Assign controllers and layer menu controls](LOCAL-INPUT.md) with `LocalGamepads` and `input.pushContext`. Remove a context with the function returned by the push.

```ts
import { castShape2D } from '@morvillestudios/maverick'
import { screenProjection3D } from '@morvillestudios/maverick/production'

const obstacles = [{ x: 70, y: 20, shape: { kind: 'rectangle' as const, width: 2, height: 40 } }]
const hit = castShape2D(obstacles, { kind: 'circle', radius: 4 },
  { x: 10, y: 20 }, { x: 110, y: 20 })
// hit?.position.x is 65 at first contact. The sweep moves no bodies.
```

Use `world.cast(shape, from, to, include)` for a RigidWorld2D. Filter out the moving body. Sweeps hold orientation fixed. For the [Office marker](../examples/office3d/office.mjs), create `screenProjection3D({camera, width, height})` from the current frame. Use `project([x,y,z])` to position a label, hide it for null or outside results, and use `ray(x,y)` to pick from the same viewport. Pass offsets and pointer coordinates in identical units. Recreate the projection when the camera or viewport changes.

## Try a detailed animated model

The [Office guide](../examples/office3d/README.md), [Town Square walker and Camera Study listener](../examples/spatial/README.md) and [Dawn Relay player](../examples/mission/README.md) use Avatarium’s Celia Leung v21 cinematic GLB. Open Camera Study, choose the reaction camera and switch between Celia and Amara at the same frame. Pass `{authoredCel:true}` to `createViewport` to retain painted vertex colors and surface opacity in cinematic and XR cel views. Existing games keep their original shading by default. This matters for hair, eyebrows and transparent lenses.

Use prepareGLB from @morvillestudios/maverick/render3d with the clips your game needs. Submit actors by asset ID and release the load when the game closes. The 29 MB export belongs to the demos. A consumer supplies its own GLB.

## Find the right API

| Task | Import from @morvillestudios/maverick | Examples and checks |
|---|---|---|
| 2D collision, lighting, skin playback, tile layouts, movement, controls, content packs and incremental builds | root | [Physics and content](engineering/PHYSICS-018.md) |
| Rigid bodies, moving platforms, wheels, rig impulses | /production or the documented /runtime-physics subset | [Fixed steps and release](engineering/PHYSICS-018.md) |
| Worlds, motion matching, animation graphs, navigation, camera direction at runtime | /production | [World and actor examples](engineering/WORLD-018.md) |
| Abilities, jobs, entity queries, reusable scenes, interfaces, localization and extensions | root | [Gameplay and UI](engineering/WORLD-018.md) |
| Lighting, particles, material effects, GPU jobs and visibility | /production | [Rendering evidence and examples](benchmarks/renderer-018.md) |
| Game networking, sound and profiling | root | Examples below |
| Loading and inspecting frames | /production | Examples below |

Avatarium supplies the model, garments, fit and motion. Maverick plays those assets. Cinemo controls shot selection and edits. Give each channel a single writer and preserve the existing export as a rollback. Keep host code responsible for permissions, identity and content.

## Connect a game

```ts
import { GameAuthority, ReplicationClient, browserGamePipe } from '@morvillestudios/maverick'

const rules = {
  advance(s: {x:number}, input: {axes:readonly number[]}, seconds:number) {
    s.x += (input.axes[0] ?? 0) * seconds
  },
  interpolate(a:{x:number}, b:{x:number}, t:number) { return {x:a.x+(b.x-a.x)*t} }
}
const game = new GameAuthority('match-1', 1/60, rules)
game.server.spawn('player', {x:0})
// On the authority call game.connect with the authenticated ID and a GamePipe.
// Advance game.step() on the server clock and inspect its per-peer failures.
const save = game.save()
game.stop()
const restored = new GameAuthority('match-2', 1/60, rules, save)
restored.stop()

export function attach(socket: WebSocket) {
  const pipe = browserGamePipe(socket, {ordered:true, reliable:true, rejected:console.error})
  const client = new ReplicationClient('match-1', 'player', rules)
  const off = pipe.listen(value => {
    const result = client.receive(value as Parameters<typeof client.receive>[0])
    if (result.status === 'resync') return pipe.close()
    pipe.send(client.packet())
  })
  return () => { off(); pipe.close() }
}
```

Pass an already open WebSocket or data channel. The [two-tab fixture](../tools/qa/browser-network.mjs) demonstrates signaling and cleanup. On a retained session, persist client.checkpoint() with committed effects and call resume(saved, fullPacket) on a new client. The server sends full state until a fresh acknowledgement. After over 4,096 missed events, expiredThrough names the last superseded event. Rebuild effects from state. Stop adding inputs at 128 pending commands. A restored world begins a new session.

When peers have different visibility, call ReplicationServer.packet(id, false, interest) directly. Supply rank for state, event for event visibility and maxChanges for update count. Enforce the wire byte budget in your transport. Keep sensitive data out of broadcasts. Use dispatchRemoteAction with a trusted sender, validation and an explicit recipient list. See [permission and reconnect tests](../test/network018.test.ts). Revert a protocol change by restoring the previous client and authority together in a fresh session.

## Route supplied sound

```ts
import { SoundMixer, soundVariations } from '@morvillestudios/maverick'

export function effects(mixer: SoundMixer) {
  const route = mixer.routeEffects([
    {id:'steps', sends:[{to:'echo',gain:0.15}]},
    {id:'echo', effects:[{kind:'delay',seconds:0.08}]}
  ])
  const choose = soundVariations(['step1','step2'], {seed:7,rate:[0.95,1.05]})
  route.snapshot({echo:0.4}, 0.05)
  route.duck('steps', 0.3, 0.05, 0.2, 0.1)
  return {choose, close:route.dispose}
}
```

Unlock audio from a gesture first. If a graph is unavailable, keep direct playback. Dispose before replacing the routing. User volume stays independent. Pass generic physics hits to acousticPath, use its gain and cutoff on the spatial voice, and choose the returned room bus. Call setDoppler with signed radial velocities in metres per second and reset on teleport. Use surroundOutput only on a destination configured for the intended channel count. Stop the capture returned by openSoundInput when leaving the scene. Ask for explicit microphone or MIDI permission in the host, catch denial and continue without capture. [Offline checks](../tools/qa/browser-sound.mjs) cover these paths without physical speakers.

## Load assets

```ts
import { resolveAsset3D, AssetExtensions3D, type AssetProvider3D } from '@morvillestudios/maverick/production'

export async function scene(json:string, provider:AssetProvider3D, signal:AbortSignal) {
  const extensions = new AssetExtensions3D()
  const remove = extensions.register('GAME_pivot', doc => {
    if (!doc.nodes[0]) throw Error('Missing pivot')
    doc.nodes[0].name = 'pivot'
  })
  try {
    return await resolveAsset3D(json, {provider,extensions,signal,availableBytes:16*1024*1024})
  } finally { remove() }
}
```

The provider authorizes clean relative references and returns a byte lease with release(). Limit downloads before allocation. Use only trusted handlers that translate extensions into supported fields on the private copy. Reject invalid data before attaching the GLB. Keep the previous scene on cancellation or failure. [Provider tests](../packages/render3d/test/provider.test.mjs) show embedded and external cases.

For ETC1S and UASTC use loadBasisTexture3D(view, bytes, options). Supply availableBytes covering decoded RGBA levels and a trusted decoderPath ending in a slash, hosting Three's matching basis_transcoder.js and basis_transcoder.wasm. Use forceRGBA to test fallback. Dispose the handle when no longer referenced. If decoder files are unavailable, use the original PNG or native blocks through loadKTX2Texture3D. [Texture test](../packages/render3d/test/render-basis.mjs).

## Render crowds and moving surfaces

Enable **batchActorSkins** on createViewport from the render3d entry point for repeated, compatible skinned GLBs. Leave it off to return to isolated submissions. Maverick sorts transparent parts individually and combines consecutive compatible instances in actor-only scenes. Other transparent draws keep their original order. The original path handles unsupported rig overrides, coincident roots and shadow rendering. Preserve stable actor IDs and dispose the viewport when done. See the [two-camera test](../packages/render3d/test/render-skins.mjs). At 1080p the [200-character full-detail test](benchmarks/full-detail-018.md#local-shape-cache) passed at 15.3–16.0 ms p95 and 16.7–18.5 ms p99 on the reference PC. For compatible translation-only groups of 64 or more with high pose reuse, Maverick caches local shape changes within a shared 48 MiB limit per renderer. Motion, clothing assets and camera APIs stay unchanged. The renderer falls back automatically when the device lacks floating-point targets, memory is insufficient or poses change too frequently. Existing batched games automatically use the compact pose cache and translation path for eligible groups of eight or more actors. No asset changes are needed. Keep batching off unless measurements on your target device show a benefit. The 12-character and 200-crowd gameplay profile passed with distance-based detail.

Compatible opaque mesh parts share a single transform buffer per batch. The renderer skips bone inputs only when every vertex in the part has zero weight for that input. Transparent parts retain their original sorted draws. Wider vertex layouts use the original path. No extra depth draw is required.

For supplied crowd poses use the production entry point. Keep the original table for nearest sampling. Pass the returned table as the poses field of bakedMotion with the matching clip name. Use non-singular translation, rotation and scale matrices without shear. Drop the table when the rig unloads. Keep CPU playback available for unsupported devices.

```ts
import { bakeCrowdPoses3D, interpolateCrowdPose3D } from '@morvillestudios/maverick/production'

export function smoothCycle(sample:(seconds:number)=>Float32Array) {
  const table = bakeCrowdPoses3D(24, 24, sample)
  return {...table, at:(t:number, loop=true) => interpolateCrowdPose3D(table,t,24,loop)}
}
```

Set **deformation** to **geometry** in the shader graph when a surface offset must agree across picking, depth and capture. Use pickVisual3D on the displayed surface. Keep gameplay collision shapes independent. Remove the offset or restore the previous valid graph to roll back. See the [static and skinned examples](../packages/render3d/test/render-deformation.mjs).

## Inspect a scene

Create ScreenQuality3D(view,width,height) in an existing viewport. Provide borrowed linear Three textures to occlude and reconstruct. Supply previous UV minus current UV as motion, or an offset for uniform motion. Set cut on changes of shot. The regions callback shades the indicated centered UV crop on the bound target. Pass false to return to uniform shading. Read results with read(target) only for diagnostics. Dispose on resize or shutdown. See the [three pass examples](../packages/render3d/test/render-quality.mjs).

For a repeatable capture call inspectFrame3D(view, draw) with a synchronous draw callback, then repeat with a third argument giving the required draw count. Reset camera, scene time, render targets and random seeds before replay. The snapshot describes direct geometry submissions, textures, uniforms, shader source and target sizes. Host code retains its scene and resources. Keep sensitive shaders local. [Frame example](../packages/render3d/test/render-inspection.mjs).

Call RuntimeDiagnostics.beginTick before acquiring a resource. Save the release callback until disposal. Mark estimates explicitly. Use RuntimeTrace.observeStalls(ms) during the measurement window, call its returned unsubscribe function, then export report as JSON. Record span IDs and parents across loads, workers and render submission. Use the worker time origin minus the main time origin to align clocks. Unknown counters remain null. [Trace example](../test/trace018.test.ts).
