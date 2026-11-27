# Feature inventory: current `0.3.12` source

This is a code verified description of the repository at the November 2026 audit. "Working" means an implementation exists; it does not imply a passing test or polished browser behavior. The public surface is reexported by `src/index.ts`, while the published package's current export map only names `game-reactor/dist`.

| Area | Status | Current behavior and limits |
| --- | --- | --- |
| Game lifecycle | Partial | `Game` defines `onReady`, `onDisengaged`, `onUpdate`, `onDraw`, `start`, `pause`, and `terminate`. `GameComponent` starts on mount and terminates on unmount. Repeated starts call `onReady` again; visibility pause has no automatic resume and its document listener is never removed. |
| Timing | Partial | A 10 ms `setInterval` attempts configured FPS (default **24**), passing elapsed seconds to callbacks. Update and draw execute together with no fixed step, interpolation, or catch up policy. `SystemPerformance` exposes frame counters, not measured FPS. |
| Elements | Partial | `GameElementManager.add/get/update/redraw` stores named elements and iterates insertion order. There is no remove, clear, duplicate name guard, scene hierarchy, or component system. `GameElement` requires `GameLog` in its constructor and has mutable config/state. |
| Canvas viewport | Working with limits | `GameViewport.clear` clears and fills the configured width/height; `drawElement` draws a full registered image at element position; `drawText` uses a font config. The canvas stretches to its parent CSS size with no DPR or aspect ratio handling. |
| Images and sprites | Partial | `SpriteManager.addSource` registers a hidden React `<img>` reference; `getSource` retrieves the element. `addSprite/getSprite` store crop and offset metadata, but drawing does not use that metadata. No preload, ready/error state, atlas rendering, or animation playback exists. |
| Fonts and text | Partial | `GameFontManager` supplies a default font plus named configs; `drawText` supports fill and optional stroke. Config fields `style`, `variant`, and `weight` are stored but not applied. |
| Audio | Partial | `SoundMixer` registers URLs and reserves 10 `HTMLAudioElement` channels by default. It plays on the next ready channel and can stop all. There are no buses, volume controls, decoded asset loading, or reliable playback error reporting. |
| Collisions | Partial | `CollisionBox` computes world bounds from an element's position. `CollisionSets.collidesWithElement` checks active box pairs using corner containment. It is a manual query, not collision events or physics. The `GameElement` constructor replaces any supplied collision set. |
| Input | Partial | `GameComponent` forwards mouse click/down/up with button, modifiers, and canvas relative CSS coordinates. Coordinates are not converted to logical canvas pixels after CSS scaling. No keyboard, touch, pointer, gamepad, action mapping, or accessibility input layer. |
| Debug displays | Placeholder | `showCollisions` and `showPerfStats` config flags exist. Collision drawing is commented out; the Storybook game draws its own frame text when `showPerfStats` is true. The engine does not render either overlay. |
| Storybook demo | Present | Demonstrates a moving image, audio on mouse down, and FPS variants. It uses remote asset URLs and calls `clear()` inside an element draw method, so it is not a reliable multiple element example. |
| Package and quality | Unverified | Rollup, declarations, and `./dist` export are configured. There is no test suite, CI, package consumer smoke test, accessibility check, or performance budget. |

## Public API map

| Export | Principal members |
| --- | --- |
| `Game`, `GameConfig`, `SystemPerformance`, `GameMouseEvent` | Abstract game callbacks; `Config`, `State`, `Viewport`, `Elements`, `Sprites`, `Fonts`, `Sounds`, `Logger`; mouse callback hooks |
| `GameComponent`, `GameComponentProps` | React canvas wrapper taking `id`, `game`, optional `className` |
| `GameElement`, `GameElementManager` | Abstract element callbacks; name based registry and iteration |
| `GameViewport`, `ViewPortConfig` | Canvas context, clear, image and text drawing |
| `SpriteManager`, `SpriteConfig` | Image source and sprite metadata registration |
| `CollisionBox`, `CollisionSets` | Axis aligned box data and manual overlap query |
| `SoundMixer`, `SoundChannel` | URL based audio and pooled HTML audio elements |
| `GameFontManager`, `GameLog` | Named font configs and console logging |

## Known correctness and design risks

1. `Game` constructs `SoundChannel` instances with `new Audio()` and subscribes to `document` in its constructor. Constructing a game during server rendering can fail; the listener survives termination.
2. `GameComponent` sets the viewport ref during render and has a mount effect with no `game` dependency. A replacement `game` prop can leave the new instance unstarted while the old one continues.
3. Sprite source registration is imperative, while hidden images are rendered only when React rerenders. Adding a source after mount has no explicit React update. Unknown source IDs throw through property access; loading and decoding are not awaited.
4. `GameElementManager.add` silently overwrites name lookup while appending another instance to its iteration array. There is no removal, and the demo's `onReady` adds an element on every start.
5. `CollisionSets` uses corner tests; edge crossing can overlap without any corner inside the other rectangle. The element constructor discards `config.collisions`.
6. `SoundChannel.play` catches playback rejection, logs it, then marks the channel `playing`; paused channels are not made ready by `stopAll`, so the pool can exhaust.
7. `generateConfig()` returns a shared default object. Default nested `pos` and `size` are also shallow copied, which can share mutable state between elements.
8. Package declaration output path and export map have no consumer test. Build and npm package behavior must be established before promising compatibility.

## Source of truth and status discipline

The source files named in `docs/PROJECT.md` are evidence for this inventory. Change this file with any engine API or behavior change. Mark a capability "working" only after its intended behavior has a reproducible verification path; do not infer readiness from a config field or registry method.
