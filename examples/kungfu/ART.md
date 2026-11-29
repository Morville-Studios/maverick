# Kung Fu art direction and sheet contract

The eleven PNGs under `src/content/spritesheets/` are original generated illustrations made for this sample with the built-in ImageGen tool, then cropped and packed into the engine's existing frame layout. The prompts used the prior ROM-study sheets as pose and composition references; the shipped artwork is a new contemporary 2D fighting-game interpretation with ink outlines, painterly cel shading, dramatic lighting, magenta/indigo accents, and detailed martial-arts environments. It does not use Street Fighter characters, logos, or copied costume designs.

| Sheet | Dimensions | Frame contract |
| --- | ---: | --- |
| `lee.png` | 2464×224 | 11 poses, 224×224 cells, left to right |
| `wang.png`, `mu.png` | 2016×224 | 9 poses each, 224×224 cells |
| `tao.png`, `chen.png`, `lang.png` | 2240×224 | 9 poses plus projectile in cell 10 |
| `bonus_objects.png` | 448×224 | gong, bonus target, two 224×224 cells |
| `title.png`, `arena1.png`, `arena2.png`, `bonus.png` | 1024×960 each | full-screen 4× images drawn at 256×240 logical pixels |

The fighter frame order and anchor locations remain those registered in `KungFuGame.registerSprites()`. Source art was generated as separate pose grids, trimmed and resized into transparent cells, then packed horizontally. Each source cell is still 224×224 (56×56 base logical pixels). `FIGHTER_SCALE = 1.5` draws it at 84×84 logical pixels with its ground/body pivot fixed, while the stage and HUD remain 256×240. Backgrounds have a clear fighting plane and leave space for Maverick's HUD and UI.

Fighter illustrations must also fit the *opaque* pose footprints recorded in `tools/fit-sprite-footprints.mjs`. The first modern packing made Lee's idle image about 34×44 base logical pixels, while the prior pose occupied 23×32; combat still checked the original hit ranges. The corrected sheets fit their opaque art inside the prior pose bounds and preserve each pose's ground anchor. The sample now enlarges both the art and the combat geometry by 1.5× to make the roster more prominent against the stage. `test/sprite-footprints.test.mjs` checks every shipped frame. To fit future replacement art, run `node tools/fit-sprite-footprints.mjs <unfitted-sheet-directory> <output-directory>` with ImageMagick installed, then review a browser fight capture before copying the output into `src/content/spritesheets/`.

The sheet bounds alone do not define the combat pivot. `KungFuGame.registerSprites()` records a torso/stance pivot for every fighter pose and renders it at the simulation's `x` coordinate, including when Maverick flips the pose. The fireball, shuriken, bonus target and Chen's hammer head are centered on their projectile positions; Chen's hammer art is drawn at the simulated chain tip. Wang's kick art is mirrored to face Lee, its enlarged hit reach is 42 logical pixels, and the visible staff extends to its enlarged 66-pixel hit reach. The browser fixtures `test/alignment-smoke.html` and `test/art-smoke.html` expose pose guides and fight effects for visual review.

## Generation prompt set

Built-in ImageGen was asked for original contemporary 2D fighting-game illustration with expressive ink outlines, painterly cel shading, dramatic rim light, no copied characters or logos, and the following subjects. The old local sheets were edit targets for pose order or stage composition.

| Assets | Subject and layout prompt |
| --- | --- |
| Lee | Magenta-trouser martial artist, 11 complete poses in a 4×3 transparent grid. |
| Wang | Blue-trouser staff fighter, nine complete poses in a 3×3 transparent grid. |
| Tao | Purple-trouser fireball fighter, nine complete poses in a 3×3 transparent grid. |
| Chen | Green-clad chain fighter, nine complete poses in a 3×3 transparent grid. |
| Lang | Magenta-clad agile fighter, nine complete poses in a square 3×3 transparent grid; regenerated once to correct a tall cropped layout. |
| Mu | White-trouser muscular fighter, nine complete poses in a 3×3 transparent grid. |
| Projectile cells | Red-orange fireball, steel chain hammer head, silver-blue shuriken in three transparent cells. |
| Bonus objects | Suspended red/brass gong and flying target disc in two transparent cells; background removed in a second edit. |
| Arena 1 | Warm martial-arts hall with lacquer columns, jade roof trim, lanterns and stone floor. |
| Arena 2 | Rainy indigo night arena with neon accents and a clear fight plane. |
| Bonus stage | Warm training courtyard with targets, banners and open fight space. |
| Title | Red/magenta/indigo brush-energy roster mural with six distinct fighters across the upper band: Lee, Wang, Tao, Chen, Lang, and Mu. Painted `YIE AR KUNG-FU` lettering is baked into the image; the lower area remains dark for live menu and score text. |

The first title draft used a white-gi fighter and bun-haired opponent whose silhouettes resembled familiar fighting-game characters. The replacement uses the six original in-game fighter designs as a contact-sheet reference and keeps their distinct hair, clothing, colors, and weapons. Its generated 1295×1214 composition was resized to the required 1024×960 title source size; the browser title capture is in ignored `.artifacts/roster-title-smoke.png`.

The title lettering was then painted into the roster illustration as a static logo asset, with the exact words `YIE AR KUNG-FU`. `TitleScene` draws the background image and live score/menu text, without drawing a second plain canvas title. The final browser capture is in ignored `.artifacts/painted-title-smoke.png`.

`npm run extract:assets` writes ROM-reference PNGs to ignored `.artifacts/rom-spritesheets/` and WAVs to ignored `src/content/audio/`. It never replaces the modern sheets in `src/content/spritesheets/`.
