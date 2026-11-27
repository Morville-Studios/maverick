# Game Reactor

Game Reactor is an experimental TypeScript 2D game runtime for the browser. It draws to an HTML canvas and offers a React component for mounting a game. The current code is a small SDK, not yet a Unity or Godot equivalent. The [feature inventory](docs/FEATURES.md) separates working behavior from partial APIs and planned capabilities.

## Current capabilities

- Subclass `Game` and implement lifecycle, update, and draw callbacks.
- Register `GameElement` objects for ordered updates and drawing.
- Draw full image sources and text to a 2D canvas.
- Register fonts and audio sources; play audio through a small channel pool.
- Receive mouse click, down, and up callbacks from `GameComponent`.
- Use basic axis aligned collision boxes directly.

See [project primer](docs/PROJECT.md) for the architecture and [modernization roadmap](docs/ROADMAP.md) for gaps, priorities, and acceptance criteria.

## Install and run

```sh
npm ci
npm run build
npm run storybook
```

The published package is `game-reactor`. Its current export map exposes the `game-reactor/dist` subpath. Package consumption and declarations still need verification and are a roadmap priority. The repository's `npm test` script is a placeholder that exits with an error; there is no automated test suite yet.

## Minimal example

This example uses text so it does not depend on remote image loading. Run it in a browser environment with React.

```tsx
import { useState } from 'react';
import {
  Game,
  GameComponent,
  type SystemPerformance,
} from 'game-reactor/dist';

class HelloGame extends Game {
  constructor() {
    super({ name: 'Hello', viewport: { width: 360, height: 270, fps: 24 } });
  }

  onReady() {}
  onDisengaged() {}
  onUpdate(_timeDelta: number) {}

  onDraw(_timeDelta: number, _performance: SystemPerformance) {
    this.Viewport.clear();
    this.Viewport.drawText('Hello, Game Reactor', { x: 24, y: 40 }, this.Fonts.get('default'));
  }
}

export function HelloGameView() {
  const [game] = useState(() => new HelloGame());
  return <div style={{ width: 360, height: 270 }}>
    <GameComponent id="hello" game={game} />
  </div>;
}
```

The game instance must be stable across React renders. `timeDelta` is elapsed seconds between executed updates. The loop aims for the configured FPS, but its current `setInterval` scheduler does not guarantee a fixed simulation step. `Game` also constructs browser audio objects immediately, so create it on the client.

## Development map

| Document | Purpose |
| --- | --- |
| [Agent entry point](AGENTS.md) | How coding agents orient and work in this repository |
| [Project primer](docs/PROJECT.md) | Purpose, architecture, commands, and source map |
| [Feature inventory](docs/FEATURES.md) | Code verified API and limitations |
| [Roadmap](docs/ROADMAP.md) | Prioritized modernization work and release gates |
| [Common rules](docs/rules/COMMON_RULES.md) | Repository wide development and documentation conventions |

Licensed under MIT; see [LICENSE](LICENSE).
