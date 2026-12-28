# Rendering and contact handoff for 1.2

## INTEGRATION12-04 Moving close-up shadows

Use [focus sunlight](benchmarks/avatarium11.md#av11-01--focus-sunlight-for-an-extreme-close-up) for a small region. Keep the caster and receiver in a light-aligned cube throughout the motion. The test uses a 50 mm cube around the subject and a 2048 map in a 400 px orthographic view spanning 38 mm. Focus defaults to zero normalized depth bias and a world-space normal bias of three map texels, about 0.0732 mm here. Without focus the studio defaults remain a 10 m span, −0.00035 normalized depth bias and 6 mm normal bias. Excluding a distant caster is expected with tight bounds. Remove `sun.shadowFocus` to restore the original settings.

The [moving lid test](../packages/render3d/test/render-shadow12.mjs) holds the receiver fixed and moves a synthetic caster 4 mm above it. Compare each frame to shadow-off using a red-channel decrease greater than 15. For each light direction the 22 × 28 window covers 24 opening and 24 closing frames. Follow the majority-shaded row boundary inside the window, switching sides as the opposite edge clips. The geometric reference includes the caster thickness and the light slope. Step errors compare adjacent observations of the same edge.

| Light X and Y | Default shaded pixels | Focused pixels out of 29,568 | Maximum edge error | Maximum step error | Residual channels after removal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Positive | 0 | 23,794 | 1.156 px | 0.522 px | 0 |
| Negative | 0 | 23,834 | 1.163 px | 0.522 px | 0 |

The published 1.1 and isolated engine runs produced matching [measurements](moving-shadows12.json). Each edge entry records the observed and projected bottom-origin coordinate in pixels and the count of contiguous majority-shaded rows. No reversals or detached rows were observed. The owner approved maximum errors of 2 px for the edge and 1 px for excess motion per step. The installed 325ed33d archive passed both enforced limits across 96 frames and reproduced the recorded positions exactly. Avatarium owns visual review with anatomical assets.

## INTEGRATION12-05 Conservative motion guarantees

Use `bindSurfacePatch3D` for independently versioned motion guarantees. Preserve existing direct `MovingSurface3D` callers that already guarantee all vertex speeds and topology. The binder does not calculate a speed from observed frames.

```ts
import {
  bindSurfacePatch3D, sweepAnimatedSurfaces3D,
  type SurfaceGuarantee3D, type SurfaceSample3D, type MovingSurface3D
} from '@morvillestudios/maverick/production'

export function checkPatch(
  guarantee: SurfaceGuarantee3D,
  evaluate: (seconds: number) => SurfaceSample3D,
  other: MovingSurface3D,
  cuts: number[]
) {
  const surface = bindSurfacePatch3D(guarantee, evaluate)
  return sweepAnimatedSurfaces3D(surface, other, guarantee.start, guarantee.end, {cuts})
}
```

Supply `asset`, `revision`, `patch`, `topology`, `space:'world'`, `distance:'m'` and `time:'s'` independently from the guarantee and the evaluated sample. The guarantee adds inclusive `start`, `end` and `maxSpeed` in metres per second. A sample adds the requested absolute `seconds`, `positions` and optional `indices`. Change topology IDs on reordered vertices or membership changes. Use `transformSpace3D(...).point` to move local vertices into world space before supplying them. The bound must already account for all rotation, signed scale and deformation.

The [fixture](../packages/render3d/test/surface-guarantee.test.mjs) preserves the original [93-sample double crossing](CINEMO-11-CONTACT.md) and checks mirrored nonuniform motion and deformation in both directions. Separate controls stay separated. Cuts stop before evaluation. Treat validation errors and unknown guarantees as unresolved. A possible interval does not establish penetration. Avatarium supplies guarantees and Cinemo owns shot cuts and proxy retirement.

## INTEGRATION12-06 Interrupted capture

Follow [camera-bank recovery](CINEMO-11-RECOVERY.md). Restore host-owned video, captions, lookup texture, seeded particles and previous-frame history before restarting the full shutter sequence. Keep the same sample order, seed and times. Never combine partial exposures.

The [interrupted capture test](../packages/render3d/test/render-take12.mjs) uses a WebGL2 bank, two panels and a constant 24 fps source with offsets of zero and half a second. Both forced losses at the second shutter sample rejected the pending exposure. The two retries matched all 122,880 bytes per output for beauty, alpha, depth, normal, ID, shadow, motion and exposure. Object tables and labels matched. All five host resource sets closed. Cinemo owns the delivery retry policy.

Run `node packages/render3d/test/browser.mjs --render-suite=shadow12` and repeat with `--render-suite=take12`. Point `MAVERICK_RENDERER_DIST` to the installed package's `dist/render3d` directory. These checks are independent of film production and physical performance qualification.
