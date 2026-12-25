# Camera bank capture values · 019-A8

Use the WebGL2 camera bank with the `cinematic` graphics feature. Each call returns its own `width`, `height`, and tightly packed RGBA8 `rgba` bytes, first row at the top. Width and height are drawing-buffer pixels. Use each panel’s own pixel dimensions for velocity conversion. Read data buffers directly before any image editor, color transform, gamma correction, interpolation or alpha compositing. MSAA mixes values at coverage boundaries. Exclude those pixels from numeric calibration.

```ts
import { createCameraBank } from '@morvillestudios/maverick/cinematic'

const bank = createCameraBank(view)
try {
  const previous = bank.reference(earlierFrame, earlierPanels)
  const motion = bank.capture(frame, panels, 'motion', { previous })
  const mask = bank.capture(frame, panels, 'id')
  const i = 4 * (y * mask.width + x)
  const code = (mask.rgba[i] << 16) | (mask.rgba[i+1] << 8) | mask.rgba[i+2]
  const owner = mask.objects?.[code] // {kind, id} for a node or actor
  const path = mask.labels?.[code]
} finally {
  bank.dispose()
}
```

## Calibration

The [browser fixture](../../packages/render3d/test/render-pass-values.mjs) uses a 512 × 256 panel looking down −Z with 90° vertical FOV, near 1 m and far 16 m. Three boxes have front planes at view depth 4 m. The middle one moves by +1 m X and −0.5 m Y. The right pane emits red with opacity 0.25 over a clear background. Values measured in Edge 159 at the centers on the reference WebGL2 device follow. Allow 1 byte rounding, except for IDs. Run `node packages/render3d/test/browser.mjs --render-suite=pass-values` after building.

Pass | Plane (160,128) | Moving (288,144) | Pane (416,128)
---|---|---|---
beauty | 128 128 128 255 | 0 255 0 255 | 64 0 0 64
alpha | 255 255 255 255 | 255 255 255 255 | 64 64 64 255
depth | 204 204 204 0 | 204 204 204 0 | 204 204 204 0
normal | 128 128 255 255 | 128 128 255 255 | 128 128 255 255
id | 12 171 213 255 | 12 170 66 255 | 12 162 99 255
shadow | 0 0 0 255 | 0 0 0 255 | 0 0 0 255
motion | 128 128 0 255 | 135 135 0 255 | 128 128 0 255

## Decoding

- **Beauty.** The default display transfer is sRGB. Direct rendering blends in the destination’s display encoding. With a transparent panel, divide premultiplied RGB by nonzero alpha before converting to linear. With the optics path (`settings: {}` in the fixture), blending happens in linear light before transfer. The pane instead reads 137 0 0 64. Decode each normalized channel `c` as `c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4`, then divide by nonzero alpha. Grades, fog and other nonlinear effects may change this relationship. Capture a clean plate before applying those effects when straight RGB is required. Zero alpha has no recoverable straight color.
- **Alpha.** Surface opacity and coverage rendered without the world background. RGB repeats alpha as a linear byte, A is 255. **Shadow** uses the same output layout with the shadow receiver material. Zero means no visible shadow. Light and caster setup still matters.
- **Depth.** Read byte values R, G, B, A including the low-order byte in alpha. Window depth is `d = (R + (G + (B + A / 255) / 256) / 256) / 256`. White is the far clear value. Positive perspective depth along the optical axis is `near * far / (far - d * (far - near))`. The fixture gives approximately 0.8 and 4 m. Camera bank lenses take their clipping range from the frame camera. The default camera limits are 0.05 and 500 m.
- **Normal.** Decode RGB as `2 * byte / 255 - 1` per component and normalize the vector. Coordinates are in view space. The plane points along +Z. Apply the camera’s world rotation to convert to a world normal.
- **ID.** RGB is a big-endian 24-bit key, zero clears the background. Resolve the current image with its own `objects` and `labels`. Preserve the authored pair `kind` and `id` across reordering. Raw path colors depend on scene structure. Particles, live groups and unnamed draws may only have labels. Existing labels remain available. Avoid interpolating keys.
- **Motion.** Use the same panel ID in both samples. At current pixels, forward displacement from the reference to the current sample is `(2 * R / 255 - 1) * panelWidth` right and `(2 * G / 255 - 1) * panelHeight` down. The fixture’s ideal motion is +32, +16 pixels. Quantization contributes up to one panel dimension divided by 255 per axis. Treat 127–128 as a zero dead band. A clear sample has zero alpha. A missing reference produces an error. Capture a fresh reference after a cut or seek.
- **Auxiliary visibility.** Depth, normal and ID use replacement materials on the nearest covered geometry. Motion uses matching world-space vertices, including skeletal and morph deformation. Neither yields a layered transparent decomposition. A quarter-opacity pane can have full coverage in these data passes. Use separate coverage and ID masks. Shadow capture uses shadow receivers. Procedural post effects do not displace data pixels.

The engine supplies samples. The consuming application chooses shot timing, conversion, compositing and output files.
