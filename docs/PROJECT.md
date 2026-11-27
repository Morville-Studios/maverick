# Game Reactor project primer

## Mission and product boundary

Game Reactor began as a JavaScript and TypeScript browser SDK modeled on traditional 2D engines. The proposed direction is a web first 2D engine with a useful runtime, authoring workflow, and export path. "Comparable to Unity and Godot" is an ambition for the **2D game creation workflow**, not a claim of current feature parity or a commitment to their 3D, native, or asset marketplace scope. The roadmap contains proposed work, not approved product behavior.

## Observed repository state

- Package: `game-reactor` version `0.3.12`; last visible source commit is from May 2023.
- Language and framework: TypeScript, React 18, Canvas 2D; Storybook 7 is the only runnable example.
- Build: Rollup creates CommonJS and ESM outputs and attempts to bundle declarations. Package exports currently expose `./dist` only.
- Runtime: one `Game` owns the viewport, element manager, sprite manager, font manager, sound mixer, logger, and mutable state.
- Test state: no tests or test runner; `npm test` intentionally fails. No CI workflow or sample game application is present.
- Dependency state at audit: `node_modules` and `dist` are absent, so build and package consumption were not verified in this audit.

## Architecture map

```mermaid
flowchart LR
  React[GameComponent: React mount and mouse events] --> Game[Game: lifecycle and timer]
  Game --> Elements[GameElementManager]
  Game --> Viewport[GameViewport: Canvas 2D]
  Game --> Sprites[SpriteManager: DOM images]
  Game --> Fonts[GameFontManager]
  Game --> Sound[SoundMixer and SoundChannel]
  Elements --> Element[GameElement subclasses]
  Element --> Collisions[CollisionSets and CollisionBox]
  Viewport --> Sprites
```

| Path | Responsibility |
| --- | --- |
| `src/Game.tsx` | Lifecycle, timer, pause, manager ownership, update and draw hooks |
| `src/GameComponent.tsx` | Canvas mount, React lifecycle, mouse event translation |
| `src/GameElement.ts`, `src/GameElementManager.ts` | Element contract, lookup, ordered update and draw |
| `src/GameViewport.ts` | Canvas access, clearing, image and text drawing |
| `src/SpriteManager.tsx` | Image source references and sprite metadata registry |
| `src/CollisionBox.ts`, `src/CollisionSets.ts` | Axis aligned boxes and pairwise overlap query |
| `src/SoundMixer.ts`, `src/SoundChannel.ts` | Audio element pool and source registry |
| `src/GameFontManager.ts`, `src/GameLog.ts` | Font definitions and logging |
| `src/index.ts` | Public reexports |
| `src/GameComponent.stories.tsx` | Interactive demonstration, not an automated test |

## Local commands

| Command | Current purpose |
| --- | --- |
| `npm ci` | Install locked dependencies |
| `npm run build` | Build package with Rollup |
| `npm run storybook` | Run visual example |
| `npm run build-storybook` | Build Storybook static output |
| `npm test` | Placeholder; fails by design until test infrastructure is added |

Run package smoke tests after the first tooling milestone; an in repo build alone cannot prove that `game-reactor/dist` and declaration imports work in a consumer.

## Documents and ownership

| File | Owns |
| --- | --- |
| `README.md` | Public introduction and minimal usage |
| `docs/FEATURES.md` | Observed current behavior and limitations, verified against source |
| `docs/ROADMAP.md` | Proposed direction, sequence, acceptance gates, and open decisions |
| `docs/rules/COMMON_RULES.md` | Agent and contributor working agreement |
| `docs/rules/{ARCHITECT,ENGINE,QA,TOOLING}.md` | Task specific role guidance |
| `docs/adr/` | Accepted architecture decisions once made |

Start with `AGENTS.md` in new agent sessions. Read the feature inventory before touching engine behavior, and the roadmap before selecting modernization work. Keep proposed features out of the current API reference until implemented and verified.
