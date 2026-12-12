# Kung Fu art direction and sheet contract

The eleven PNGs under `src/content/spritesheets/` are original illustrations made for this sample with the built-in ImageGen tool, then cropped and packed into Maverick's sprite frame layout. The art uses ink outlines, painterly cel shading, dramatic lighting, magenta/indigo accents, and detailed martial-arts environments. The six playable designs have their own hairstyles, outfits, colors, and weapons.

| Sheet | Dimensions | Frame contract |
| --- | ---: | --- |
| `lee.png` | 2464×224 | 11 poses, 224×224 cells, left to right |
| `wang.png`, `mu.png` | 2016×224 | 9 poses each, 224×224 cells |
| `tao.png`, `chen.png`, `lang.png` | 2240×224 | 9 poses plus projectile in cell 10 |
| `bonus_objects.png` | 448×224 | gong, bonus target, two 224×224 cells |
| `title.png`, `arena1.png`, `arena2.png`, `bonus.png` | 1024×960 each | full-screen 4× images drawn at 256×240 logical pixels |

The fighter frame order and anchor locations remain those registered in `KungFuGame.registerSprites()`. Source art was generated as separate pose grids, trimmed and resized into transparent cells, then packed horizontally. Each source cell is still 224×224 (56×56 base logical pixels). `FIGHTER_SCALE = 1.5` draws it at 84×84 logical pixels with its ground/body pivot fixed, while the stage and HUD remain 256×240. Backgrounds have a clear fighting plane and leave space for Maverick's HUD and UI.

Fighter illustrations must fit the *opaque* pose footprints recorded in `tools/fit-sprite-footprints.mjs`. The art and combat geometry are both enlarged by 1.5× to make the roster prominent against the stage. `test/sprite-footprints.test.mjs` checks every shipped frame. To fit future replacement art, run `node tools/fit-sprite-footprints.mjs <unfitted-sheet-directory> <output-directory>` with ImageMagick installed, then review a browser fight capture before copying the output into `src/content/spritesheets/`.

The sheet bounds alone do not define the combat pivot. `KungFuGame.registerSprites()` records a torso/stance pivot for every fighter pose and renders it at the simulation's `x` coordinate, including when Maverick flips the pose. The fireball, shuriken, bonus target and Chen's hammer head are centered on their projectile positions; Chen's hammer art is drawn at the simulated chain tip. Wang's kick art is mirrored to face Lee, its enlarged hit reach is 42 logical pixels, and the visible staff extends to its enlarged 66-pixel hit reach. The browser fixtures `test/alignment-smoke.html` and `test/art-smoke.html` expose pose guides and fight effects for visual review.

## Generation prompt set

Built-in ImageGen was asked for original contemporary 2D fighting-game illustration with expressive ink outlines, painterly cel shading, dramatic rim light, and the following subjects.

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

The title uses the six in-game fighter designs as a contact-sheet reference and keeps their distinct hair, clothing, colors, and weapons. Its composition was resized to the required 1024×960 title source size.

The title lettering is painted into the illustration as a static logo asset, with the exact words `YIE AR KUNG-FU`. `TitleScene` draws the background image and live score/menu text without drawing a second canvas title.

The game's music and sound effects are shipped in `src/content/audio/` alongside the PNGs.
