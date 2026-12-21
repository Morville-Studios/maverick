![Maverick Game Engine™](/public/images/logo.png)

# Maverick Game Engine™

**Maverick Game Engine™** (`@morvillestudios/maverick`, formerly `game-reactor`) by [Morville Studios](https://morvillestudios.com) is a TypeScript browser game engine for 2D, isometric 2.5D and 3D games. Its optional 3D package is experimental and uses Three.js. Official site & interactive tutorials: **[maverick.morvillestudios.com](https://maverick.morvillestudios.com)**.

It renders to an HTML `<canvas>` using an object-oriented `Game` and `GameElement` model without any UI framework dependency. The [feature inventory](docs/FEATURES.md) separates working behavior from partial APIs and planned capabilities.

The 0.10.0 candidate adds portable sprite contacts and optional 3D room creation. See [Room Studio](https://github.com/Morville-Studios/maverick/blob/master/docs/ROOM-STUDIO.md) for the project workflow and renderer requirements.

## Asset physics in 0.10.0

Games, asset editors and movie tools can validate sprites or rigs with the engine alone. Use the asset's actual anchors, clips, groups and supported features as the binding.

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

With 0.10.0, pass `{ shell: true }` to `game.mount(container, options)` on a sized container. Maximize fills the screen. Maverick options remain available for volume, resolution and returning to windowed play. The renderer's anime camera look can be used in games and Cinemo. See [display and shading](https://github.com/Morville-Studios/maverick/blob/master/docs/GAME-DISPLAY.md).

## Managed loading

[Game and scene loading](docs/tutorial/19-loading.html) covers the five-second intro, shared and scene assets, project branding and recovery. The [IDE](tools/editor/README.md) supports quick play and full launch. Managed loading starts in 0.9.0. Existing synchronous startup remains supported.

## Current capabilities

- **Core Runtime & Loop:** Subclass `Game`, mount to any `<canvas>` or container via `game.mount(...)`, and step deterministically with `game.step(dt)` or `requestAnimationFrame`.
- **Scenes, Prefabs & Transitions:** `SceneManager` (`fade` / `wipe` / `iris` transitions), `PrefabRegistry`, and versioned `SceneSerializer`.
- **2D & 2.5D Worlds:** `Camera2D`, `ParallaxLayer`, orthogonal & isometric `TileMap` (Tiled/LDtk import), and A* `GridPathfinder`.
- **3D Worlds:** The optional experimental renderer supports animated GLB actors, cameras, lighting, character movement and flat-ground navigation. See [the 3D package](packages/render3d/README.md).
- **Genre-Agnostic Gameplay:** `StateMachine`, `ObjectPool`, `Blackboard`, `TimerManager`, `TweenManager`, `Signal<T>`, and `ParticleEmitter`.
- **Input, Collisions & Physics:** Keyboard, mouse, gamepad, and multi-touch/virtual stick; `SpatialHash`, bitmask layers, raycasts, right-triangle slopes, `oneWay` ledges, `stepTopDown()`, and `applyImpulse()` knockback.
- **Audio, UI, Lighting & Persistence:** Web Audio buses with `crossfadeMusic()` & `playSpatial()`, retained Canvas UI + `UIDialogBox`/`DialogRunner` + `LocalizationManager`, `Lighting2D`, `SaveManager`, `VersionChecker` CDN cache busting, and the **Visual Scene & TileMap Editor** (`tools/editor/` & [16-visual-editor.html](docs/tutorial/16-visual-editor.html)).

See [project primer](docs/PROJECT.md) for the architecture and [product roadmap](docs/ROADMAP.md) for game creation, shared engine priorities, and acceptance criteria.

## Install and run

Development commands require Node 20.19 or later on the Node 20 line, or Node 22.12 or later. Git hooks are opt-in: run `npm run setup:hooks` to set this checkout's `core.hooksPath` to `.githooks`.

```sh
npm ci
npm run typecheck
npm run build
npm run dev
```

Open the local portal at <http://127.0.0.1:5173/> and its demos at <http://127.0.0.1:5173/examples>. The local examples page also links to the 3D office demo; see [its setup instructions](examples/office3d/README.md) for the renderer and character fixtures.

### Install in a bundled project

These commands save exact versions from the stable engine and experimental renderer tags. Check the installed versions before using loading (0.9.0+) or the renderer’s `/cinematic` and `/xr` entries (0.1.0-alpha.9+). To test a pending release, use the [candidate archives](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/npm-release.md).

```sh
npm install --save-dev --save-exact @morvillestudios/maverick@latest
# Only when using the optional Three.js renderer
npm install --save-dev --save-exact @morvillestudios/maverick-render3d@next
```

The base supports ESM and CommonJS at both `@morvillestudios/maverick` and `@morvillestudios/maverick/dist`. The renderer is ESM only. Use runtime dependencies if your deployed app resolves these packages at runtime. Run `npm test` for the engine suite and `npm run verify:npm` to exercise both archives.

## Start a visual 2D game

Create a project in the [New Project wizard](docs/tutorial/editor/new-project.html) with **Visual 2D game**, or use the local CLI:

```sh
node packages/create-maverick/bin/create-maverick.js my-game --template visual-game
cd my-game
npm install
npm run dev
```

Open `/tools/editor/index.html` on the development server. The starter includes a title, playable stage and results scene, managed objects and sprite frames, a sound cue, UI layouts and visual rules for movement, jump, attack contact, score, save/load and scene transition. Use Scene, Sprite, Audio, UI and Behavior Studio to edit them, then use **Export Web ZIP** in the editor. Game-specific TypeScript is optional; the starter's TypeScript wires up Maverick and input.

## Minimal example

This example uses text so it does not depend on external image loading. Run it in a browser environment.

```ts
import { Game, type SystemPerformance } from '@morvillestudios/maverick';

class HelloGame extends Game {
  constructor() {
    super({ name: 'Hello', viewport: { width: 360, height: 270, fps: 24 } });
  }

  onReady() {}
  onDisengaged() {}
  onUpdate(_timeDelta: number) {}

  onDraw(_timeDelta: number, _performance: SystemPerformance) {
    this.Viewport.clear();
    this.Viewport.drawText('Hello, Maverick', { x: 24, y: 40 }, this.Fonts.get('default'));
  }
}

const container = document.getElementById('game-root');
if (container) {
  const game = new HelloGame();
  game.mount(container);
}
```

`timeDelta` is measured in seconds. Maverick runs updates at a fixed step derived from the configured FPS, bounds catch-up after a long frame, and draws once after the completed updates. Pausing during an update stops the remaining catch-up work for that frame. `terminate()` ends the active scheduler and clears pending game timers and tweens, so a later `start()` begins a fresh run. If `onReady()` throws during `mount()`, Maverick removes the listeners and any canvas it created before rethrowing the error.

## Development map

| Document | Purpose |
| --- | --- |
| [Agent entry point](AGENTS.md) | How coding agents orient and work in this repository |
| [Tutorial guides](docs/tutorial/index.html) | Beginner-to-advanced HTML guides covering every `0.4.0` feature |
| [Project primer](docs/PROJECT.md) | Purpose, architecture, commands, and source map |
| [Feature inventory](docs/FEATURES.md) | Code verified API and limitations |
| [Roadmap](docs/ROADMAP.md) | Cross-product work, dependencies and acceptance gates |
| [Architecture decisions](docs/adr/README.md) | Accepted cross-cutting architecture records |
| [Common rules](docs/rules/COMMON_RULES.md) | Repository wide development and documentation conventions |

Licensed under MIT; see [LICENSE](LICENSE).
