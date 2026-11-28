![Maverick Game Engine™](/public/images/logo.png)

# Maverick Game Engine™

**Maverick Game Engine™** (`maverick`, formerly `game-reactor`) by [Morville Studios](https://morvillestudios.com) is a TypeScript 2D and isometric 2.5D game runtime for the browser. Official site & interactive tutorials: **[maverick.morvillestudios.com](https://maverick.morvillestudios.com)**.

It renders to an HTML `<canvas>` using an object-oriented `Game` and `GameElement` model without any UI framework dependency. The [feature inventory](docs/FEATURES.md) separates working behavior from partial APIs and planned capabilities.

## Current capabilities

- Subclass `Game` and implement lifecycle, update, and draw callbacks.
- Mount directly to a `<canvas>` or container `HTMLElement` via `game.mount(...)` and clean up with `game.unmount()`.
- Register `GameElement` objects for ordered updates and drawing.
- Load image sources natively via `SpriteManager` and draw images and text to a 2D canvas.
- Register fonts and audio sources; play audio through a small channel pool.
- Receive mouse click, down, and up callbacks from the mounted canvas.
- Use basic axis aligned collision boxes directly.

See [project primer](docs/PROJECT.md) for the architecture and [modernization roadmap](docs/ROADMAP.md) for gaps, priorities, and acceptance criteria.

## Install and run

```sh
npm ci
npm run typecheck
npm run build
```

The published package is `maverick`. Its export map exposes both `maverick` (`.`) and `maverick/dist`. Run `npm test` for the unit test suite (`node --test`).

## Minimal example

This example uses text so it does not depend on external image loading. Run it in a browser environment.

```ts
import { Game, type SystemPerformance } from 'maverick';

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
| [Roadmap](docs/ROADMAP.md) | Prioritized modernization work and release gates |
| [Architecture decisions](docs/adr/README.md) | Accepted cross-cutting architecture records |
| [Common rules](docs/rules/COMMON_RULES.md) | Repository wide development and documentation conventions |

Licensed under MIT; see [LICENSE](LICENSE).
