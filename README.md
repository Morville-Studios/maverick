# Maverick Game Engine™

[![Latest npm version](https://img.shields.io/npm/v/@morvillestudios/maverick?logo=npm&label=npm)](https://www.npmjs.com/package/@morvillestudios/maverick)
[![CI and npm publication on master](https://img.shields.io/github/actions/workflow/status/Morville-Studios/maverick/publish-npm.yml?branch=master&logo=githubactions&logoColor=white&label=CI%20%26%20publish)](https://github.com/Morville-Studios/maverick/actions/workflows/publish-npm.yml?query=branch%3Amaster)
[![Monthly npm downloads](https://img.shields.io/npm/dm/@morvillestudios/maverick)](https://www.npmjs.com/package/@morvillestudios/maverick)
[![TypeScript declarations](https://img.shields.io/npm/types/@morvillestudios/maverick?logo=typescript&logoColor=white)](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#choose-an-import)
[![License](https://img.shields.io/npm/l/@morvillestudios/maverick)](https://github.com/Morville-Studios/maverick/blob/master/LICENSE)

**[maverick.morvillestudios.com](https://maverick.morvillestudios.com/)** · [Install with npm and build your first game](https://maverick.morvillestudios.com/01-quick-start.html#install) · [Play the demos](https://maverick.morvillestudios.com/examples.html)

Maverick is an AI-first, web-native game engine. Build, test and run games from code or structured project files. [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) is an independent, optional application for visual editing and debugging.

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. [Product boundaries](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md#product-ownership)

**Before writing code or asking an AI to build a feature**, check [what Maverick already provides](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md#first-step-for-every-task). Use those APIs for engine behavior. New Maverick projects include `AGENTS.md`. For an existing project, merge the [project instructions](https://github.com/Morville-Studios/maverick/blob/master/packages/create-maverick/template/AGENTS.md) into the rules your assistant reads. The installed guide is at `node_modules/@morvillestudios/maverick/docs/AI-GUIDE.md`.

[Morville Studios](https://morvillestudios.com) builds Maverick for 2D, isometric 2.5D and 3D browser games. **Install one package, `@morvillestudios/maverick`.** It brings Three.js with it. All three kinds of drawing share one visible canvas. The default Game and synchronous viewports require WebGL2. Eligible scenes can use Auto or explicit WebGPU through createGraphicsSession3D. XR and camera banks use WebGL2. See [graphics selection](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-019.md#select-graphics-and-preserve-the-game).

[Character rendering in 1.1.0](https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-RENDERING.md) covers optional skin, eye, hair and cosmetic layers, shader preparation and per-actor graphics budgets.

The first stable release is **1.0.0**. Upgrade directly from 0.18.x using the install command below. During 1.x, patches deliver compatible fixes and minor versions can add compatible features. Breaking public API changes require a new major version.

| I want to… | Start here |
| --- | --- |
| Choose a feature for a game | [Match a gameplay goal to an engine feature and test it](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md#choose-a-feature-for-your-game) · [Lesson plans for instructors and Cinemo](https://github.com/Morville-Studios/maverick/blob/master/docs/TRAINING.md) |
| Play an authored character | [Inspect a GLB, bind a cast and sample poses](https://github.com/Morville-Studios/maverick/blob/master/packages/render3d/INTERCHANGE.md) · [Impacts and clothing](https://github.com/Morville-Studios/maverick/blob/master/docs/MAV-145-PHYSICS.md) |
| Render a shot | [Animate the camera, light a scene and add captions](https://github.com/Morville-Studios/maverick/blob/master/docs/CAMERA-PLAYBACK.md) · [Try the camera study](https://maverick.morvillestudios.com/cinema/) |
| Load just the tools I need | [Small imports for tweening, color, cast and crowd tools](https://github.com/Morville-Studios/maverick/blob/master/docs/LEAN-IMPORTS.md) |
| Try a controller | [Play Sky Runner and test buttons, triggers and sticks](https://maverick.morvillestudios.com/controller/) · [Example source](https://github.com/Morville-Studios/maverick/tree/master/examples/controller) |
| Build a first game | [Run the example below](#first-game) or [open the interactive tutorials](https://maverick.morvillestudios.com/) |
| Ship a Windows, Linux or mobile web game | [Delivery and Steam preparation](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-017.md#delivery) |
| Synchronize multiple players | [Authoritative play and reconnect](https://github.com/Morville-Studios/maverick/blob/master/docs/REPLICATION-017.md) |
| Profile frames and animate crowds | [GPU and CPU paths](https://github.com/Morville-Studios/maverick/blob/master/docs/GPU-017.md) |
| Use the new physics, cameras, navigation, animation, materials, streaming, audio and replay APIs | [0.17 runtime guide](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-017.md) |
| Generate a game project | [Project generator](https://github.com/Morville-Studios/maverick/blob/master/packages/create-maverick/README.md) · [0.16.0 migration](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-016.md) |
| Add 3D to a game or use Maverick in an editor | [Drawing, loading and cleanup](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md) |
| Give a coding assistant project instructions | [AI integration guide](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md) |
| Upgrade from the separate renderer | [Migration checklist](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#migration) |
| Change Maverick itself | [Contributor setup](#contributor-setup) · [Repository instructions](https://github.com/Morville-Studios/maverick/blob/master/AGENTS.md) |

## First game

Using an AI coding assistant? Point it to the [quick start and reusable prompt](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md#first-step-for-every-task) in the installed package. The [demo gallery](https://maverick.morvillestudios.com/examples.html) links visible game actions to their engine features and source.

[Play Hit the Zone](https://maverick.morvillestudios.com/01-quick-start.html#play) or build it below. Press **Hit!** when the blue bar crosses the gold zone. Three consecutive hits win.

### Add Maverick to an existing project

Run this in the folder containing your app’s `package.json`.

```sh
npm install @morvillestudios/maverick
```

Import `Game` from `@morvillestudios/maverick` in your browser entry file. Keep your existing build tools. The [step-by-step tutorial](https://maverick.morvillestudios.com/01-quick-start.html#existing) shows where to put the game and when to unmount it.

### Start a new game

Import hexagonal and staggered Tiled maps with timed tile animations. Compose nested masks and in-game video on the existing canvas. Bake static lighting and skip occluded objects using visibility cells or WebGL2 depth queries. See the [browser feature guide](https://github.com/Morville-Studios/maverick/blob/master/docs/COMPETITOR-REVIEW-019.md).

Use Node.js 22.12 or later and a browser with WebGL2. See the [engine and IDE separation guide](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-016.md). These examples target [1.3.0](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-130.md). If that version is not yet available on npm, use the [local archive instructions](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#before-publication) for the engine install.

```sh
mkdir hit-the-zone
cd hit-the-zone
npm init -y
npm install --save-dev vite@8.4.4 typescript@5.8.3
npm install --save-exact @morvillestudios/maverick@1.3.0
```

Create `index.html` in that folder.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Hit the Zone</title>
  </head>
  <body>
    <main id="game-root" style="width: min(100%, 660px); height: 344px"></main>
    <button id="hit" type="button">Hit!</button>
    <output id="result">Get three hits in a row.</output>
    <script type="module" src="./main.ts"></script>
  </body>
</html>
```

Create `main.ts` beside it.

```ts
import { Game } from '@morvillestudios/maverick'

class HitTheZone extends Game {
  x = 0
  score = 0

  onReady() { this.x = this.score = 0 }
  onDisengaged() {}

  onUpdate(seconds: number) {
    this.x = (this.x + 120 * seconds) % 400
  }

  onDraw() {
    this.Viewport.clear()
    this.Viewport.drawRect(20, 94, 400, 12, '#334155')
    this.Viewport.drawRect(180, 70, 80, 60, '#fbbf24')
    this.Viewport.drawRect(14 + this.x, 56, 12, 88, '#38bdf8')
  }

  hit() {
    if (this.IsPaused) return 'Resume to play'
    const inside = this.x >= 160 && this.x <= 240
    this.score = inside ? this.score + 1 : 0
    this.x = 0
    if (this.score === 3) {
      this.score = 0
      return 'You win! Play again?'
    }
    return inside ? 'Hit! ' + this.score + ' of 3' : 'Miss! Try again'
  }
}

const root = document.getElementById('game-root')
const button = document.getElementById('hit')
const result = document.getElementById('result')
if (!root || !button || !result) throw new Error('Check the HTML IDs')

const game = new HitTheZone({
  name: 'Hit the Zone',
  viewport: { width: 440, height: 200, bgColor: '#0f172a' }
})
game.mount(root, { shell: true })
button.onclick = () => { result.textContent = game.hit() }

window.addEventListener('pagehide', event => {
  if (!event.persisted) {
    button.onclick = null
    game.unmount()
  }
})
```

Run `npx vite` and open the local URL it prints. Click **Hit!** or focus the button and press Space. A miss resets the streak. Change `120` to `180` in `onUpdate` to speed up the bar. Run `npx vite build` to create a production build in `dist/`.

Next, try [sprites and animation](https://maverick.morvillestudios.com/02-elements-and-sprites.html) or [a scene with 3D and isometric graphics](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#mixed-scene). The [tutorial source](https://github.com/Morville-Studios/maverick/blob/master/docs/tutorial/index.html) lives in this repository.

## Asset physics

Games, asset editors and movie tools can validate sprites or rigs with the engine alone. Use the asset's actual anchors, clips, groups and supported features as the binding. This excerpt assumes your app supplies the descriptor, binding, manifest and file map, and that the asset defines a gameplay profile.

```js
import { validatePhysics, openPhysics } from '@morvillestudios/maverick/physics'

// Check edits before saving.
const preview = validatePhysics(descriptor, binding, 'gameplay')

// When loading, verify the original file bytes against the manifest.
const loaded = await openPhysics(manifest, binding, path => files.get(path), 'gameplay')
```

Supply a map of relative paths to Uint8Array data. An absent reference returns null. Validation failures throw PhysicsError. Pass the immutable result to samplePhysics2D or CharacterPhysics3D for the matching dimension. The same entry exports physicsSchemas for editors and the PhysicsDescriptor, PhysicsBinding and PhysicsSnapshot types. See the [format and fixtures](https://github.com/Morville-Studios/maverick/tree/master/packages/physics-contract). Existing assets need no migration.

The main package also exports LoadingScreen, raised tile picking with pickRaisedSurface, and occupiedFootprintCells for rotated objects.

## Game window

Pass `{ shell: true }` to `game.mount(container, options)` on a sized container. Maximize fills the screen. Maverick options remain available for volume, resolution and returning to windowed play. The renderer's anime camera look can be used in games and Cinemo. See [display and shading](https://github.com/Morville-Studios/maverick/blob/master/docs/GAME-DISPLAY.md).

## Managed loading

[Game and scene loading](https://maverick.morvillestudios.com/19-loading.html) covers the five-second intro, shared and scene assets, project branding and recovery. Managed loading starts in 0.9.0. Existing synchronous startup remains supported.

## Current capabilities

- **Core Runtime & Loop:** Subclass `Game`, mount to any `<canvas>` or container via `game.mount(...)`, and let the engine run the clock. For manual stepping, mount with `deferStart: true` and call `game.step(seconds)`.
- **Scenes, Prefabs & Transitions:** `SceneManager` (`fade` / `wipe` / `iris` transitions), `PrefabRegistry`, and versioned `SceneSerializer`.
- **2D & 2.5D Worlds:** `Camera2D`, `ParallaxLayer`, orthogonal & isometric `TileMap` (Tiled/LDtk import), and A* `GridPathfinder`.
- **3D Worlds:** The shared renderer supports animated GLB actors, cameras, lighting, character movement and flat-ground navigation. See [3D rendering](https://github.com/Morville-Studios/maverick/blob/master/packages/render3d/README.md).
- **Genre-Agnostic Gameplay:** `StateMachine`, `ObjectPool`, `Blackboard`, `TimerManager`, `TweenManager`, `Signal<T>`, and `ParticleEmitter`.
- **Input, Collisions & Physics:** Keyboard, mouse, gamepad, and multi-touch/virtual stick; `SpatialHash`, bitmask layers, raycasts, right-triangle slopes, `oneWay` ledges, `stepTopDown()`, and `applyImpulse()` knockback.
- **Audio, UI, Lighting & Persistence:** Web Audio buses with `crossfadeMusic()` & `playSpatial()`, retained UI + `UIDialogBox`/`DialogRunner` + `LocalizationManager`, `Lighting2D`, `SaveManager`, `VersionChecker` CDN cache busting and JSON-based scene loading.

See [project primer](https://github.com/Morville-Studios/maverick/blob/master/docs/PROJECT.md) for the architecture and [product roadmap](https://github.com/Morville-Studios/maverick/blob/master/docs/ROADMAP.md) for game creation, shared engine priorities, and acceptance criteria.

## Contributor setup

From the Maverick repository root, use Node 20.19 on the Node 20 line or Node 22.12 or later.

```sh
npm ci
npm ci --prefix examples/spatial --ignore-scripts
npm run typecheck
npm run build
npm run dev
```

Open the URL printed by Vite and visit /examples. In a developer checkout, `npm ci` installs Husky checks for commits and pushes. Run `npm run setup:hooks` to repair them. Games installing Maverick keep their own Git settings. See the [release guide](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/npm-release.md) for local browser tests and package checks.

## Generate a managed 2D game

From a Maverick checkout after publication, run the following commands. The visual-game template uses structured behavior files. You can edit them with a text editor or coding agent.

```sh
node packages/create-maverick/bin/create-maverick.js my-game --template visual-game
cd my-game
npm install
npm test
npm run build
npm run dev
```

Open the Vite URL to play. The starter includes a title, stage, results scene, sprite frames, sound, UI and rules for movement, jumping, attacks, score and save/load. See the [managed project guide](https://github.com/Morville-Studios/maverick/blob/master/packages/create-maverick/README.md) to change content and regenerate registrations. Existing games can keep their current files.

## Development map

| Document | Purpose |
| --- | --- |
| [Agent entry point](https://github.com/Morville-Studios/maverick/blob/master/AGENTS.md) | How coding agents orient and work in this repository |
| [Tutorial guides](https://maverick.morvillestudios.com/index.html) | Interactive lessons from first game through managed loading |
| [Project primer](https://github.com/Morville-Studios/maverick/blob/master/docs/PROJECT.md) | Purpose, architecture, commands, and source map |
| [Feature inventory](https://github.com/Morville-Studios/maverick/blob/master/docs/FEATURES.md) | Code verified API and limitations |
| [Roadmap](https://github.com/Morville-Studios/maverick/blob/master/docs/ROADMAP.md) | Cross-product work, dependencies and acceptance gates |
| [Architecture decisions](https://github.com/Morville-Studios/maverick/blob/master/docs/adr/README.md) | Accepted cross-cutting architecture records |
| [Common rules](https://github.com/Morville-Studios/maverick/blob/master/docs/rules/COMMON_RULES.md) | Repository wide development and documentation conventions |

Licensed under MIT; see [LICENSE](https://github.com/Morville-Studios/maverick/blob/master/LICENSE).
