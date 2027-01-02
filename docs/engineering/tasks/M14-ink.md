# MAV-165 implementation record

31 December 2026 · The [original ten checks](../../SPEC-INK.md#acceptance-ledger), [consumer evidence](MAV-165.md) and M14-02–04 remain binding.

Inspected Three.js 0.180.0 and the [release review](M14-GPU-01.md), CameraBank.capture, paint, optics, display readback and Avatarium's v1 primitive and vertex schema. The seven existing capture passes provide top-left registered color, coverage, depth, normals, shadow and object labels. They contain neither material identity nor persistent stroke direction. Reuse the authoritative rendered data and make additional authoring inputs explicit. No new renderer, package, asset generation, defaults or label changes.

The [OutlinePass](https://threejs.org/docs/pages/OutlinePass.html) selects objects. [HalftonePass](https://threejs.org/docs/pages/HalftonePass.html) processes RGB. Neither supplies the requested editable plates, guides and deterministic tiling. An upgrade would confound existing controls. [Tonal art maps](https://hhoppe.com/proj/hatching/) give scale coherence with extra textures and surface parameterization. Start with procedural masks and explicit surface coordinates. Use the [separation of lines and tones](https://help.clip-studio.com/en-us/manual_en/390_filters/Convert_to_lines_and_tones_(EX_only).htm) and the existing specification's Grease Pencil visibility and Freestyle pressure references. Direct access to those two Blender manual pages was unavailable on this recheck. No dependency, eligibility or license change. Recheck advisories with the release audit.

This is an opt-in local image operation on registered passes. It trades synchronous readback and CPU work for editable deterministic output. Keep real-time looks for gameplay until separately profiled. Roll back by omitting the illustration operation. Do not remove Cinemo's finishing controls or infer a missing material, guide, depth, artist decision or validation.

## 1 January 2027 · resumed qualification

Check strict binary output after alpha and mask allocation in the current source. Follow the producer's [signed group rules](https://github.com/adonisv79/avatarium/blob/main/docs/ILLUSTRATION.md#asset-proposal-v1) on visible deformed rows. Do not infer membership from triangles or materials. A lock identifier alone cannot draw a line. Test companion fibers, reduced rows without parents, ungrouped artwork and distinct primary locks with real depth separation. Retain the paired GLBs, original print and animation gates and consumer controls. Keep technical measurements separate from visual review.

For a registered surface map, follow [the source flow contract](https://github.com/adonisv79/avatarium/blob/main/docs/ILLUSTRATION-GUIDES.md) with the same inverse UV differential used for the V tangent by [Three r180](https://github.com/mrdoob/three.js/blob/r180/src/core/BufferGeometry.js). Three's computeTangents supplies a 3D tangent on indexed geometry. Paint samples local UVs inside a material. Neither resolves projected positive V across a visible deformed lock in the supplied registered map. Reuse the existing ink surface and flow fields, reject cross-lock differences and skip constant or degenerate derivatives. No extra scene draw or new runtime requirement.

## Clean color and seek review · 2 January 2027

Run `node tools/qa/clean14.mjs <isolated-install> <Concert-v1-r1>` with the local QA Playwright module available. The test reads the licensed inputs in place, pins both grouped Clean exports and views12.json, and launches a fresh Edge session per style. For the optional precision comparison add `--authored-only --precise`. Use `--inspect` once to retain a review frame under .artifacts/clean14. No production project, authoring tools, model rebuild or recoloring required.

Use `createViewport(canvas,{studio:true,authoredCel:true})` for assets that rely on vertex paint, opacity and clear surfaces. Use a cel camera panel with `settings.float32Blend=true` for precision-sensitive exports on supported devices. Handle an unavailable floating-point target explicitly. Preserve ordinary defaults. The authored setting changes more than vertex color, so these results do not isolate a single material attribute.

Edge 159, RTX 3060 D3D11. Both models, Laugh camera without the directed head offset, 1440 × 810, Walk at 47/60 s, side 1.2 radians, rear π, 46.5/60 s and return. Measure upper-left crops (640,171) 112 × 47 and (678,327) 59 × 27. Bright requires every channel above 200 and dark every channel below 80. The initial diagnostic retained the head rotation and missed the target. Exclude clean10 from the matched comparison.

| Walk style | Crown RGB mean | Bright crown | Dark eye | Bright eye |
| --- | --- | ---: | ---: | ---: |
| 1.2.1 and mixed08 cel | 190,191,192 | 2063 | 0 | 135 |
| 1.2.1 and mixed08 realistic | 175,170,152 | 31 | 188 | 5 |
| 1.2.1 and mixed08 anime | 166,161,150 | 129 | 34 | 1 |
| mixed08 colored illustration from realistic | 153,151,134 | 1257 | 796 | 6 |
| mixed08 authored cel | 158,145,115 | 0 | 224 | 5 |
| mixed08 authored cel with float32Blend | 158,145,115 | 0 | 222 | 5 |

Both models gave the same crop counts. Inspection of the authored control shows warm strands, brown irises, dark pupils and catchlights. The isolated outer strand is still visible on the original asset. Avatarium owns the geometry. Artist approval and production integration are separate.

Local clean11 receipts matched 28/30 whole-frame hashes between 1.2.1 and mixed08. Original cel Walk and grouped realistic half frame differed. The candidate's default cel control changed three pixels by one level on return. Both authored returns matched in clean12 but clean13 changed one original pixel by one level. Do not close ordinary repeatability. With the existing precision option, all ten image hashes agreed across three fresh launches and all six return checks matched (prec14-1 through prec14-3). These results qualify the named input and settings only. No speed or device-wide guarantee.

## M14-04 · Archived repeatability checks

Rechecked all 42 Jacket-34 PNG digests against receipt fb09d69a and compared decoded pixels by key, keeping the first occurrence as reference. Original cad085683 differed by one level at (724,210) in return-control and (675,315) in seam-half-again-control. All other original returns and all eleven df0a87a112d1 trial returns were exact. These are producer captures. Avatarium removed the temporary trial GLB after its test. Keep that exact trial replay open until the matching GLB is supplied. Run the control separately with `--jacket` and include the second model with `--jacket --trial=<path>` once available. The tool checks both input digests before paired playback.

Control-only replay. The [installed comparison](../../../tools/qa/clean14.mjs) reused the original 21 poses, clip times and view changes with no replacement trial asset. All 21 world matrix and geometry hashes matched across arms. No conflicting morph writers. 1.2.1 changed two pixels by one on walk-again-control. The candidate changed one pixel by one on seam-half-again-control. These new runs do not reproduce both original failures in one launch. With `--jacket --precise` all 33 returns matched in three launches, including relaxed 0.28 s, and all 21 hashes agreed across launches. All 21 images differed from the ordinary output. Keep the original images for comparison. Do not infer garment fit, creative approval or exact ordinary parity from the precision runs. Local receipts jacket14-* and jprec14-*.

Rowan f05a87bb. Decoded the archived 448 px tile sheets and compared rowan with rowan-repeat, same coordinates. visual-uZ7CB9 neutral changed 8 pixels, first at (1140,208). visual-J8V95l neutral changed 14 at (1542,560) and surprised changed 12 at (1142,153). visual-u3sIRX clay changed 14 at (1542,560). Each maximum difference was one level. Keep both device checks and same-input target versus display readback open. The editable study belongs to Avatarium. The separate motion fixture cannot establish image repeatability.

## Using the candidate

Use the camera bank for live realistic, cel and anime previews. For editable ink, freeze a frame and call `captureInkFrame` once for color, coverage, object labels, depth, normals and shadow. Change styles with `illustrate` on that capture. For a browser JavaScript example, import [check](../../../packages/render3d/test/render-ink14.mjs) into a project with the candidate installed and call `const picture = await check()`. It needs no model. The TypeScript version below accepts an optional local GLB. Pass a dedicated canvas and read `picture.layers.final` as straight RGBA bytes. The operation releases its camera bank and viewport after capture.

```ts
import { createViewport, type Frame3D } from '@morvillestudios/maverick/render3d'
import { createCameraBank, captureInkFrame, illustrate, inkPasses,
  type InkPreset, type Panel } from '@morvillestudios/maverick/cinematic'

export async function inkExample(canvas: HTMLCanvasElement, preset: InkPreset, actor?: ArrayBuffer) {
  const view = createViewport(canvas, { studio: true })
  try {
    view.resize(512, 384, 1)
    if (actor) await view.loadGLB('actor', actor)
    const frame: Frame3D = {
      camera: { kind: 'perspective', position: [0, 1, 4], target: [0, 1, 0], fov: .7 },
      ambient: 1,
      nodes: [{ id: 'box', shape: 'box', position: [-.7, .5, 0], color: 0xdc9966 }],
      actors: actor ? [{ asset: 'actor', id: 'guest', position: [.4, 0, 0] }] : []
    }
    const panel: Panel = { id: 'main', rect: [0, 0, 1, 1], position: frame.camera.position,
      target: frame.camera.target, fov: .7 }
    const bank = createCameraBank(view)
    try {
      const plates = captureInkFrame(bank, frame, [panel], 'first')
      return illustrate(plates, { settings: { preset }, passes: inkPasses })
    } finally { bank.dispose() }
  } finally { view.dispose() }
}
```

- Choose `clean` for binary black and white, `pencil` for broken strokes, `manga` for dots, `detailed` for crossed hatching, or `colored`, `comic` and `novel` for color. Save the full result of `resolveInk` with the sample ID. Set `binary: false` for continuous antialiasing on opaque paper. Set `background: 'transparent'` for cutouts.
- Read top-left coordinates. Use `width` and `interior` in output pixels, `referenceWidth` to scale line widths and pattern pitch with the page, `samples` for 1, 2 or 4 samples per axis and `angle` in radians. The sampling grid uses cell centers. Directed paths accept `objectId`, pixel points, optional camera distances, pressure over arc length and taper fractions. Use `g`, `maru`, `brush`, `dry`, `technical` or `white`. An automatic contour has no authored start or end for taper.
- Keep the camera and simulation fixed between the six reads. Lens distortion, live feeds and captured overlays affect beauty alone. Apply them separately. Use a new frame ID for a changed pose, tracked lens or asset. Depth is positive camera distance in scene units. Normals are signed view-space XYZ. Object colors decode to numeric IDs in `labels`. Blended boundary samples can be ambiguous. Supply an aligned `materialId` plane for material edges or check `unsupported`.
- Recompose display-space RGB with `composeInk` using flat, shadow, tone, hatch, line, white highlight and coverage, in order. Strict thresholding follows paper composition. Retain all those layers to recompose a complete illustration. `inkTiles` bounds output memory per tile and reads neighbors directly from the full input. It still needs that input in memory. Release completed tiles before advancing. Abort between tiles with `AbortSignal` and retry using the original bounds and sample.
- Use `readInkAsset` on the original GLB. For each binding, pass `inkGuides` visible projected row indices, a per-instance override map, a distinct positive primitive group, and optionally `{width, uv, anchor}`. Use −1 for missing samples. UVs are unwrapped coordinates in reference pixels. Match the pattern anchor. Flow follows increasing V on the deformed lock. Constant or ambiguous gradients contribute no rotation. Positive lock IDs distinguish primary shafts at depth breaks. Companions and missing parents cannot create interior contours. Use `inkCreases` on the binding and triangle index list for signed fold edges before projecting them. No camera-bank pass exports primitive rows automatically. Without guides, geometry and coverage still drive outlines.

## Local evidence

Run `node packages/render3d/test/ink14-print.mjs` after building. On 1 January the five layers (shadow, line, tone, object ID and final) were identical for full output and both orders of 337 × 283 tiles at every size. All 30 hashes matched the 31 December run. The test uses analytical registered geometry, 2 × 2 samples, manga and a tapered stroke. Widths of 2000 px and above use a half-width reference. These single-run timings include byte comparison for the tiled columns.

| Output | Full ms | Forward ms | Reverse ms | Full output bytes |
| --- | ---: | ---: | ---: | ---: |
| 1024 × 1536 | 553 | 617 | 646 | 17,301,504 |
| 2048 × 3072 | 2,099 | 2,453 | 2,290 | 69,206,016 |
| 1440 × 810 | 387 | 463 | 469 | 12,830,400 |
| 2880 × 1620 | 3,393 | 2,314 | 2,266 | 51,321,600 |
| 512 × 3072 | 854 | 849 | 684 | 17,301,504 |
| 4096 × 6144 | 11,228 | 14,953 | 14,177 | 276,824,064 |

Peak tile output was 1,049,081 bytes. The test holds both the full control and an input of 25 bytes per pixel. Process peak RSS reached 1,022,232 KiB. This measures CPU illustration buffers. Driver memory, camera acquisition and sustained game timing require separate evidence.

The two authorized grouped GLBs stay external. Run `node packages/render3d/test/ink14-asset.mjs <base1.glb> <trial1.glb>` with the two grouped Clean exports. The [test](../../../packages/render3d/test/ink14-asset.mjs) pins both digests. Each returned 28 bindings, 45,573 mask rows and 10,516 hair rows. The base had 81 primary locks, 0 companion rows and 1,943 nonzero white samples. The trial had 78 locks, 312 companions and 1,917 nonzero samples. These are decoded row counts before projection. The second instance could suppress hair independently.

The isolated strict TypeScript build passed all 17 CPU tests. Set `MAVERICK_INK_SWEEP=1` when running `node --test packages/render3d/test/ink14.test.mjs packages/render3d/test/ink14-motion.test.mjs` to repeat every frame. The 13 synthetic motion classes each passed 120 forward, 120 reverse, 120 shuffled and 12 × 120 fixed-time repeat comparisons against the forward outputs. Every measured boundary was within 1 px. A crossing stroke changed zero bytes on the opaque prop. Page-fixed and moving surface marks remained registered. The TypeScript sample compiled with strict NodeNext and ES2022 against the installed clean03 candidate. The browser fixture separately exercises cancellation, retry, 12 camera captures, reverse angles and five control looks.

Six pen profiles at 1, 2 and 4 px on straight, curved and pressure-scaled receding paths passed 270 width measurements at five stations. Maximum deviation was 0.1575 px. The independent diagonal control compared a 16 × 24 pixel interior strip to 64 × 64 samples per pixel. The values below are maximums across the three requested widths. Coverage error is in units of full opacity.

| Samples per axis | Largest mean error | Largest pixel error | Largest width error, px |
| ---: | ---: | ---: | ---: |
| 1 | 0.004167 | 0.041749 | 0.0800 |
| 2 | 0.002166 | 0.025001 | 0.003922 |
| 4 | 0.000530 | 0.009478 | 0.001569 |

**Remaining qualification.** Keep the authorized six-panel crops, actor and independent asset coverage, full-size playback inspection, sustained cost, real device, partner and artist acceptance gates in [MAV-165](MAV-165.md). Preserve the controls and finishing tools until matched production proof exists. These measurements alone do not authorize retiring any consumer workaround.

## INK-09 · installed cost controls, 1 January 2027

Clean05 on RTX 3060 D3D11, Edge 159. Run render suite ink14 with --ink-cost= followed by the profile below. Same 256 × 192 rig and two props, fresh hardware browser per profile, original materials, no resampling. Capture ≥60 s excluding animation waits and byte comparisons. Every output matched its first image. Times in ms. Triples are p50/p95/p99. Capture includes readback and waiting for GPU work, style measures CPU illustration, GPU elapsed queries span acquisition including stalls between passes. Do not add GPU time to wall time. Heap is the sampled JS peak in MiB, excluding driver memory. Clean05 npm archive 928447 bytes. This measures full capture with all six input passes for each illustration versus one beauty pass for controls. Reuse a single capture to edit multiple styles. These are individual cost profiles, not optimization pairs or live game timing. Separate disabled controls and ten disposal cycles passed.

| Profile | Frames | Prepare | First | Capture | Style | Total | GPU samples | GPU | Draws | Programs | Heap |
| --- | ---: | ---: | ---: | --- | --- | --- | ---: | --- | ---: | ---: | ---: |
| anime | 25774 | 371.8 | 7.8 | 2.20/3.40/4.60 | 0.00/0.00/0.10 | 2.20/3.40/4.60 | 25773 | 7.56/8.66/9.89 | 4 | 3 | 89.6 |
| cel | 35073 | 361.1 | 4.8 | 1.50/2.90/3.60 | 0.00/0.00/0.10 | 1.50/2.90/3.60 | 35072 | 8.20/9.03/10.03 | 3 | 2 | 90.2 |
| clean | 2253 | 144.2 | 581.4 | 19.40/25.90/32.10 | 6.90/8.40/11.10 | 26.10/33.70/42.40 | 2252 | 28.24/36.27/45.39 | 19 | 11 | 93.7 |
| colored | 2233 | 131.5 | 839.3 | 17.40/23.70/30.80 | 9.10/11.60/13.00 | 26.50/34.80/42.40 | 2231 | 28.64/37.22/45.41 | 19 | 11 | 96.9 |
| comic | 2528 | 194.8 | 703.2 | 15.10/20.40/25.60 | 7.80/10.90/12.10 | 23.10/30.20/35.90 | 2526 | 24.95/32.41/38.80 | 19 | 11 | 96.9 |
| detailed | 1957 | 133.5 | 445.0 | 19.00/25.10/30.20 | 11.50/14.00/15.50 | 30.30/38.20/45.50 | 1956 | 32.30/41.14/48.88 | 19 | 11 | 93.6 |
| four-band | 25851 | 297.9 | 5.7 | 2.20/3.40/4.10 | 0.00/0.00/0.10 | 2.20/3.40/4.10 | 25850 | 7.72/8.46/9.01 | 4 | 3 | 90.3 |
| manga | 3243 | 84.8 | 587.7 | 10.50/17.40/21.10 | 6.70/9.40/11.10 | 17.40/25.40/31.30 | 3241 | 19.24/27.80/33.89 | 19 | 11 | 97.7 |
| novel | 2967 | 128.6 | 424.7 | 12.60/18.90/24.10 | 6.90/9.50/10.60 | 19.70/26.90/33.40 | 2966 | 21.63/29.02/35.89 | 19 | 11 | 94.8 |
| pencil | 2241 | 130.8 | 810.2 | 18.50/23.80/30.30 | 8.40/10.00/11.90 | 26.80/33.20/41.20 | 2240 | 28.91/35.82/44.47 | 19 | 11 | 99.1 |
| realistic | 39310 | 82.9 | 3.0 | 1.40/2.30/2.90 | 0.00/0.00/0.00 | 1.40/2.30/2.90 | 39309 | 8.25/8.68/9.65 | 3 | 2 | 90.4 |
| two-band | 27680 | 590.1 | 5.7 | 2.00/3.10/3.70 | 0.00/0.00/0.10 | 2.00/3.10/3.70 | 27679 | 7.82/8.47/9.11 | 4 | 3 | 89.6 |

### Buf15 Clean replay

Use tools/qa/compare-clean14.mjs with .artifacts/cf15-prior121.jsonl and .artifacts/cf15-buf15.jsonl. Poses and geometry matched. Cel matched 10/10 images, realistic 8/10 (two intermediate frames differed) and anime 9/10 (one grouped return differed on 1.2.1 by two pixels). Candidate replay passed all 50 samples across cel, realistic, anime, colored ink and authored cel, including crops and returns. Authored precision matched 10/10 across precb15-1.jsonl and precb15-2.jsonl. Preserve the historical differences and separate producer input and creative checks.

### INK-03 · surface sampling boundaries

In an 8 × 8 surface-anchored fixture, move only the adjacent group's U coordinate by 100 reference pixels. At (3,3) both dot and hatch coverage fell from 255 to 128. The minification estimate borrowed an unrelated mapping on the same object. Use the adjacent sample only within the same object, material, primitive group and signed lock. Prefer the opposite neighbor on a boundary and retain a unit footprint when neither is available. The horizontal and vertical controls in ink14.test.mjs now preserve both channels for all three boundary types. This needs no additional input or consumer changes. Missing optional IDs still allow sampling within the object.
