# Maverick Game Engine project primer

[1.1.0 implementation ledger](engineering/tasks/MAV-152.md) · [Cinemo checks](engineering/tasks/MAV-153.md) · [1.0.0 implementation ledger](engineering/tasks/MAV-151.md)

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the [ownership decision and architecture review scale](adr/0043-product-ownership.md) for every task.

## Mission and product boundary

Maverick is an AI-first engine for 2D, isometric 2.5D and 3D browser games. Use [structured project files and CLI commands](MAVERICK-016.md) or import public APIs in your own project. [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) provides optional human-facing editing and debugging in a separate repository. Keep game code and engine releases independent of the IDE.

The [product roadmap](ROADMAP.md) coordinates game creation and shared engine work for Avatarium and Cinemo. The [Three.js viewport](../packages/render3d/README.md) shares the [engine package](engineering/npm-release.md) in 0.11.0. The rendering source under packages/render3d is a private compiler workspace under [ADR-0041](adr/0041-unified-renderer.md). Existing 2D projects can use compatibility settings. The default Game and synchronous viewports require WebGL2. Eligible scenes can use Auto or explicit WebGPU through createGraphicsSession3D. XR and camera banks use WebGL2. See [backend selection](MAVERICK-019.md#select-graphics-and-preserve-the-game).

## Observed repository state

- Package: `@morvillestudios/maverick` in development for [1.1.0](SPEC-1.1.0.md) with [browser checks](ENGINE-PARITY.md) (renamed from `game-reactor`; React and Storybook removed per [ADR-0001](adr/0001-remove-react-and-storybook.md)).
- Language and runtime: TypeScript, Three.js for 2D, isometric and 3D scenes, zero runtime UI framework dependencies (React and Storybook removed per ADR-0001).
- Build: Rollup creates CommonJS and ESM outputs and bundles declarations. See [all public entry points](engineering/npm-release.md).
- Runtime: one `Game` owns the viewport, element manager, sprite manager, font manager, sound mixer, logger, mutable state, and DOM canvas mounting (`mount`/`unmount`).
- Test state: `npm test` runs engine, example and headless scaffold tests.

## Architecture map

```mermaid
flowchart LR
  DOM[DOM Canvas / Container] -->|game.mount| Game[Game: lifecycle, loop, and input]
  Game --> Elements[GameElementManager]
  Game --> Viewport[GameViewport: shared Three.js surface]
  Game --> Sprites[SpriteManager: HTMLImageElement]
  Game --> Fonts[GameFontManager]
  Game --> Sound[SoundMixer and SoundChannel]
  Elements --> Element[GameElement subclasses]
  Element --> Collisions[CollisionSets and CollisionBox]
  Viewport --> Sprites
```

| Path | Responsibility |
| --- | --- |
| `src/Game.ts` | Lifecycle, DOM `mount`/`unmount`, timer, pause, manager ownership, update/draw/mouse hooks |
| `src/CanvasInput.ts` | Browser input, focus, capture and listener cleanup |
| `src/UI.ts` | Stable exports. Read UINode for contracts, UIWidgets for layout, UIControls for input, UIManager for focus, UIDialog for conversations and NineSlice for borders. |
| `src/KinematicBody.ts`, `src/VisualPhysicsConfig.ts` | Motion and validation. CollisionSystem handles contact response, SpatialHash indexes nearby objects and BoxCollider2D supplies invisible bounds. |
| `src/PostProcess.ts` | Shared viewport and renderer effect settings |
| `packages/create-maverick/lib/project.cjs` | Project commands and edits. See project-validation for the index, project-paths for filesystem boundaries, project-scenes for scenes and behaviors, project-media for references, project-data for reads, project-resources for asset checks and project-generation for registration. Install the tools together with install-project-tools. |
| `src/GameElement.ts`, `src/GameElementManager.ts` | Element contract, lookup, ordered update and draw |
| `src/GameViewport.ts` | Canvas attachment, clearing, image and text drawing |
| `src/SpriteManager.ts` | Native `HTMLImageElement` loading, preload/ready/error state, and sprite metadata registry |
| `src/CollisionBox.ts`, `src/CollisionSets.ts` | Axis aligned boxes and pairwise overlap query |
| `src/SoundMixer.ts`, `src/SoundChannel.ts` | Audio element pool and source registry |
| `src/GameFontManager.ts`, `src/GameLog.ts` | Font definitions and logging |
| `src/index.ts` | Public reexports |

## Local commands

| Command | Current purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run typecheck` | Typecheck TypeScript sources |
| `npm run build` | Compile rendering, build CommonJS, ESM and browser outputs and generate declarations |
| `npm test` | Build and run the regression suites |

Follow the [release checks](engineering/npm-release.md) to test every public entry in an isolated consumer. Use `npm run build:circus` to regenerate the browser bundle shared by the hosted tutorials after engine changes.

## Documents and ownership

| File | Owns |
| --- | --- |
| `README.md` | Public introduction and minimal usage |
| `docs/FEATURES.md` | Observed current behavior and limitations, verified against source |
| `docs/ROADMAP.md` | Current cross-product delivery sequence, acceptance gates, dependencies and open decisions |
| `docs/SPEC-0.4.0.md` | Proposed `0.4.0` architecture plan, gap analysis, and workstream contracts |
| `docs/tutorial/` | Progressive HTML/CSS tutorial guides from Beginner to Advanced |
| `docs/rules/COMMON_RULES.md` | Agent and contributor working agreement |
| `docs/rules/{ARCHITECT,ENGINE,QA,TOOLING}.md` | Task specific role guidance |
| `docs/adr/` | Accepted architecture decisions once made |

Start with `AGENTS.md` in new agent sessions. Read the feature inventory before touching engine behavior, and the roadmap before selecting modernization work. Keep proposed features out of the current API reference until implemented and verified.
