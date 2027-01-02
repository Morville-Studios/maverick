# Maverick 2.0.0 developer handoff

## Ultron checkpoint

**Unqualified 2.0.0 source checkpoint. Do not publish, tag latest, merge to master or change application pins.** The package version identifies the intended breaking release. Branch `checkpoint/ultron-2.0.0-20270102` preserves Windows work. Use `git rev-parse HEAD` for the handoff tip. Runtime and tests are frozen at `7280afd49a03545380df95726e9163265a2458d4`. Its parent `c5e27953bbf79d6f565919a2590452d364c66c77` is the 1.3.1 reference. Publication on master is automatic. The consumer instructions below apply only after qualification.

Read AGENTS.md and [the Ultron runbook and receipts](https://github.com/Morville-Studios/maverick/blob/checkpoint/ultron-2.0.0-20270102/docs/engineering/tasks/MAV-166.md#ultron-freeze) before running tests. The local file is `docs/engineering/tasks/MAV-166.md`. It includes setup, exact commands, fixture preparation, measured failures and stop conditions. Reproduce first. Feature work is parked. Archive and browser checks passed on Windows, while camera precision, stereo repetition and sustained performance remain open. No consumer upgrade is authorized.

Breaking candidate under evaluation. Keep current product pins until adoption. Use the [clean archive procedure](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#before-publication) first. After publication verify registry integrity and install with `npm install --save-exact @morvillestudios/maverick@2.0.0`. Roll back by restoring the last approved application build, lockfile and package together.

## Draw a world and its interface

Mount a Game on one unused canvas or container. At startup, load models into the mounted view through game.Viewport.Three. Use viewport.viewOptions in the Game configuration for Studio or actor preparation options. No additional createViewport call on that canvas.

```ts
import type { Game } from '@morvillestudios/maverick'
import type { Frame3D } from '@morvillestudios/maverick/render3d'

// Call from the game's onDraw. In JavaScript omit types and type imports.
function paint(game: Game, world?: Frame3D) {
  const view = game.Viewport
  if (world) view.draw3D(world)
  else view.clear()
  const ink = view.Draw
  ink.save()
  ink.fillStyle = '#153154'
  ink.fillRect(8, 8, 128, 30)
  ink.font = 'bold 16px sans-serif'
  ink.fillStyle = '#ffffff'
  ink.fillText('Score 120', 16, 29)
  ink.restore()
}
```

Game flushes once after drawing. A standalone GameViewport owner calls flush once and detachCanvas on teardown. For a standalone command surface use createNative2D(canvas).draw. Keep the owning surface for resize, flush and dispose. A world submission resets earlier screen commands. Put HUD and effects after it. Keep coordinates logical, including setTransform. Use beginCamera and endCamera for world sprites. Use clientToLogical for input.

## Remove these 1.x interfaces

| Old API | Replacement |
| --- | --- |
| ViewPortConfig.renderer, native2D, present2D, CLI --renderer, ViewportRendererMode | Omit them. Game opens one WebGL2 surface. Independent eligible scene sessions still support WebGPU. |
| GameViewport.ActiveRenderer, NativeSurface, WebGL2 | Inspect Three.status on the mounted view. Use Draw for the command queue. |
| Canvas2DContext and createNative2D().context | Typed Draw2D commands. Use clear() for a fresh frame. Use a mask or redraw content for partial clearing. Raw DOM context access, arbitrary browser filters and live canvas readback have no implicit fallback. |
| WebGL2Renderer.tryCreate, drawImageQuad and uploadTexture | Mount the game once. Set Draw.imageTint and globalAlpha inside save/restore, then drawImage with the source crop and destination. Call invalidateImage after editing cached artwork. |
| Separate shader canvas copied into the HUD | Use Three.createShaderImage on WebGL2. Supply trusted GLSL ES 3 vertex and fragment code, triangle vertex count, dimensions and sampler name. Render immutable artwork with uniforms, draw the resulting GPU image on that view, and dispose the shader when finished. Recreate after context loss. |

### Compose a reusable layer

Use a screen image for a stack of cards, minimap or reusable HUD group. Allocate once after mounting. Render the group when contents change, submit all draws using that image before replacing its contents, and dispose the group on teardown. Use nearest sampling for pixel art or mipmaps for shrinking a shader image. Choose one. Sampling the active target or a different view’s image is rejected.

```ts
import type { GameViewport } from '@morvillestudios/maverick'

function makeBadge(view: GameViewport) {
  if (!view.Three) throw Error('Mount the game before creating a badge')
  const layer = view.Three.createScreenImage(128, 64)
  const image = layer.render({width: 128, height: 64, items: [
    {x: 0, y: 0, width: 128, height: 64, color: 0x143052},
    {x: 8, y: 8, width: 16, height: 48, color: 0x57e0bf}
  ]})
  return {
    draw() { view.Draw.drawImage(image, 12, 12, 128, 64) },
    dispose() { layer.dispose() }
  }
}
```

Use Draw.snapshot() to retain a paused or filtered scene within the same GPU. Dispose the retained image on replacement and recapture when its valid flag is false. For explicit CPU export await session.capture() before disposing a graphics session. GameVideo.frame() now returns a borrowed screen image, so submit it directly and keep the player alive. Use snapshotAt for an independent frame.

Cached labels and source artwork remain valid. Do not use a detached game-sized drawing canvas as a per-frame texture. Keep all generated 2D and isometric games on the same default path. Test DPR, text, input, modal pause, sprite ordering and context restoration in a clean install. Report unsupported commands with a minimal reproduction.

## Product verification

Avatarium checks installed preview, material response and motion against approved assets. Cinemo checks camera-bank precision, recovery, moving hair and saved production output. Maverick IDE verifies generated and exported projects without introducing an IDE dependency in the runtime. Keep the [1.3.1 measurements](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-130.md) and [open qualification items](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/tasks/M14-GPU-01.md) separate from candidate results.

## Interface controls

Use the [GPU guide](HANDOFF-gpu.md) for clipping, world panels, projection, lighting and coating programs. Use the [audio and lifecycle guide](HANDOFF-audio-life.md) for sample markers, background loading and recovery.

M14-UI-01 adds one single-choice widget with four presentations. Use a dropdown for short option lists with room below the header. Use tabs for page selection, segments for modes and radio for mutually exclusive values. Each is one focus stop. Arrow keys change selection. In an open dropdown Enter commits and Escape cancels. The game chooses the page, effect or action. Keep dropdowns at the layout root. The managed accessibility bridge mirrors choices with a native select.

```ts
import { mountManagedUI, type Game } from '@morvillestudios/maverick'

export function languages(game: Game, host: HTMLElement, choose: (index: number) => void) {
  return mountManagedUI(game, {
    schemaVersion: 1, id: 'settings', referenceSize: { width: 640, height: 360 },
    nodes: [{ id: 'language', type: 'selection', mode: 'dropdown', command: 'choose',
      ariaLabel: 'Language', options: ['中文', '日本語', '한국어'], value: 0,
      bounds: { x: 16, y: 16, width: 160, height: 32 } }]
  }, { accessibilityHost: host, commands: { choose: index => choose(Number(index)) } })
}
```

Call the returned handle’s update with game delta and dispose it when leaving. Reuse managed text-input with the native host for IME, managed dialogs for modal choices and liveLabels for status announcements. For a tooltip show a non-consuming label on hover or focus and hide it on blur. Use game timers for dismissal and tweens for transitions. Supply the actual licensed fonts. Cached glyphs use browser shaping. The runtime cannot supply missing characters in a font.

Use UIVirtualGrid from the root for a long list (one column) or grid. Set count, rowHeight, columns and drawItem. Register it with game.UI.add. Set count again after data changes. With no onInsert, dragging scrolls. With onInsert, dragging previews a slot and releasing reports the source index and insertion slot in the original array. The game validates and applies changes. Arrow keys, Home, End and Page keys move focus. Map the existing directional input actions to these keys. Provide accessible equivalents for custom cells and non-pointer reorder commands. There is no implicit per-cell DOM tree.

## M14-DIAG-01 · inspect a mounted game

```ts
import { RuntimeDiagnostics, type Game } from '@morvillestudios/maverick'
import { FrameProfiler3D } from '@morvillestudios/maverick/production'

export function inspectGame(game: Game) {
  const view = game.Viewport.Three
  if (!view) throw Error('Mount first')
  const profiler = new FrameProfiler3D(view, 180, true)
  const detach = profiler.observeGame()
  const ledger = new RuntimeDiagnostics()
  return {
    input() { profiler.noteInput() },
    report() {
      return { activity: RuntimeDiagnostics.gameActivity([game]),
        frame: ledger.snapshot(profiler), history: profiler.report() }
    },
    dispose() { detach(); profiler.dispose() }
  }
}
```

Attach once, call input at event receipt and poll report outside drawing. Do not wrap the same submission in another measure call. Counts cover only supplied games and synchronous managed flushes. A custom host calls profiler.measure around its own render. The third constructor argument enables diagnostic WebGL2 observation for the submission only. Leave it off for clean timings. Missing or disjoint GPU times and unavailable command counters are null. A pending input measures time through the next submission, excluding display scanout.

Inspect screenItems alongside draws, actor batches and passes. Draws include the world. Program binds and adjacent material changes are separate. Compiles and links count calls, not stall duration. Framebuffer creates/deletes include temporary attachments. They do not equal logical target lifetimes. Uploaded bytes estimate RGBA8 equivalents of 2D image and subimage data. Full size means the exact drawing buffer dimensions. Null allocation, compressed, array and driver-internal transfers are outside this count. Use memory(), tracked leases, retained snapshots and independent GPU process measurements for growth. Repeat after disposal. Record submit, GPU and input p50/p95/p99 with valid sample counts and inspect actual display cadence separately with benchmarkGame.

## Who should migrate

- **Maverick IDE** should consume the installed contracts for generated projects, waveform markers, choices and profiler displays. Preserve saved content. Verify independent export with an exact candidate install before planning an upgrade.
- **ANIKRA** should compare the header, inspector, foil, hand and live controls in a disposable build. Preserve its art, shaders, gameplay, private player and startup guard until each replacement passes separately. No consumer change is implied.
- **Cat Fighters** can retain its existing view, readGeometry and fixed-step input. CF-IDE-03 through CF-IDE-06 require no new engine code. Keep measured clearance separate from assigning cause.
- **Avatarium** provides authored rig constraints, contact and material inputs. Check preview and disposal in the published runtime before adoption.
- **Cinemo** owns camera direction, timing, editing and delivery. Check existing camera-bank captures with the same stage, media and settings. No change to production assets follows from a rendering probe.

## Camera output and illustration

For cel models that use painted vertices, alpha or glass, start with `createViewport(canvas, {studio:true, authoredCel:true})`. Check hair hue, eyes and transparent surfaces under the intended lighting before changing the asset. For repeat-sensitive offline shots, compare the same panel with `settings: {float32Blend:true}` on supported hardware. Higher precision changes some pixels. Keep the approved reference and check returns after seeking.

For large offline stereo groups, set `readback: 'buffered'` on the capture request and `float32Blend: true` inside `rig.panel.settings`. This reuses one GPU transfer buffer and completes each face before starting the next. Allow another 4 bytes per pixel of one face (14.0625 MiB at 1920 square). The default is direct. Use direct on memory-constrained devices. If the device rejects floating-point rendering, omit both settings and qualify that output separately. Never mix faces from different attempts.

Use the optional cinematic entry with a WebGL2 camera bank. Keep the existing WebGL2 XR session for interactive headsets. A bank owns its capture resources. Dispose it before its viewport. Reuse the host's absolute scene sampler and keep actors, particles, lights and panel settings fixed during a group.

```js
import {createCameraBank, captureStereo3D, captureInkFrame, illustrate, inkTiles}
  from '@morvillestudios/maverick/cinematic'

export function capture(view, sceneAt, panel, writeTile) {
  const bank = createCameraBank(view)
  try {
    const frame = 17
    const stereo = captureStereo3D(bank, {
      frame, rate: 24, rig: {position: [0, 1.65, 0], yaw: 0, separation: 0.064}
    }, sceneAt)
    const source = captureInkFrame(bank, sceneAt(frame / 24, frame), [panel], String(frame))
    const settings = {preset: 'manga', pen: 'g', background: 'transparent'}
    const proof = illustrate(source, {settings, passes: ['line', 'shadow', 'tone', 'final']})
    for (const tile of inkTiles(source, {settings}, 512, 512)) writeTile(tile)
    return {stereo, proof}
  } finally {
    bank.dispose()
  }
}
```

Use a square viewport for five faces per eye. Select `projection: 'parallel'` for one rectilinear image per eye. The rig uses world units and yaw in radians. Read `views` for eye, face, frame, time and pixels. Inspect `omitted` before accepting fallback. An interrupted capture returns no partial group. Restore the view and bank, then retry the same frame. Games and production tools own the camera path, final projection and encoding.

For illustration alone, size the view to the desired output first. Choose pencil, clean, manga, detailed, colored, comic or novel. Pens include g, maru, brush, dry, technical and white. Use a clean immutable scene without live feeds and beauty-only overlays. Capture reads several registered buffers back to CPU memory. Tiles bound the output of each iteration, while the source planes remain resident. Avoid this work in a gameplay loop without measuring it. Supply material IDs, masks and surface coordinates explicitly where needed. A missing guide gives no evidence of artistic intent. Keep page layout, lettering and publishing in the host.

For an eligible live multi-camera scene try `sharedViewWork: true` in the bank options with viewport `batchActorSkins`, `cacheActorPoses` and `shareActorMaterials` enabled. Measure the original and trial using identical lights, poses, feeds and shadows. Inspection, separate lighting, offline capture and unsupported effects can select ordinary rendering. The separate `stableStudioPreview` option targets eligible direct Studio previews only. Keep these options off by default until the exact asset and device pass both image and performance checks.

## Motion and support

Use the production entry when evaluating supplied joint ranges and authored contact windows.

```js
import {evaluatePose3D, inspectJointPath3D, measureSupport3D, plantFoot3D}
  from '@morvillestudios/maverick/production'
```

Pass a joint-to-limit map in `evaluatePose3D` options as `limits` with `diagnostics: true`. Inspect the resolved transform after layers and constraints. Sample the original clip at keys and between keys. Use `inspectJointPath3D(times, localRotationAt, {limit, tolerance, maxTravel})` with XYZW rotations and radians. Only request the shortest path for an intended single arc. Matching endpoints cannot rule out a full rotation.

Use `plantFoot3D` with the rig's optional `endLimit` and check both reach error in metres and alignment error in radians. Use `measureSupport3D` for heel and forefoot windows with independent anchors, normals, slip and clearance limits. A missing speed bound leaves between-sample support unverified. Preserve authored rolls and release windows. Keep rig construction and corrective motion in the authoring application. An infeasible target requires review before accepting the motion.
