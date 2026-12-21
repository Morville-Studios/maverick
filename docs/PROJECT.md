# Maverick Game Engine project primer

## Mission and product boundary

Maverick Game Engine (originally created as `game-reactor`) is a web-first engine for 2D, isometric 2.5D and 3D games. Its product goals include runtime, authoring and export workflows for visual and code-first creators. The experimental renderer includes opt-in [Room Studio](ROOM-STUDIO.md) for new Three projects. Unity and Godot inform the desired creation workflow without implying feature parity.

The [product roadmap](ROADMAP.md) coordinates game creation and shared engine work for Avatarium and Cinemo. The [optional Three.js viewport](../packages/render3d/README.md) is a separate [npm candidate](engineering/npm-release.md). Existing 2D projects, APIs and browser behavior remain supported.

## Observed repository state

- Package: `@morvillestudios/maverick` candidate baseline `0.9.0` (renamed from `game-reactor`; React and Storybook removed per [ADR-0001](adr/0001-remove-react-and-storybook.md)).
- Language and runtime: TypeScript, HTML5 Canvas 2D and optional WebGL2 sprite rendering, zero runtime UI framework dependencies (React and Storybook removed per ADR-0001).
- Build: Rollup creates CommonJS and ESM outputs and bundles declarations. Package exports expose `.` and `./dist`.
- Runtime: one `Game` owns the viewport, element manager, sprite manager, font manager, sound mixer, logger, mutable state, and DOM canvas mounting (`mount`/`unmount`).
- Test state: `npm test` runs engine, example, scaffolding and editor tests.

## Architecture map

```mermaid
flowchart LR
  DOM[DOM Canvas / Container] -->|game.mount| Game[Game: lifecycle, loop, and input]
  Game --> Elements[GameElementManager]
  Game --> Viewport[GameViewport: Canvas 2D or WebGL2 sprites]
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
| `npm run build` | Build CJS, ESM, and declarations with Rollup |
| `npm test` | Build and run the regression suites |

Run `npm run verify:npm` before release; an in repo build alone cannot prove that `@morvillestudios/maverick` and `@morvillestudios/maverick/dist` declaration imports work in a consumer.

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
