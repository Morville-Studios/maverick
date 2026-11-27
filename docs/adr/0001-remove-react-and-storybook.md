# ADR-0001: Remove React and Storybook in favor of pure TypeScript + Canvas OOP runtime

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

In `0.3.12`, React 18 is used in only three source files:

- `src/GameComponent.tsx`: mounts `<canvas>`, binds React mouse/blur handlers, calls `game.start()` / `game.terminate()` in `useEffect`, and renders `{game.Sprites.render()}`.
- `src/GameViewport.ts`: imports `RefObject` solely for `canvasRef: RefObject<HTMLCanvasElement> | null`.
- `src/SpriteManager.tsx`: uses `React.createRef()` and `render()` to mount hidden `<img>` elements in the DOM.

All other modules (`Game`, `GameElement`, `GameElementManager`, `CollisionBox`, `CollisionSets`, `SoundMixer`, `SoundChannel`, `GameFontManager`, `GameLog`) are already plain TypeScript. Storybook 7 is the only runnable example and exists solely to host `GameComponent`.

The product goal is a framework-agnostic, strongly-typed TypeScript 2D browser canvas engine (including isometric 2.5D sprite workflows) with minimal dependencies and a straightforward OOP entry point.

## Decision

1. **Remove React and Storybook**: Drop `react`, `react-dom`, `@types/react`, `prop-types`, `storybook`, `@storybook/*`, `.storybook/`, and `src/GameComponent.stories.tsx`.
2. **Preserve the OOP programming model**: Keep `Game` and `GameElement` subclasses plus the manager classes (`Viewport`, `Elements`, `Sprites`, `Fonts`, `Sounds`, `Logger`) as the primary developer interface.
3. **Replace `GameComponent` with direct DOM mounting**:
   - Add `game.mount(target: HTMLCanvasElement | HTMLElement)` to attach to an existing `<canvas>` or create and append one inside a container element, bind DOM pointer/focus listeners, and start the game.
   - Ensure `game.unmount()` / `game.terminate()` removes all DOM event listeners, stops timers/loops, and cleans up any created `<canvas>`.
4. **Decouple `GameViewport` from React refs**: Replace `canvasRef: RefObject<HTMLCanvasElement> | null` with a direct `HTMLCanvasElement | null` reference managed via `attachCanvas(canvas)` / `detachCanvas()`.
5. **Decouple `SpriteManager` from JSX**: Replace `React.createRef()` and `render()` hidden `<img>` tags with native `HTMLImageElement` (`new Image()`) loading and explicit ready/error state.
6. **Clean up module extensions**: Rename `src/Game.tsx` to `src/Game.ts` and `src/SpriteManager.tsx` to `src/SpriteManager.ts`; remove `src/GameComponent.tsx` and its export from `src/index.ts`.

## Alternatives Considered

- **Keep core framework-agnostic with an optional `game-reactor/react` adapter**: Rejected by the owner; React adds dependency and maintenance overhead without providing value for canvas-first 2D/isometric games.

## Consequences

- Zero runtime framework dependencies and simpler TypeScript declarations.
- Storybook must be replaced with a local, dependency-light HTML/browser sample and automated test harness (see `ROADMAP.md` P0.1–P0.2).
- `package.json` metadata, Rollup config, `README.md`, and `docs/FEATURES.md` must be updated alongside the code removal.

## Migration and Compatibility Impact

- **Breaking change from `0.3.x`** (requires a major/minor bump such as `0.4.0` before publishing):
  - `GameComponent` and `GameComponentProps` are removed.
  - `GameViewport.canvasRef` and `SpriteManager.render()` are removed.
- **Migration path for `0.3.x` consumers**:
  - Replace `<GameComponent id="..." game={myGame} />` with `myGame.mount(canvasOrContainer)` and call `myGame.terminate()` on teardown.
  - Existing `Game` and `GameElement` subclass logic remains compatible.
