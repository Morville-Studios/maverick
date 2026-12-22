# MAV-145 cinematic rendering checks

Cinemo's editable projects supplied the cast, scenes, marks and grades. A separate local copy of its viewport rendered 1280 × 720 frames in Edge with SwiftShader. Private footage, archives and app code stay out of Maverick. No new settings were written into the films.

## C1 · Lighting and grading

The baseline used published Maverick 0.12.0. Substituting the candidate cinematic modules preserved all 20 control PNGs byte for byte. The controls included original and altered shots. They establish compatibility for those frames only.

- **The Bedtime Record**, 2 s and 4 s. Ran both temperature rows in each of the three [lighting setups](CINEMO-RENDERING-PLAN.md), then tested the final setup with the LUT on and off. The normalized −0.52 and +0.52 reached Maverick unchanged. Both produced RGB 171/173/162 at forehead pixel (655, 205) at 4 s with the grade on. Passing each through `temperatureFromWarmth` gave 199/173/137 and 253/174/103 respectively. One- and two-sample exposures differed from the converted preview by at most one level at this pixel.
- The original grade uses 6500 for neutral and 6000 units per stop. A gray card rendered identically at 6500 and with temperature omitted. Converted ±0.52 shifted gray and skin toward opposite red/blue directions with and without an identity LUT. Convert an explicitly normalized control once. Leave existing saved values alone until the director reviews a converted copy. This control is separate from a lamp's Kelvin setting.
- Explicit lights still replace studio lights by default. A separate moving point light test confirmed that `lightMode: 'append'` retains key and window lights. Cinemo already builds an explicit combined list in this scene. Appending the studio rig to that list could double the contribution.
- **Night Desk**, 6.1 s. In the 20 × 50 hair crop at (725, 110), the bright setup produced 28 of 1,000 pixels with all channels ≥150. None clipped. Removing rain left 28, removing the practical left 25 and removing the rim left zero. Roughness, sheen and normal scale changes alone left 28. The authored material had roughness 0.91 and no normal map. Setting `anisotropy: 0` on that material alone cleared the streak. A local `detail: false` also cleared it. **Last Stand** at 58.5 s was byte-identical with that local opt-out and retained the armor highlights.

## C2 · Focus

**The Bedtime Record**, 4 s. The saved 2.22 m / 2.1 shot stayed separate. A minimum three-pixel blur kernel made one eye suddenly soften. The optional `depthAwareFocus` uses the smaller focus radius when needed and rejects samples across depth edges.

Mean absolute RGB difference in 8-bit levels from the unblurred 2.15 m / 0 frame. Every second pixel in each direction was sampled. A lower glasses value means better preservation of the sharp reference. The wall should remain soft.

| Focus (m) / aperture | Glasses before → after | Wall before → after |
| --- | ---: | ---: |
| 2.55 / 2.75 | 10.478 → 7.312 | 9.073 → 8.994 |
| 2.12 / 2.1 | 2.325 → 0.420 | 16.193 → 16.072 |
| 2.15 / 0.85 | 8.956 → 0.985 | 23.667 → 23.451 |
| 2.15 / 0 | 0 → 0 | 0 → 0 |

Glasses crop (562, 226), 170 × 68. Wall crop (385, 120), 110 × 100. Also rendered motion at 3.95 and 4.05 s with two samples. A separate known-depth test covered opaque frames, transparent lenses, opaque substitutes and removed lenses. The optional `focusGuide` shows the depth buffer. A lens that leaves depth untouched lets the guide show the surface behind it.

## C4 · Delivery

An isolated test substituted the integrated candidate renderer in Cinemo's viewport and counted graphics passes. **Night Desk** and **Night Desk – Cel** were each tested at 4.125 s and 6.46 s, at 24 fps with a 180° shutter. Every output used identical sample times on both paths. All 12 frames on the candidate's original drawing path were byte-identical to the same frames rendered with published 0.12.0.

| Samples | Repeated graphic draws | Draws with `finalScreen` | Ticker differences |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 1 | 0 |
| 2 | 2 | 1 | 0 |
| 8 | 8 | 1 | 0 |

All RGBA values in the 1280 × 44 ticker strip at y = 654 matched each shot's single-sample output. In the 620 × 400 scene crop at (300, 100), between 7,797 and 27,557 red samples changed by more than two levels from one to eight samples. The integrated world changed while the ticker stayed fixed. The existing host clamp also kept all eight samples inside the outgoing shot at the 4.76 s cut in both films.

- Pass graphics and captions once in `finalScreen` and omit them from the sampled frames. Each layer draws once per output. The two-sample caption runs preserved the ticker and placed the caption above the lower third. A separate 640 × 360 layer tested a font loaded over localhost, mixed scripts, a joined emoji, a combining accent and a 3,500-character word. Centered outlined text with shadow fit three lines and ended in an ellipsis within 485 logical pixels.
- In a 720 × 1280 portrait, the 720 × 405 fitted image ended at y = 842. The caption began at y = 1135.6. The image pixels matched Cinemo's `render2D` layout, an OffscreenCanvas seek from the first frame to the second and back, and a VideoFrame wrapping the same source. This checks frame interchange only. Cinemo owns decoding and export.
- The caller's output array was reused across draws. The borrowed VideoFrame stayed open until closed by the test. A closed frame was rejected. Cancelling an eight-sample exposure stopped after one callback, and the next draw matched the original.

## C5 · Surface paint

In a 256 × 128 test with a 16-pixel camera pan, the surface brush followed its target. Zero of 12,000 corresponding red samples changed by more than one level. The surface had measurable texture, ranging from 91 to 188. A second test moved geometry without UVs by 16 pixels while sharing a material with a UV-mapped object. The same 12,000 samples stayed within one level. Changing the ink on one material affected the render and clearing the override restored the previous image. A painted **Night Desk** seek from 6.1 s to 6.35 s and back reproduced the original 6.1 s frame byte for byte. The optional surface mode adds a mask pass. It follows UVs or rest positions for supported standard, physical and basic materials. It cannot repair UV seams authored into a model.

