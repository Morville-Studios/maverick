# AI guide for projects that use Maverick

Use this guide when helping a developer build a game, asset viewer or movie tool. For changes inside Maverick itself, start with [AGENTS.md](../AGENTS.md) and the [project primer](PROJECT.md). The [human guide](USAGE.md) contains the import table and working examples. Treat [roadmap items](ROADMAP.md) as proposals until the installed package supports them.

## Inspect the project first

1. Read the app's package manifest, lockfile, entry point and existing tests. Run `npm ls @morvillestudios/maverick three --all` from the app root. State the version you find. A local preview archive and a registry install prove different things.
2. Check the installed package's `exports` and type declarations. For example, run the following to verify the game and viewport APIs without opening a browser.

```sh
node --input-type=module -e "import {Game} from '@morvillestudios/maverick'; import {mountViewport} from '@morvillestudios/maverick/render3d'; console.log(typeof Game, typeof mountViewport)"
```

Expect `function function`. If resolution fails, check the installed version and [migration steps](USAGE.md#migration) before changing application code. Never invent an export to satisfy a missing import.

3. Check who owns the rendering surface, animation clock and cleanup. Preserve existing scenes, asset paths, camera timing, user settings and saved projects. For generated games inspect `maverick.project.json`, edit source data and use the project's generation and validation scripts. Generated registration files are overwritten on rebuild.

## Choose the smallest integration

- **New game** — Use the [first game](../README.md#first-game). Mount once on a sized host. Use seconds in updates, logical pixels for drawing and one engine clock. Unmount on route changes.
- **2D or isometric game with a 3D world** — Follow the [mixed example](USAGE.md#mixed-scene). Use `game.Viewport.Three` after mount. Submit `draw3D` before drawing interface elements. Let the game present the frame and release its own renderer.
- **Editor preview** — Use [mountViewport](USAGE.md#editor-or-film-preview) on an unused host. Reuse the view between frames. Release loaded models, stop callbacks, disconnect observers and dispose the view when closing the panel.
- **Asset editor** — Keep model creation, character customization and project formats in the authoring app. Use `/physics` to validate data and `/production` to simulate it. Preserve the binding between a rig and its assets.
- **Movie editor** — Keep the timeline, editing and export decisions in the host. Use `/cinematic` for camera views and frame capture. Verify a paused frame, a seek and a camera change.
- **Missing capability** — Check [implemented features](FEATURES.md) and the package declarations. Describe the gap and its reproduction. Put reusable engine work in Maverick and application rules in the host.

All paths in the [import table](USAGE.md#choose-an-import) belong to `@morvillestudios/maverick`. Do not add another renderer package, a source alias, copied engine code, a demo import, a sibling repository or a second WebGL context on the same canvas. Three.js is the shared renderer. For a scratch drawing texture a detached canvas is valid.

## Verify and report

- Use the app's own test and build scripts. For a generated project run `npm run check:project` and `npm run build`. In a browser check the visible result, input mapping after resize, fullscreen return when enabled, and repeated open/close. Capture any browser errors.
- For package work follow [release verification](engineering/npm-release.md). Test in a clean consumer with only the archive. Verify an actual registry install after publication. Distinguish simulated host checks from a real Avatarium or Cinemo run.
- Report the version and installation source, what changed, checks actually run, observed output and outstanding work. Leave publishing, deprecation and Git operations to the owner unless explicitly authorized.

## Example request to an assistant

> Read the installed Maverick declarations and the mixed scene guide. Add a 3D cube behind the existing score display. Preserve the game clock, input and save data. Verify that the score stays visible after resize, that the same canvas remains mounted and that leaving the screen releases it. Report what you tested.
