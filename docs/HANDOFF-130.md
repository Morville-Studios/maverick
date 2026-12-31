# Maverick 1.3.0 developer handoff

## 1.3.1 patch for consumers

For intermediate pose queries use [evaluation without a draw](#sampling-poses-between-visible-frames). For camera renders sensitive to small changes at transparent edges, compare [higher blend precision](#precision-for-transparent-layers) against the same scene and device. Avatarium can check the original material maps and Cinemo can repeat its directed frames. Maverick IDE can keep its existing viewport defaults. Preserve the previous settings for rollback. The patch excludes the two pending performance trials. See the [measured limits](benchmarks/patch131.md) before removing any workaround.

1.3.0 candidate · [Controller navigation](GAME-DISPLAY.md#player-menu-navigation) and [editable input profiles](LOCAL-INPUT.md#player-menu-bindings) are opt-in. Physical controller shortcuts require device verification.

Use a clean install of the candidate archive [before publication](USAGE.md#before-publication). After publication install with `npm install --save-exact @morvillestudios/maverick@1.3.0`, substituting the published patch if needed. Keep one Three.js instance. Check `rendererVersion3D` from `@morvillestudios/maverick/cinematic` in the running build. A manifest alone cannot detect an old bundle.

Use [the original comparison](CONCERT-RUNTIME.md) to identify legacy workarounds. The [acceptance ledger](engineering/tasks/MAV-163.md) distinguishes automated checks from production approval. [Managed VR](XR-SESSION.md) uses the existing WebGL2 view. Keep [1.2 setup and playback](HANDOFF-120.md) for compatible projects.

## Migrating from 1.2.1

Start in a disposable project with the same assets, presets and lockfile. Save the working version before switching. Do not write a new save format over an existing slot or enable a second writer for a baked channel.

### Avatarium

- When editing an expression beside a playing clip, use [the clip's resolved mesh and weight indices](FACIAL-PLAYBACK-12.md#reserve-baked-clip-channels-in-13) from `loadGLB`. Reserve the full vector, including zeros. Reacquire the mapping after replacing an asset or recreating the view. If the mapping is unavailable, retain the whole-clip guard. An unrelated mesh with the same name can be edited when the binding is known.
- Compare the same preview with and without `prepareCharacterPasses`. Use `FrameProfiler3D.characterPasses()` from the production entry to inspect transmission copies. A disabled path returns `null`. Compare `resident` to `allocations - releases`. Check `peak` for maximum concurrent copies and `reuses` for hits. `held` and `pending` describe the original materials retained through the camera handoff. These counts do not measure GPU bytes. After viewport disposal an existing profiler can still read the final counts.
- For [continuous surface checks](POSE-CONTACT-13.md), supply a conservative speed bound for the entire interval. Keep the result unresolved when the guarantee is missing or contradicted. Continue to own fitting, contact correction and animation baking.

### Cinemo

For prerecorded screens, await each `GameVideo.snapshotAt(seconds, {fps})` before exporting the next frame on that player. Interactive scrubbing can replace a pending request. Discard its `AbortError` and use only the latest completed image. Maverick now ignores a queued completion from a previous seek while the new seek is underway. A paused seek may wait one animation frame for the browser to expose the new pixels. A 100 ms timer provides a fallback when animation callbacks are throttled. Keep numbered-frame verification for delivery, especially in hidden tabs. See the [paused video check](benchmarks/repeat13.md#paused-video-presentation). See the [browser reproduction](benchmarks/repeat13.md#r13-02-queued-seek-events).

- Keep native mesh-scoped facial binding and the original asset names. Do not restore the dental rename. Keep fitted response, authored contact, sparse correction, speech timing and direction with the production team. Use the [writer report](FACIAL-PLAYBACK-12.md) to diagnose conflicting controls.
- For a direct panel without optical settings, leave `settings` absent. Supply known looks through `bank.prepareFrameAsync(frame, panels, { upcomingLooks: ['cel', 'anime'] })`. Pass the same panel settings when drawing. Preloading a look cannot predict an unrelated light, shadow, output pass or material change. Omit the hint to revert. Keep character preparation opt-in pending sustained measurements.
- Use one bank at a time per viewport. Dispose the bank before returning to gameplay. After a graphics interruption recreate the bank and dependent resources, restore the continuous interval and retry the entire exposure. Never submit a partial frame or retry a cancelled export. Retain the production checkpoint, separate video samples for independent offsets, asset allowlist and encoder logic.

#### Repeating an export frame

For offline WebGL2 beauty images, use a fresh canvas separate from gameplay. Use ordinary camera-bank capture for interactive previews, data passes and the original sampling pattern. The offline bank uses perspective panels. An orthographic viewport needs its own test.

```js
import { createOfflineCapture3D } from '@morvillestudios/maverick/cinematic'

const output = createOfflineCapture3D(document.createElement('canvas'), { studio: true })
try {
  output.view.resize(960, 540, 1)
  // Load any required GLBs into output.view first.
  await output.prepareFrameAsync(frame, panels, { feeds })
  const { rgba, width, height } = await output.capture(frame, panels, { feeds })
  // Pass these bytes to the encoder. The canvas only contains the last sample.
} finally {
  output.dispose()
}
```

Advance animation and particles once before each call. Freeze video inputs, overlays and callbacks for the whole call. Four spatial draws use the same instant, with the same subpixel displacement on each panel and feed. Existing panel jitter is additive. RGB is averaged in linear light and alpha separately. With motion blur, supply each shutter instant separately. Await each capture before another capture, prepare or resize. If the context is lost, discard the interrupted result and recreate the exporter and inputs. Dispose after the last completed frame.

Budget 16 bytes per pixel for the accumulator plus 149,504 bytes of transfer tables, readbacks, output and GPU resources. See [matched costs and limitations](benchmarks/repeat13.md). This option changes edge sampling. Check your own frames before replacing a fallback. It leaves live rendering, WebGPU and XR unchanged.

### Maverick IDE

- Use ordinary named imports. The candidate preserves native classes for bundlers. Test all 13 templates without the 1.2.1 class annotation patch. Keep asset packaging separate. Retire the patch only for releases verified against the [starter budgets](engineering/tasks/MAV-164-starters.md). Preserve existing game lockfiles.
- Use [Room snapshots](ROOM-SNAPSHOTS.md) for painted terrain and active reservations. Restore against the same definition and collision mode. Keep script state, callbacks and migrations in the game. Retain compatible saves for rollback.
- For shared slots, use [createSessionSaveMenu](CONCURRENT-SAVES.md) with `openSaveSession`. Offer explicit migration and preserve synchronous menus for existing projects. Keep the [XR adapter](XR-SESSION.md) for older versions until the published version passes the generated Room check. Preserve the trusted launcher and deployment checkpoints.
- Keep device qualification separate from debugging. An incomplete capture cannot certify a preset. Use the existing shell settings, fixed-step replay and optional cosmetic cadence without adding duplicate controllers.

## Precision for transparent layers

For a WebGL2 camera bank in 1.3.1, try this when a transparent layer over a bright surface changes one display level on reverse seek. Pass the same settings during preparation, preview and capture.

```ts
const precise = panels.map(panel => ({
  ...panel, settings: { ...panel.settings, float32Blend: true }
}))
await bank.prepareFrameAsync(frame, precise)
bank.render(frame, precise)
```

This requests RGBA32F in the linear camera buffer before display conversion. It preserves actual coverage, depth testing, lighting and the existing sample count. It does not change source textures, the ordinary viewport, XR or the precision of exported image files. Budget about 79.1 MiB extra per active 1920 × 1080 four-sample buffer compared with RGBA16F. Alternating precision on one bank reallocates its buffer. Keep the same setting across panels where practical.

The request requires floating-point color attachments, blending, linear filtering and the panel's multisample count. If preparation reports `float32Blend unavailable`, omit the option and reprepare the original panels. Keep the prior capture fallback and verify repeats on the target hardware. Propagate other errors. Neither speed nor bitwise agreement across adapters is guaranteed. See the [matched measurements](benchmarks/patch131.md#precision-for-transparent-layers).

## Sampling poses between visible frames

The 1.3.1 candidate adds `evaluateOnly` to the viewport's render options. Use it in a synchronous pose sampler when a constraint solver needs several intermediate joint states for a single visible frame. Keep all actors and attachments in the frame. Draw the accepted result once through the viewport or camera bank.

```js
import { evaluatePose3D } from '@morvillestudios/maverick/production'

// info is the result of loadGLB for the actor being solved.
export function solveFrame(view, frame, info, id, seconds, constraints) {
  const actors = frame.actors ?? []
  const source = actors.find(actor => actor.id === id)
  if (!source) throw Error('Missing actor ' + id)
  const replace = next => ({
    ...frame,
    actors: actors.map(actor => actor === source ? next : actor)
  })
  const sample = next => {
    const stats = view.render(replace(next), { evaluateOnly: true })
    if (stats.status !== 'ready') throw Error(stats.status)
    return view.readPose(id)
  }
  const result = evaluatePose3D(info, source, sample, { seconds, constraints })
  return replace(result.actor)
}

// At the call site, render the returned frame with the final camera.
// view.render(solveFrame(view, frame, info, id, seconds, constraints))
```

Evaluation replaces the viewport's current scene and can supersede pending preparation. It leaves the canvas alone and skips draw callbacks, overlays and capture. Read the pose immediately. Finish with a normal draw before picking or reading pixels. Keep ordinary rendering for callbacks that depend on drawn pixels or GPU effects. Do not change motion timing, authored constraints or the number of solver steps.

On older releases keep the original rendering sampler. Verify the installed version before relying on zero draws. Compare every sampled pose and the first visible image after a seek or recovery. [Portrait measurements](benchmarks/patch131.md#portrait-sampling-cost) separate solver overhead from final rendering.

## Choosing the runtime path

| Request | Try in the installed package | Keep in the application |
| --- | --- | --- |
| M1 | Use local density for illuminated mist or clouds. Use soft particles for existing smoke emitters. | Choose the look, wind, exposure and cue times. Keep the finishing composite until the moving shot passes review. |
| M2 | Bind decoded screens or [two live camera feeds](CAMERA-FEEDS-13.md) directly. Cel conversion retains emission. | Check exposure, glow and nearby faces before removing aligned duplicate draws. Add real lights to illuminate the surroundings. |
| M3 | [Replace complete frames](benchmarks/coverage13.md) before drawing overlays. Test [hair coverage and highlight filtering](benchmarks/portrait13.md) separately. | Avatarium supplies coverage and direction maps. Check tips in motion before dropping supersampling. |
| M4 | Enable local shadows independently of sunlight. Extend focused sun coverage with `casterReach` for overhead blockers. | Supply caster and receiver flags, scale, bias and skin maps. Check the curved surface from both sides before removing a shadow correction. |
| M5 | Reuse pose and graph playback. Add [end joint limits](POSE-CONTACT-13.md) only where the rig defines them. | Supply intermediate rotation keys, neutral frames and transition history. Keep one writer per channel. |
| M6 | Use [region witnesses and swept surface checks](POSE-CONTACT-13.md) for exact selected triangles. | Export stable face selections and valid motion bounds. Avatarium owns corrective deformation, garment fit and baking. |
| M7 | Use [bank inspection, diagnostics and version](CAMERA-FEEDS-13.md) to replace manual projection and duplicate effect updates. | Cinemo owns direction, shot order, cuts, editing and production approval. Keep independent presentation measurements. |

## M1 · Use depth and lighting for local fog

Use a WebGL2 camera bank for a floor bank, a moving cloud or a shaft through haze. Supply a single absolute clock to every panel and emitter. This example takes an existing frame, camera bank and panel. Coordinates and distances use metres.

```js
function renderMist(bank, frame, panel, seconds) {
  const atmosphere = {
    seconds, samples: 12, resolution: 0.5, softness: 0.08,
    volumes: [{
      center: [0, 0.4, -1], radii: [3, 0.7, 2], density: 0.8,
      color: 0xacc4ea, seed: 31, cellSize: 0.7,
      turbulence: 0.75, wind: [0.2, 0, 0]
    }]
  }
  bank.render(frame, [{
    ...panel, settings: {...panel.settings, atmosphere},
    lights: [{kind: 'spot', position: [1, 3, 0], target: [0, 0, -1],
      color: 0xffedd6, intensity: 32, angle: 0.5, shadows: true}]
  }])
}
```

Start with a single field. Increase density to reduce visibility through it. Wind moves the pattern within the ellipsoid. Animate the center to move the whole bank. Set `start` and `lifetime` for a timed fade. Zero density disables a field. Use the first two active spotlights for shafts and turn on their shadows for occlusion. Ambient scattering defaults to 0.25. Depth stops integration at opaque surfaces. Transparent layers without depth writes cannot serve as reliable blockers.

For a pre-existing `ParticleEmitter3D` smoke batch, attach it once, update it once per time sample and try `{seconds, volumes: [], softParticles: true, softness: 0.08}`. This softens silhouettes and intersections. A lit field can replace the batch if individual particles remain visible. Avoid applying both at full strength to the same smoke. Omit `atmosphere` to restore the old path. Dispose of the bank and emitters when leaving the scene.

The [settings](../packages/render3d/src/cinematic/atmosphere.d.ts) allow four local fields, 4–32 samples (default 16), full or half dimensions (default full). Half dimensions use a quarter of the integration pixels and depth-aware reconstruction. Each active view needs scratch storage. There is no temporal accumulation. Use the [cost comparison](benchmarks/camera13.md) before enabling it for more views. XR and ordinary game rendering keep their existing paths.

## Verification before retiring a workaround

Use the same export, seed, frame time, camera, light list, exposure, resolution and device. Compare the old path, candidate with options off, then one option at a time. Repeat after seeking and after remount. Inspect edges, protected surfaces, moving highlights and the first frame. Keep the previous shot settings if the result differs. Never treat a proxy gap as proof of clearance or a GPU sample as display time.

Run the [atmosphere test](../packages/render3d/test/render-density13.mjs) with `node packages/render3d/test/browser.mjs --render-suite=density13` after building. Set `MAVERICK_RENDERER_DIST` to the installed package's `dist/render3d` for consumer verification. Follow the linked guides for the other suites. The [eight external checks](EXTERNAL-120.md) remain independent.

See [Review 24](REVIEW24.md) for authored timing, dental routing, measured captures and the remaining asset checks.
