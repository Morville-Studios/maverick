# Scene lighting and camera-bank bounce · 1.0.0

019-C1, C2 and C3 / Cinemo M01. See the [numeric evidence](../benchmarks/lighting-019.json) and [camera pass formats](CAPTURE-019.md).

## One sample, all panels

Use `prepareSceneLighting3D` from `@morvillestudios/maverick/production` after resolving the actor poses, node transforms and lights for the frame. It produces a fresh frame and camera panels. Keep the original authored inputs and recompute from them when anything changes. Never feed the previous result into the next call, which would append lights again.

```ts
import { prepareSceneLighting3D } from '@morvillestudios/maverick/production'
import { createCameraBank } from '@morvillestudios/maverick/cinematic'

// The scene already contains a floor, a moving door and a local
// reflection probe for a metal ball. The caller owns the view and clock.
const bank = createCameraBank(view)
try {
  const sample = prepareSceneLighting3D(frame, panels, {
    receivers: ['floor'],
    grid: irradianceGrid,
    lights: [{ position: [1, 2, 0], radius: 4, color: [1, 0.4, 0.2] }],
    blockers: [{ node: 'door', transmission: 0 }],
    follow: [{ probe: 0, node: 'ball' }],
    lamps: [{ kind: 'spot', position: [1, 3, 1], intensity: 12, shadows: true }],
    effects: { contacts: 0.5, indirect: { radius: 2, samples: 48, strength: 1 } }
  })
  bank.render(sample.frame, sample.panels)
} finally {
  bank.dispose()
}
```

Reuse a single bank across the game loop and dispose it at shutdown. When negotiating a graphics session, specify `requires: ['cinematic']` before opening the view. This uses the compatible WebGL2 renderer. A forced incompatible backend must report the requirement to the caller. No WebGPU camera-bank performance or image claim follows from these results.

- Use `grid` for trilinear, region-aware baked irradiance at each selected primitive’s current world center. Keep texture lightmaps in the camera panel surface settings. A bake is inexpensive to sample but does not respond to a moving light on its own.
- `lights` are additional finite-range linear RGB diffuse sources on eligible node materials. Keep their units separate from the studio `lamps`, which can also illuminate actors. Use `frame.sun.shadows` to enable scene shadows and set `shadows` on shadow-casting spot or point lamps. Set panel `settings.contacts` for visible-surface contact darkening. Explicit panel settings take precedence.
- World-space blocker bounds follow the parent transforms, as in room collision. They attenuate the local diffuse emitters and exclude the receiving primitive itself. Use conservative authored box proxies for complex occluders. Region IDs prevent probe interpolation across closed walls. Existing material programs, opacity, local probe assignments, disabled materials and screen nodes stay under the author's control.
- Receiver tables have 256 emitters and 16 blockers maximum per material including local additions. A full table uses 12,288 bytes. Select receivers explicitly in large scenes. Refresh of up to four authored reflection probes happens on each prepared sample. Bind positions to a node or an unattached actor root. Include animated actors in the probe's contributors for off-camera reflections. Cube capture costs six faces per probe. Preserve a static capture by rendering the original frame instead.
- Screen bounce and contact shading operate on the current view. Cube probes supply offscreen reflections and optional roughness filtering. Existing bounded proxy rays are appropriate for authored planar or spherical test geometry. No complete scene ray tracing is implied. See the [existing effect comparisons](../benchmarks/renderer-018.md).
- To roll back, submit the original authored frame and panels. Disable indirect light with `strength: 0` or omit the setting.

## Tabletop correction

The old gather repeatedly sampled glints in the same spiral pattern for adjacent pixels. The corrected pass limits HDR contributions only in the indirect estimate, interleaves sampling phases, checks intervening depth and reconstructs diffuse lighting with a receiver-plane filter. The direct MSAA target, lens output, material data, triangle counts and requested taps per irradiance cell remain unchanged. This is an approximation from visible color and depth. It cannot fully separate specular and diffuse radiance or see hidden emitters.

One lazy, reusable irradiance texture stores the low-frequency field at one sixth of each panel dimension, rounded up. At 1080p this is 320 × 180 and 460,800 bytes for RGBA16F or 230,400 for the RGBA8 fallback. The latter checks depth directly. The camera bank disposes the resource. There is no previous image input. Small lights near silhouettes and disocclusions should still be reviewed on target devices.

The standalone tabletop test uses the documented 44 mm camera, 20.25 mm sensor height, 0.354 m tabletop, orange emissive sphere and lights. Results below use the added red channel after subtracting the direct-only control. Peak is the largest absolute difference from four neighbors three pixels away inside a 970 × 221 tabletop region. Warm spill is mean added red minus added blue in that region. Units are 8-bit channel levels.

Samples / strength | Peak before | Peak after | Warm before | Warm after
---|---:|---:|---:|---:
48 / 4 | 36.25 | 2.50 | 23.17 | 23.05
128 / 4 | 37.25 | 1.75 | 24.28 | 23.01
128 / 1 | 25.00 | 1.50 | 6.67 | 6.23

At ±4 mm lateral camera displacement the largest mean change in the added red channel fell from 0.357 to 0.242. Direct-only hashes matched. A cut and return matched exactly. The original moving-wall check measured 0.282/5.752 and 0.509/5.986 blocked versus unblocked response outdoors and indoors, within the existing 35% limit.

At 1920 × 1080 on the reference Radeon PC with Edge 159, 30 warm-up and 120 measured frames moving the camera at 48 taps gave frame intervals of 14.8 ms p95 and 17.0 ms p99. GPU timings were 10.75 and 11.78 ms. The earlier unfiltered run measured 26.2 and 31.6 ms for frame intervals. Timing varies with system load. Cold shader creation and synchronous capture are separately recorded. These timings apply to the tabletop, not the dense actor and reflection workload.

## Reproduction and open evidence

After building, run the following individually. Set `MAVERICK_RENDERER_DIST` to the absolute installed package renderer directory for a packed check.

```sh
node packages/render3d/test/browser.mjs --render-suite=table-bounce
node packages/render3d/test/browser.mjs --light-graph
node packages/render3d/test/browser.mjs --render-suite=transition19
node packages/render3d/test/browser.mjs --render-suite=pass-values
```

The six existing 1080p WebGL2 indoor/outdoor controls matched the archived hashes. Twelve additional frames covered the animated Celia model, a moving occluder, colored diffuse and studio lights, glass, reflection and shadows at realistic, cel and anime settings. Each preset’s first and final images matched and each midpoint was distinct. Contact and indirect light changed RGB with no alpha differences in the control. Readback includes synchronous transfer and cannot certify real-time motion. Human approval of skin, hair and motion, plus matched backend evidence and device acceptance, remain separate.
