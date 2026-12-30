# CIN-MAV-INK-01 · Shibuya Ink02 comparison

30 December 2026 · [Requirements](../SPEC-INK.md#shibuya-ink02) · [Per-shot measurements](ink02.csv). The supplied PNGs and editable book stay with Cinemo. No source artwork, models or production files were rewritten.

## What changed on the pages

Run `node --test tools/qa/ink02-evidence.test.mjs` from Maverick to verify the saved 20 shot/size/version rows, 240 repeat comparisons, original plate results, camera returns and cross-version hash exception. This checks the record only. It neither renders the scene nor verifies approval of the artwork. Use the [paired contour and tone checks](../SPEC-INK.md#shibuya-ink02) for the rendering milestone.

Read the unmodified caution and shock plates first. Both show directional surface marks on the skin and many high-frequency strands against green. Inspect the two supplied original/revised comparisons at full size and at reduced reading size.

- Page 1. In the crossing the revised background is lighter behind both figures. In the laugh and caution close-ups the white face areas separate the eyes, mouth and jaw from the dot screen. White ribbons separate the dark hair into larger shapes. Fine stray edges still need inspection against a pale background.
- Page 2. In the reaction panel the diagonal light marks across the first face give way to selected lines and solid dark shapes. The filmstrip loses faint features on the light-haired figure. The impact panel uses sharp white sleeve marks and a more legible fist silhouette. Test occlusion where the hand covers the face before adding any page accents.

For a reproducible page check, count pixels whose mean RGB is at least 240 in identical rectangles on the original and Ink02 1200 × 1800 PNGs. Coordinates start at top left. These are composition measurements, not segmentation masks or quality scores.

| Page and region | x, y, width, height | Original white | Ink02 white |
| --- | --- | ---: | ---: |
| 1 caution | 810, 825, 115, 110 | 0.96% | 70.96% |
| 1 laugh | 260, 820, 140, 125 | 1.10% | 85.77% |
| 2 reaction left | 240, 555, 140, 170 | 12.41% | 69.90% |
| 2 reaction right | 760, 555, 140, 170 | 1.24% | 86.72% |

The same crops also show why one global contrast adjustment is inadequate. At mean RGB ≤32, the dark share falls from 16.87% to 10.63% in caution but increases from 3.83% to 4.91% in laugh. In the reactions it falls from 22.56% to 17.89% on the left and increases from 5.34% to 6.93% on the right. Inspect the line, shadow and tone plates separately before comparing the composite. Keep these percentages as observations only. Cinemo can change the composition independently.

Verify the exact inputs before repeating this comparison. These are SHA-256 hashes of the PNG files, distinct from the raw capture hashes in the CSV.

| File | Original | Ink02 |
| --- | --- | --- |
| 0001.png | `c4dde7e44b03470f6d387fddca63b0e25d576ba837e6dcdeaae554618e27b5ab` | `e361b967ac462c0a97c79c1edbcfc16788e64a84f588c0bac82d6fb209da8289` |
| 0002.png | `37dbe45cc25bf540120a25a56914d5050dfd61a6aaf545a3f50f5a71f35f0d02` | `c4a8cb9f30ee169093579b65fb43ef515a45e749524ba3f21f51a12e6c36ba5a` |

## Matched engine control

Cinemo 0.3.0 checkout, 0.4.0 study. Use the authorized Shibuya-Lone-Wolf Street Round 554 export, Avatarium 0.14.0-rc.1 at 7f371d9. Verify all four GLBs against cast.json before loading. Production/wolfScene.js SHA-256 8bf682d3dcb23799f37c68136082c974f43e1d1ed6d2d863cab420afa3533318. Reuse its framing, Soft lights, green background, poses, expressions and clip times. Retain the jab at 1/6 s. Skip saving, page compositing and lettering. Process crossing, caution, laugh, shock and contact1 in this order, each at 1× then 2×. Use anime, four bands, 1.15 panel pixels of ink width and the same brush settings at both sizes. This is the fixed-width control.

Test Cinemo's locked published 1.2.1 then independently installed 1.3.0 candidate bf08e7eb, Three.js 0.180.0, Edge 159.0.4402.78, RTX 3060 WebGL2 ANGLE D3D11. Use a fresh page and viewport per version, reuse the camera bank within a run. Prepare and capture once, then time 12 more beauty captures including CPU readback with comparisons outside the timer. Orbit each camera about its target around world Y by −0.02, 0, +0.02, 0 and −0.02 radians. Reset history and compare the original view again. This tests camera return only. See the [reverse clip control](#reverse-clip-control) for a separate test of actor motion.

| Engine | Output | Capture p50 / p95 ms | Exact repeats | Exact camera returns |
| --- | --- | ---: | ---: | ---: |
| 1.2.1 | 1440 × 810 | 12.5 / 30.2 | 55/60 | 4/5 |
| Candidate | 1440 × 810 | 11.9 / 16.8 | 58/60 | 5/5 |
| 1.2.1 | 2880 × 1620 | 24.6 / 37.6 | 33/60 | 1/5 |
| Candidate | 2880 × 1620 | 27.1 / 39.9 | 26/60 | 2/5 |

All five first captures per version matched the original 1440 × 810 PNG pixels exactly. Nine of ten first image hashes matched between versions. The exception was double-size shock. No original 2× plates were supplied. Every inexact camera return differed by at most one level per channel. The CSV records changed channel counts for each repeat. Each RGBA8 output alone occupies 4,665,600 or 18,662,400 bytes. Peak GPU memory was not measured. These short sequential samples establish a baseline only. They cannot demonstrate a speedup or a native Ink02 implementation.

## Existing public API and migration

With the host's loaded studio viewport, frame and directed panels, use this JavaScript call sequence on both tested versions. The caller owns loaded model leases and the viewport.

```js
import { createCameraBank } from '@morvillestudios/maverick/cinematic'

export async function captureControl(view, scene, panels) {
  const bank = createCameraBank(view)
  try {
    const views = panels.map(p => ({
      ...p, look: 'anime',
      settings: { ...p.settings, look: 'anime', bands: 4, inkWidth: 1.15 }
    }))
    bank.resetHistory()
    const result = await bank.prepareFrameAsync(scene, views, {capture: true})
    if (result.status !== 'ready') throw Error(result.status)
    return bank.capture(scene, views, 'beauty')
  } finally {
    bank.dispose()
  }
}
```

The strict TypeScript equivalent uses the installed camera bank signatures.

```ts
import { createCameraBank } from '@morvillestudios/maverick/cinematic'

import type { Panel } from '@morvillestudios/maverick/cinematic'
type View = Parameters<typeof createCameraBank>[0]
type Scene = Parameters<ReturnType<typeof createCameraBank>['capture']>[0]
export async function captureControl(view: View, scene: Scene, panels: readonly Panel[]) {
  const bank = createCameraBank(view)
  try {
    const views: Panel[] = panels.map(p => ({
      ...p, look: 'anime',
      settings: { ...p.settings, look: 'anime', bands: 4, inkWidth: 1.15 }
    }))
    bank.resetHistory()
    const result = await bank.prepareFrameAsync(scene, views, {capture: true})
    if (result.status !== 'ready') throw Error(result.status)
    return bank.capture(scene, views, 'beauty')
  } finally {
    bank.dispose()
  }
}
```

Existing passes are beauty, alpha, depth, normal, id, shadow and motion. Shadow does not establish a selected ink fill. Keep the original book and Ink02 treatment. Manual lash, jaw, hair and clothing strokes are bound to the projection. Re-register them when framing changes. Replace each equivalent host operation only after native pass registration, print, motion, repeat and artist review. Avatarium supplies optional semantic guides. Cinemo retains lettering, balloons, page layout, focus rays, sparkles, impact accents and publication. No workaround can be retired from this comparison alone.

## Reverse clip control

Use the same five shots, both sizes and camera settings above. For each motion add offsets of −2, −1, 0, 1 and 2 frames at 24 Hz to its own original time. Save independent copies of the five returned RGBA arrays. Seek back through 2, 1, 0, −1 and −2 and compare each capture against its corresponding forward sample. Include the stationary turnaround in the count. For the ordinary camera bank, reset history and return to the original time separately.

An initial caller mutated the actor list on the same frame object. Crossing stayed frozen. Exclude this run. The bank can reuse evaluated geometry when the frame identity is unchanged. Submit a fresh frame for every pose. On both versions all 40 noncentral samples per version changed at least 298,674 channel values against their own center reference.

```js
// This fixture uses weighted actor motions with absolute clip times.
function poseAt(scene, offset) {
  return {
    ...scene,
    actors: scene.actors.map(actor => ({
      ...actor,
      motions: actor.motions?.map(m => ({ ...m, seconds: m.seconds + offset / 24 }))
    }))
  }
}
const pixels = bank.capture(poseAt(scene, -1), panels, 'beauty').rgba.slice()
```

| Ordinary beauty | Output | Reverse capture p50 / p95 ms | Exact reverse | Exact original return |
| --- | --- | ---: | ---: | ---: |
| 1.2.1 | 1440 × 810 | 13.7 / 28.4 | 20/25 | 5/5 |
| Candidate | 1440 × 810 | 9.7 / 18.8 | 23/25 | 4/5 |
| 1.2.1 | 2880 × 1620 | 20.1 / 31.1 | 16/25 | 4/5 |
| Candidate | 2880 × 1620 | 22.6 / 29.6 | 21/25 | 3/5 |

Every reverse mismatch peaked at one byte level. The candidate missed twice on contact1 at 1×, three times on contact1 and once on shock at 2×. Both versions fail exact repeat. These are short sequential observations of the existing anime look. They do not qualify native ink, establish a performance improvement or replace the longer INK-08 animation suite.

For the candidate [offline beauty API](../HANDOFF-130.md#repeating-an-export-frame), use a dedicated studio canvas, prepare the same panels on its view and await each capture sequentially. Compare the four-sample result with its own forward frames. Both sizes matched all 25 reverse samples and all five original-time returns per size. Median / p95 capture took 139.0 / 265.3 ms at 1440 × 810 and 511.0 / 651.8 ms at 2880 × 1620. This supports repeatable still export on these shots only. The sampling pattern differs from ordinary beauty. Check line quality separately before relying on it for print. Keep live rendering and the host treatments unchanged.
