# Rendering and playback handoff for Cinemo and Avatarium

**Historical baseline.** For the current public API and replacement guidance see the [1.3.0 handoff](HANDOFF-130.md). The observations below predate those changes.

[Implementation milestones](engineering/tasks/MAV-163.md) · [Character controls](engineering/tasks/MAV-161.md) · [Package integration](USAGE.md)

The concert ran on 1.1.0. The corrected build here is a local candidate with the repository base version 1.2.0. Its version string alone cannot identify the fix. The tested archive SHA-256 was `e3c427fd3775f915703b5149d5359f3656eab117fc3907bbc479c28f8598266b`. A release stamp will change the digest. Verify the actual archive and run the screen check before adopting a release. No new API is needed for this correction. No partner project or film asset needs changing for the tests.

## M1 · Choose the right atmosphere control

Use `ParticleEmitter3D` from `@morvillestudios/maverick/production` for cheap moving smoke. The CPU preset draws translucent unlit spheres with fixed opacity 0.23. Wind and age change the shapes and positions. Surface depth can hide a particle but there is no soft depth fade. A smooth blur cannot add missing density or light response.

Use `Weather3D` fog density for distance haze. For visible light in air use the WebGL2 camera bank from `@morvillestudios/maverick/cinematic`. Its panel settings support distance fog and a separate volumetric effect. The latter samples **the first spotlight** along the camera ray in 24 steps, with optional shadow information. It does not sample the smoke or integrate each lamp into a shared turbulent volume.

```js
import {ParticleEmitter3D} from '@morvillestudios/maverick/production'
// Existing WebGL2 view, bank, frame and panel. Create the emitter once.
const smoke = new ParticleEmitter3D({
  preset: 'smoke', seed: 400, position: [-2.94, .045, -1.26],
  count: 156, lifetime: 6.5, size: .38, radius: 1.8,
  speed: .054, wind: [.36, .008, .025], gravity: 0, loop: true
}).attach(view)
function draw(seconds) {
  smoke.update(seconds)
  bank.render(frame, [{
    ...panel, settings: {...panel.settings, volume: .1},
    lights: [{kind: 'spot', position: [1, 3, 1], target: [0, .22, -1.26],
      color: 0xffaa77, intensity: 20, angle: .7, shadows: true}]
  }])
}
// At teardown call smoke.dispose(), bank.dispose() and view.dispose() in order.
```

Explicit panel lights replace studio lights by default. Use `lightMode: 'append'` deliberately and verify which spotlight comes first. Use one absolute clock for all views. Keep the finishing composite for localized lit fog and clouds. Bypass it when comparing native output. Never composite the finished film a second time.

## M2 · Illuminated screens

For an animated display put a box in `frame.nodes`, bind its ID to `frame.screens[].node` and mark each changing image item `dynamic: true`. Use `node.emissive` for a luminous strip. Supply a decoded image before the first render. Set `authoredCel: true` at viewport creation when preserving painted vertex colors and opacity. That setting solved the pale hair case independently of screen emission.

The local camera bank now copies emissive color, strength and map from the current source into the cached toon material, including removal and replacement. See [the runnable example](../packages/render3d/test/render-emission.mjs). A glowing surface still needs a real lamp to illuminate its surroundings. Compare a single cel pass with the aligned composite before retiring the latter. Keep the separate live camera and recursion guard until both feeds pass. Use the realistic look if a single pass is essential on 1.1.0.

## M3–M7 · Reuse and limits

| Area | Use now | Keep until verified |
| --- | --- | --- |
| M3 hair | Test authored coverage and flow maps independently of gloss. Inspect motion at delivery size with emitters off. | Keep lower highlight contrast and solid fallback for affected exports. Exact synthetic repeats cannot rule out moving sparkle. |
| M4 skin and shadows | Set `frame.sun.shadowFocus` around the caster **and** receiver. Its center and cube size use metres. Check normal bias and depth bias independently. Use casting spot or point lights for local shadows. | Keep shot-specific focus selection. Raising map resolution alone can miss contact. The flat fixture cannot qualify a scalp, bent elbow or curved face. Avoid compensating with albedo. |
| M5 animation | Use `bindPose3D` and `bindPoseBlend3D` from `/pose`, then `AnimationGraph3D` and `evaluatePose3D` from `/production`. Inspect writers and authored intermediate turns. | Keep each joint basis, rest pose, interruption and speech cue. The observed wrist detour improved with direction changes. A bend range does not constrain end-joint twist. |
| M6 contact | Use posed `readGeometry`, `nearestAnimatedContact3D`, `sweepAnimatedContact3D` and `sweepAnimatedSurfaces3D`. The newer `/production` export `bindSurfacePatch3D` validates supplied bounds. Check availability first. | Keep region selection, adjacency exclusions and source clearance checks. A positive distance on an open sheet cannot prove a point is outside a body. A possible interval needs review. |
| M7 views and costs | Use `bank.prepareFrameAsync`, `bank.inspect` for projection and visibility queries during its callback, and `bank.resetHistory` on cuts. Use `FrameProfiler3D` for submissions, draws, programs, memory and GPU samples when available. | Keep build manifests, camera routing, feedback exclusions and presentation measurements. GPU time can be null. Submission time is not display latency. |

**Avatarium** supplies versioned rigs, local axes, mappings, correctives, coverage and flow maps, fitted garments and baked channels. Supply conservative motion bounds only where established. Do not add an extra writer to a baked channel. **Cinemo** owns performance, staging, timing, lighting cues, shot order, masks, edits and final review. **Maverick** owns generic playback, diagnostics, rendering and contact queries. No workaround is cleared for unconditional retirement.

## Matched observations

Matched published 1.1.0 and local base before correction, then checked the local correction. Three.js 0.180.0, Edge 159.0.4402.78, Windows, WebGL2. Smoke and screen tests reported ANGLE AMD Radeon Graphics 0x1638 D3D11, system driver 31.0.12027.9001. Node 22.12.0 on Ryzen 7 5700G. Material and shadow suites did not independently identify the active adapter. Synthetic geometry, identical per-test camera, illumination, resolution and inputs. No production frame or sustained speed claim.

| Probe | Result |
| --- | --- |
| Smoke at 960 × 540, DPR 1, exposure 0 | Seeds 400/401, 312 particles. At frame 4200 of a 24 fps clock, smoke changed 57,803 pixels wide and 393,005 close. Toggling the spotlight with volume off changed zero pixels in the isolated smoke view. Enabling volume 0.1 changed 302,447 pixels. This measures a separate beam effect. |
| Two panels | Forward and reverse views changed 82,749 pixels between frames 4200 and 4202. Returning to 4200 after history reset changed zero. |
| Screens at 960 × 540 | Source red to green at camera X 0 to 0.3 m. Both uncorrected cel outputs and the blue strip were black. Corrected RGB samples were (255,0,0), (0,255,0) and (0,0,255). 24 frames passed with removal, reattachment and both authoredCel values. Four packed realistic frames matched the 1.1.0 controls byte for byte. Four packed cel frames matched the isolated correction. |
| Hair | Both builds passed 25 turn samples and 100 synthetic braid views. Ten-time 1080p synthetic orbit with history reset showed zero differences in six repeated samples per coverage mode. See the [recovered Studio comparison](benchmarks/coverage13.md) for the separate repeat failure. |
| Shadow focus | 400 × 400, 2048 map, two directions × 48 frames. Focus raised counts darkened by over 15 red levels from zero to 23,794 and 23,834 across frames. Maximum edge error ≤1.163 px and excess motion ≤0.522 px. No improvement between versions. |
| Pose | 1,380 samples per build, maximum sign-aligned component error 2.974 × 10⁻⁸. Interrupted weights 0.375, 0.125, 0.5. |
| Contact | A 10 mm sphere hit at 0.49 s. Surface crossing bracketed 0.49999237–0.50000763 s as possible. A 1 mm miss separated. A cut skipped all samples. |

### Reproduce

Use two disposable installed consumers with matching Three.js. Run from Maverick with Node 22.12 and Edge. Replace the two paths with the consumer directories. Keep build hashes with the logs. The emission assertion intentionally fails on the uncorrected baseline. Run it separately from the other suites.

```powershell
node tools/qa/pose-contact-comparison.mjs C:/baseline C:/candidate
foreach ($consumer in 'C:/baseline','C:/candidate') {
  $env:MAVERICK_RENDERER_DIST = "$consumer/node_modules/@morvillestudios/maverick/dist/render3d"
  foreach ($suite in 'atmosphere','material11','shadow12','emission') {
    node packages/render3d/test/browser.mjs "--render-suite=$suite"
  }
}
Remove-Item Env:MAVERICK_RENDERER_DIST
```

See [the atmospheric fixture](../packages/render3d/test/render-atmosphere.mjs) for positions, wind, colors, camera, blocker geometry and pixel counts. The paired motion probe is [here](../tools/qa/pose-contact-comparison.mjs). Preserve the old package and independent fallback switches until the [remaining acceptance gates](engineering/tasks/MAV-163.md) pass.
