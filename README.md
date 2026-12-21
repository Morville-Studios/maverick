# Maverick Game Engine™

[Morville Studios](https://morvillestudios.com) builds Maverick for 2D, isometric 2.5D and 3D browser games. **Install one package, `@morvillestudios/maverick`.** It brings Three.js with it. All three kinds of drawing share one visible canvas and one WebGL2 context.

| I want to… | Start here |
| --- | --- |
| Build a first game | [Run the example below](#first-game) or [open the interactive tutorials](https://maverick.morvillestudios.com/) |
| Create a game visually | [New Project](https://maverick.morvillestudios.com/editor/new-project.html) · [Project generator](https://github.com/Morville-Studios/maverick/blob/master/packages/create-maverick/README.md) · [Room Studio](https://github.com/Morville-Studios/maverick/blob/master/docs/ROOM-STUDIO.md) |
| Add 3D to a game or use Maverick in an editor | [Drawing, loading and cleanup](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md) |
| Give a coding assistant project instructions | [AI integration guide](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md) |
| Upgrade from the separate renderer | [Migration checklist](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#migration) |
| Change Maverick itself | [Contributor setup](#contributor-setup) · [Repository instructions](https://github.com/Morville-Studios/maverick/blob/master/AGENTS.md) |

## First game

These instructions target the 0.11.0 release line. Use Node 22.12 or later and a browser with WebGL2. In an empty folder run the following commands **after 0.11.0 is on npm**. For an unpublished build, substitute the [tested archive](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#before-publication) for the engine install.

```sh
npm init -y
npm install --save-dev vite typescript
npm install --save-exact @morvillestudios/maverick@0.11.0
```

Create `index.html` in that folder. The container gives the game room to draw.

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <title>My first Maverick game</title>
  <main id="game-root" style="width: min(100%, 720px); height: 420px"></main>
  <script type="module" src="./main.ts"></script>
</html>
```

Create `main.ts` beside it.

```ts
import { Game } from '@morvillestudios/maverick'

class HelloGame extends Game {
  x = 0
  onReady() { this.x = 0 }
  onDisengaged() {}
  onUpdate(seconds: number) {
    this.x = (this.x + 80 * seconds) % 360
  }
  onDraw() {
    this.Viewport.clear()
    this.Viewport.drawRect(this.x, 90, 20, 20, '#38bdf8')
  }
}

const host = document.getElementById('game-root')
if (!host) throw new Error('Missing #game-root in index.html')
const game = new HelloGame({
  name: 'First game',
  viewport: { width: 360, height: 200, bgColor: '#10182e' }
})
game.mount(host, { shell: true })
window.addEventListener('pagehide', () => game.unmount(), { once: true })
```

Run `npx vite` and open the local URL it prints. Click the game to give it keyboard focus. A blue square moves across a dark background at 80 logical pixels per second. Maximize the game, then choose **Maverick → Windowed**. Use `npx vite build` for a production build. In an app that switches views, call `game.unmount()` when removing the game.

`onUpdate` advances the simulation in fixed time steps. `onDraw` paints once after those updates. Mounting starts the game, so the example needs no second animation loop. [Try a mixed 3D and isometric frame](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#mixed-scene) next.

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

[Game and scene loading](https://maverick.morvillestudios.com/19-loading.html) covers the five-second intro, shared and scene assets, project branding and recovery. The [IDE](https://github.com/Morville-Studios/maverick/blob/master/tools/editor/README.md) supports quick play and full launch. Managed loading starts in 0.9.0. Existing synchronous startup remains supported.

## Current capabilities

- **Core Runtime & Loop:** Subclass `Game`, mount to any `<canvas>` or container via `game.mount(...)`, and let the engine run the clock. For manual stepping, mount with `deferStart: true` and call `game.step(seconds)`.
- **Scenes, Prefabs & Transitions:** `SceneManager` (`fade` / `wipe` / `iris` transitions), `PrefabRegistry`, and versioned `SceneSerializer`.
- **2D & 2.5D Worlds:** `Camera2D`, `ParallaxLayer`, orthogonal & isometric `TileMap` (Tiled/LDtk import), and A* `GridPathfinder`.
- **3D Worlds:** The shared renderer supports animated GLB actors, cameras, lighting, character movement and flat-ground navigation. See [3D rendering](https://github.com/Morville-Studios/maverick/blob/master/packages/render3d/README.md).
- **Genre-Agnostic Gameplay:** `StateMachine`, `ObjectPool`, `Blackboard`, `TimerManager`, `TweenManager`, `Signal<T>`, and `ParticleEmitter`.
- **Input, Collisions & Physics:** Keyboard, mouse, gamepad, and multi-touch/virtual stick; `SpatialHash`, bitmask layers, raycasts, right-triangle slopes, `oneWay` ledges, `stepTopDown()`, and `applyImpulse()` knockback.
- **Audio, UI, Lighting & Persistence:** Web Audio buses with `crossfadeMusic()` & `playSpatial()`, retained UI + `UIDialogBox`/`DialogRunner` + `LocalizationManager`, `Lighting2D`, `SaveManager`, `VersionChecker` CDN cache busting, and the **Visual Scene & TileMap Editor** (`tools/editor/` & [16-visual-editor.html](https://maverick.morvillestudios.com/16-visual-editor.html)).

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

Open the URL printed by Vite and visit /examples. For the full test setup and package checks follow the [release guide](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/npm-release.md). Git hooks are optional via `npm run setup:hooks`.

## Start a visual 2D game

Create a project in the [New Project wizard](https://maverick.morvillestudios.com/editor/new-project.html) with **Visual 2D game**, or run the local generator from the repository root after publication.

```sh
node packages/create-maverick/bin/create-maverick.js my-game --template visual-game
cd my-game
npm install
npm run dev
```

Open `/tools/editor/index.html` on the development server. The starter includes a title, playable stage and results scene, managed objects and sprite frames, a sound cue, UI layouts and visual rules for movement, jump, attack contact, score, save/load and scene transition. Use Scene, Sprite, Audio, UI and Behavior Studio to edit them, then use **Export Web ZIP** in the editor. Game-specific TypeScript is optional; the starter's TypeScript wires up Maverick and input.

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
