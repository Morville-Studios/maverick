# Screen masks in Maverick 1.0

Use a shared stack on the screen items that belong inside a panel. Each child can add another mask. A sibling without that stack draws normally. The same items work in `render2D`, a frame's `overlays` and a monitor's `screens`. Use an existing WebGL2 view. When opening an Auto graphics session, declare `requires: ['screenEffects']` so the engine selects WebGL2 before drawing. A forced WebGPU session rejects these masks.

```ts
import type {ScreenMask, ScreenPass} from '@morvillestudios/maverick/render3d'

export function inventory(icon: ImageBitmap, fade: ImageBitmap): ScreenPass {
  const panel: ScreenMask = {x: 10, y: 10, width: 180, height: 90}
  const cutout: ScreenMask = {x: 60, y: 30, width: 24, height: 24,
    shape: 'ellipse', inverted: true}
  const masks = [panel, cutout, {...panel, image: fade, smoothing: true}]
  return {width: 200, height: 120, items: [
    {x: 0, y: 0, width: 200, height: 110, color: 0x354065, masks: [panel]},
    {x: 12, y: 12, width: 84, height: 84, image: icon, masks},
    {x: 104, y: 12, width: 84, height: 84, image: icon, masks},
    {x: 0, y: 105, width: 200, height: 15, color: 0x98bbff}
  ]}
}
```

Supply the returned pass to `view.render2D(inventory(icon, fade))`. Positions use logical pixels from the top left. Masks stay fixed when a sprite moves or rotates. Move the mask bounds too if it should follow. The entire bitmap maps to the specified rectangle. Each layer multiplies the item's opacity by its coverage. The image's color has no effect. Inversion complements coverage, including the area outside the mask. Use `dynamic: true` on a changing canvas mask. Keep borrowed images live through the draw.

Share one mask array across adjacent items using the same texture and blend mode to retain batching. No extra rendering surface is needed. For deeper stacks, flatten static masks into a supplied alpha image.

## Acceptance

G119 uses a three-band image with transparent, half and full alpha. Compare normal and inverted coverage against 0, 128 and 255 within two channel units on a black background. Verify mask changes, stable reuse, moving the mask, resized drawing and release of unused textures.

G120 combines a parent clip, an inverted child and a bitmap. Pixels outside the parent and inside the excluded child must stay clear. A later sibling must remain visible. Check translated sprites, malformed input, the eight-mask limit and returning to the unmasked path. Masking must use the existing Three.js screen pass and preserve authored order.

Run the renderer unit tests and `node packages/render3d/test/browser.mjs --render-suite=masks19` with the installed renderer. To roll back a mask, omit the item's `masks` array.
