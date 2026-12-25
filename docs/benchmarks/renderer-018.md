# Browser renderer checks for 0.18

Run `npm run build` at the repository root. In `packages/render3d` run `node --experimental-websocket test/browser.mjs --render-suite=particles` and repeat with `--render-suite=trails`. The checks serve the built renderer on loopback. Set EDGE to your browser path where needed. Unit checks run with `node --test test/particle-system.test.mjs test/particles.test.mjs` after the package build.

## Particle effects

Import these APIs from `@morvillestudios/maverick/production`. Choose `new ParticleEmitter3D(options, undefined, 'gpu')` for any built-in visual effect. The default stays CPU. A per-particle capture ID selects CPU transforms for independent IDs. Sampling a GPU effect evaluates its CPU reference lazily and never uploads those poses for the ordinary beauty draw.

For gameplay contacts call `step()` once per fixed simulation tick. The same contact queries support sphere, capsule and box colliders. A positive point strength attracts with linear falloff to the supplied radius. Grid samples use three floats per cell in X-fastest order. Keep modules deterministic for replay. A child starts at the triggering event and first integrates the next tick. The capacity limits live states and `dropped` counts overflows. A particle encountering 16 contacts in one tick stops moving for the rest of that tick. `seek` rebuilds state silently. `reset` starts a new event sequence.

```ts
import type { Viewport3D } from '@morvillestudios/maverick/render3d'
declare const view: Viewport3D
import { ParticleSystem3D, ParticleTrails3D } from '@morvillestudios/maverick/production'

const fx = new ParticleSystem3D([{
  id: 'spray',
  seeds: [{ position: [0,1,0], velocity: [1,-2,0], color: [1,.8,.2], lifetime: 2 }],
  contacts: [{ kind: 'plane', id: 'floor', point: [0,0,0], normal: [0,1,0], response: .7 }],
  children: [{ when: 'collision', emitter: 'mist', count: 2, lifetime: .2 }]
}, { id: 'mist' }])
const trails = new ParticleTrails3D({ capacity: 3, samples: 12, width: .05 }).attach(view)
// Call from the existing fixed update.
fx.step()
trails.update(fx.states)
// Release at teardown.
trails.dispose()
```

A positive width creates ribbons using the supplied side direction, defaulting to world Y. Omit width for one-pixel trails. Supply indexed or unindexed triangle positions as `mesh` to draw instanced heads. Omit an inactive serial or change its generation when respawning. Clear histories with `trails.update([])` before rewinding.

| ID | Evidence from the isolated Edge WebGL2 and Node checks |
| --- | --- |
| G052 / P24 | [36 measurements](particle-kernels-018.json) at 128 × 96. Each pair is CPU mode then GPU mode in ms. Init includes first draw and readback. Submit, GPU and readback are separate p95 values. Across 2,160 paired frames the maximum frame mean absolute RGB error was 0.00003405 or less on a 0–1 scale. Exact sampled states, no steady GPU buffer updates and successful context restoration in all 36 combinations. |
| G053 | 1,000 seeded plane and sphere crossings, 1,000 unique collision callbacks, 500 bounces, 500 deaths, contact coordinates within 0.000001 m. |
| G054 | 1,024 trajectories over 120 ticks against independent scalar integration with each field disabled in turn. Every coordinate within 0.000001 m. |
| G055 | 100 ordered birth, collision and death triples. All 600 children inherit color and velocity exactly. No external replay on seek. |
| G056 | 100 simultaneous line trails, ribbons and mesh heads in three 240-frame runs. Maximum endpoint error 0.5 px. No cross-respawn segments. Geometry count returned to zero after each run. |
| G057 | Two linked emitters with three ordered modules. Both 600-tick runs matched analytic state within 0.000001 and exact event order. Rejects cyclic modules and subemitter dependencies. |

## Runtime visibility and simulation

Use the production subpath. Run `node --test test/runtime-visibility.test.mjs` and browser suite `workloads`.

- G028. Submit `submitEffectRays3D(view, rays, surfaces)`, then call its returned function before the next submission on that view. Keep the input lists immutable until readback. Missing float targets, lost contexts or superseded batches return undefined. This supports a single specular bounce against analytic proxy planes and spheres. Use physics queries for gameplay. Edge returned the expected hit and mirror IDs on 100 reflected, blocked and missed rays, maximum distance error 0.000000168 m. GPU p95 was 0.09532 ms over 120 measured draws. Separate synchronous readback p95 was 2.7 ms.
- G029. Create `TexturePages3D` with a pinned RGBA8 root. Call `request(tile, loader, signal)` to stream fine pages. Resolve `resolve(tile).texture` into the node material program after streaming and before drawing. Tile coordinates start at the lower left, level 0 is the full image, level 1 is 2 by 2, and so on. The cache bounds resident RGBA8 payload and borrows shared UV crops. Hosts bound concurrent transfer memory separately. The 16,384² traversal reversed ten times and cancelled 110 of 1,100 requests. Every sample resolved to populated bytes with the expected UVs. A further 180 requests exercised eviction at exactly 64 MiB. Unload left zero pending and resident pages including a late loader completion.
- G030. Use `visibleObjects3D(view, objects, panels)` before constructing a frame. Supply conservative world-space spheres and convex opaque polygons. Split walls around openings, disable open doors and recalculate on every view. In the ten-room test all 120 views returned exactly the independently expected IDs from 1,000 candidates. No hidden submissions remained.
- G034. Pass an interleaved Float32Array of x, y, vx and vy to `await integrateMotion3D({state, steps:120, dt:1/120, drag:.99}, view)`. Omit the view to force CPU. A job snapshots input, supports AbortSignal, and falls back to CPU replay on context loss. All 65,536 elements matched exactly after 120 steps. Both paths cancelled and the restored viewport ran another GPU job. This verifies the approved bounded operation. General compute and hardware ray tracing remain outside the evidence.

## Local light and irradiance

Use `materialProgram: { layers: [], lighting }` on a box or sphere. Supply `ReceiverLighting3D` from the production entry point. All positions are world coordinates in metres and source colors are linear RGB. Source intensity falls off as the square of one minus distance divided by radius and includes the receiving cosine. Up to 256 sources and 16 thin or transmissive axis-aligned blockers are supported. Limit work with a conservative `bounds` sphere around the receiver. Excluding visible fragments from this bound can cause missing light. Use `opacity` on the program for a translucent receiver.

```ts
import type { ReceiverLighting3D } from '@morvillestudios/maverick/production'
const lighting: ReceiverLighting3D = {
  bounds: { center: [0,0,0], radius: 1 },
  lights: [{ position: [2,1,2], radius: 5, color: [1,.4,.1] }],
  blockers: [{ min: [1,0,0], max: [1.004,3,2], transmission: .1 }],
  cloud: { center: [1,0,0], normal: [0,1,0], radius: 4, opacity: .6 }
}
```

Use `lighting.probes = { grid, anchor: position, region: roomId }` for an object sampling a supplied volume. Float32 RGB triples use X-fastest indexing. Supply Uint16 region IDs to prevent interpolation across walls. The sampler normalizes weights over eligible corners and returns zero if none qualify. Omitting the region uses the nearest probe's ID. Move the cloud center with time to project a soft shadow over direct illumination. Remove the program for the original path.

The Edge WebGL2 `lighting` suite used 256 × 192 pixels.

| ID | Measured result |
| --- | --- |
| G019 / P18 | Two interior and two exterior fixtures, 120 frames each. Offscreen emitter, 4 mm wall, half opacity and opaque receivers, camera cuts. Maximum sampled channel error 1 versus the linear-light reference. Zero blocked residual, immediate response, exact cut return and disabled frames. Full enabled GPU p95 0.164 ms. |
| G020 | 20 receivers sampled 240 times each from a 4³ RGB volume. Maximum decoded linear error 0.00438. Region separation also checked at cell boundaries against an independent CPU function. |
| G024 | 256 moving lights over 120 measured frames. Exact RGB equality. Exhaustive GPU p95 1.443 ms, bounded 0.274 ms or less. |
| G025 | 240 projected shadow positions. Maximum centroid error 0.0071 px, transmittance error 0.0057 or less. Clearing the layer restored the original image. |

## Local reflections

Set `frame.reflectionProbes` to one through four probes with disjoint frame node receiver IDs. Keep the existing singular `frame.reflectionProbe` for legacy scenes. A live group may contribute selected rows without splitting its draw list for the main view. Omit blur for the previous sharp filtering. A blurred probe generates mip levels and samples them using surface roughness. Local reflections include geometry outside the main camera by construction.

```ts
import type { Frame3D } from '@morvillestudios/maverick/render3d'
declare const frame: Frame3D
frame.reflectionProbes = [{
  position: [0,1,0], receivers: ['visor'], size: 128, blur: true,
  contributors: { instances: [{ group: 0, indices: [2, 5] }], nodes: ['light-card'] }
}]
```

The Edge WebGL2 `probes` suite compared filtered instances with physically isolated guests. G021 / P19 used four targets and overlapping receivers, rotated through a group of 20 over 120 frames, and returned exact pixel and centroid agreement across a cut. The empty probe had no self-reflection. Texture count dropped from five to one on disabling the four targets. G022 moved the camera over 120 frames. Horizontal highlight spread increased from 5.41 to 5.68 to 10.19 pixels at roughness 0.02, 0.35 and 0.72. Offscreen guests matched isolated images on every frame.

## Projected decals

Use `SurfaceMarks3D.project(mark, receivers)` for static world triangles. The mark adds projector depth, optional receiver IDs and material channels to the existing tangent mark. Pass counterclockwise triangles, world coordinates and each patch's base material. Update with absolute seconds for replay. Calling `discardBefore(seconds)` frees expired projected geometry when the replay window moves forward. Dispose the effect at teardown. For inspecting generated positions and UVs without attaching a view, use `projectMark3D`. For blending linear color, world-space normal, roughness, metalness, occlusion and emission use `blendDecal3D`.

Run `node --test test/projected-marks.test.mjs`. G031 / P22 exercised 100 clipped projections per cycle across 45°, 90°, 135°, stepped and curved joins for 50 cycles. Seam coordinate discontinuity was under 0.001 px at 1920 px texture width. Excluded and back-facing receivers contributed no triangles. Rewind matched geometry exactly. Advancing the discard window retained zero projected meshes. G032 validated individual and combined channel values within 0.000001 over 100 samples per channel, including normalized directions. Untouched properties were identical.
