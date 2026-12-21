# Circus Charlie (`examples/circus/`)

A retro 8-bit (`256×240`, crisp pixelated scaling) 5-stage arcade tribute to **Circus Charlie** (originally created by **Konami**), built to showcase **Maverick Game Engine™ `0.12.0`**'s capability to create classic browser-based games with modular scenes, swappable PNG sprite sheets, and `.wav` audio.

The project index is schema v5. Maverick's Sprite Studio owns the logo and seven gameplay sheets, including per-frame body, hurt, hit and trigger regions, pivots and clips. UI Studio owns the title, stage-select and results layouts. Audio Studio owns `managed-stage-clear`. Scene/Object Studio own data attached to all five scripted stages: ten Stage 1 pots, a Stage 2 monkey spawn, Stage 3 balls, Stage 4 springs and Stage 5 rope anchors. The live game reads authored frames, menu controls, stage placements and clear-cue volume while retaining its JavaScript movement, scoring and progression rules. Maverick KinematicBody advances airborne movement on all five stages and gravity for jumping monkeys. CollisionSystem resolves floor landings in stages one and two. The game decides which moving objects catch the performer, award points or end the run. Run `npm run check:project` and `npm run build` after an IDE save.

## Project Layout

```text
examples/circus/
├── index.html                   # 256x240 pixel-crisp cabinet shell
├── maverick.esm.js              # Entry for the root Maverick build
├── src/
│   ├── constants.js             # Shared viewport & physics constants
│   ├── main.js                  # CircusGame setup, asset manifest, HUD & SaveManager
│   └── scene/
│       ├── BaseStageScene.js    # Shared stage camera, parallax, pools & Charlie state machine
│       ├── CircusPlayer.js      # Scene-owned Maverick GameElement performer
│       ├── TitleScene.js        # Title logo, Top 10 high scores & Konami tribute
│       ├── Stage1LionScene.js   # Stage 1: Fire pots & hoops
│       ├── Stage2TightropeScene.js # Stage 2: Tightrope & leaping monkeys
│       ├── Stage3BallScene.js   # Stage 3: Rolling balls
│       ├── Stage4HorseScene.js  # Stage 4: Horse & trampolines
│       ├── Stage5TrapezeScene.js# Stage 5: Trapeze swings
│       └── GameOverScene.js     # Top 10 name entry & Game Over flow
└── assets/
    ├── sprites/
    │   ├── performer.png    # 512x160 (4 frames x 128x160): lion run1, run2, jump, hurt
    │   ├── lion_only.png    # 256x64 (2 frames x 128x64): riderless lion clear animation
    │   ├── walker.png       # 384x96 (4 frames x 96x96): walk1, walk2, jump, hurt
    │   ├── obstacles.png    # 192x192 (2 frames x 96x192): animated fire pots
    │   ├── crowd.png        # 1024x192, two 512x192 frames of a repeating cheering crowd
    │   └── logo.png         # 896x252, drawn at 224x63 logical pixels
    └── audio/
        ├── bgm.wav          # Looping arcade march
        ├── jump.wav         # Jump SFX
        ├── score.wav        # Ring / obstacle clear chime
        ├── hurt.wav         # Hit / fall SFX
        └── clear.wav        # Stage clear fanfare
```

## Swapping Spritesheets & Audio

Replace any PNG in `assets/sprites/` or WAV in `assets/audio/` while keeping the same pixel dimensions and frame layout (`performer.png` = `4×128×160`, `walker.png` = `4×96×96`, `obstacles.png` = `2×96×192`, `crowd.png` = `2×512×192`). The crowd frames each repeat horizontally and play at 2 fps. The sprites are raster PNGs authored at 4× their logical size; `logo.png` is 896×252 and drawn at 224×63. Bump the manifest `version` in `src/main.js` when deploying to bust CDN caches automatically. `CircusGame.initialize()` preloads assets before mounting; loading errors appear in the status box.

## Running Locally

```sh
npm ci
npm run build
npm ci --prefix examples/circus
npm run dev --prefix examples/circus -- --port 4176
```

Open the URL printed by Vite and press **Space** (or click **Start / Restart**). The canvas receives keyboard focus on startup.

With a standard Xbox or PlayStation controller, press **A / Cross** to start, choose a stage, jump, release the trapeze or save your score (a blank name becomes PLAYER). Use **D-pad up/down** or tilt the **left stick** once per menu step. Use **D-pad left/right** or the **left stick** to move during play. Press **Menu / Options** or **P** to pause and resume. **View / Create** starts a new run from stage selection, resetting score, lives and cleared stages. If sound is blocked, click the game once.

In Stage 1, the lion holds its idle pose until Charlie moves left or right; the run cycle resumes only while horizontal movement occurs.

Sprite provenance and the stage visual check page are described in [ART.md](ART.md).

For engine developers, [Circus lessons and the proposed OOP project workflow](../../docs/SPEC-CIRCUS-ENGINE-WORKFLOW.md) separates reusable engine facilities from game-specific rules and gives acceptance criteria for the next improvements.

## Maverick `0.11.0` Features Used

- `SceneManager` (fade and iris transitions across `title`, five stages, and `gameover`)
- `GameElement` and registered `SpriteManager` frames for the performer
- `UIManager` (`UIButton`, `UITextInput`, `UIProgressBar`) for controls, score entry, and bonus
- `StateMachine` (`run`, `jump`, `hurt`, `clear`)
- `ObjectPool` (recycling for fire hoops, fire pots, and tightrope monkeys)
- `ParallaxLayer` (scrolling tent crowd)
- `AssetManifestLoader` (`version` cache-busting) & `SaveManager` (persistent `HI-SCORE`)
- `SoundMixer` (`playMusic`, `playSpatial` stereo panning, `setBusMuted`)

## Loading

The browser mounts a covered canvas and launches the title scene through Maverick. The loading batch prepares the versioned sprite and audio manifest, managed sheets and stage-clear cue during the splash. The title becomes interactive after the first frame and the visible five-second floor. The older initialize method remains for the headless stage fixtures.
