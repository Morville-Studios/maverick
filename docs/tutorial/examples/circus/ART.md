# Circus sprite art

All game sprites in the source project’s `examples/circus/src/content/spritesheets/` are raster PNGs. The staged, low-resolution Circus sprite sheets supplied the reference silhouettes, poses, frame counts, and palette. The final art was freshly generated in a cohesive Japanese arcade pixel-art style, then fitted into exact 4× source cells with hard alpha edges and transparent gutters. `logo.png` is also 4× its 224×63 displayed size.

The common generation prompt requested polished 16-bit/32-bit Japanese arcade pixel art, deliberate square pixel clusters, saturated magenta, vermilion, gold and cream, warm dark outlines, transparent backgrounds, and the staged frame layout. Per-asset prompts specified the original subject and animation poses: lion rider, walker, horse rider and riderless horse, trapeze, victory wave, red-and-ivory spinning ball, blue and pink monkeys, fire pots and rings, prize bag, crowd tile, striped pedestal, springboard, and the exact `CIRCUS CHARLIE` title. No SVG assets or SVG rendering path are used.

Frame-fitting uses nearest-neighbor resampling and alpha cleanup; the result stays pixel art rather than smooth vector art. The crowd is a horizontally repeating two-frame strip with readable spectators at a smaller scale than Charlie and a cool navy and teal palette. Each frame is 128×48 logical pixels and plays at 2 fps through Maverick's `AnimationPlayer`; the people occupy roughly the bottom third of that height. Fire-ring frames keep hollow transparent centers and both sides in each 32-pixel logical cell so the game can draw their back and front halves around the player. `lion_only.png` provides a separate clear animation instead of cropping the rider sheet.

The Stage 4 springboard uses a thicker gold landing surface and purple supports to stand out against both the audience and the field. Its 128×64 raster size and 32×16 logical draw footprint remain the same, including the repeatable center used for long trampolines.

The image generation workflow used the built-in image generation tool. Exact sheet dimensions are checked by the Circus tests. The current source rectangles and rendered positions are in `examples/circus/src/content/`.

For a visual check of a specific stage, serve `examples/circus/` and open `test/stage-smoke.html?stage=1` (replace `1` with `2`–`5`). The page enters that scene directly and pauses shortly afterward so its sprites can be inspected without playing through earlier stages.
