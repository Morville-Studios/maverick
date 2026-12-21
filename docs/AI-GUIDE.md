# AI guide for projects that use Maverick

## First step for every task

Check what Maverick already provides **before proposing a design, writing code or adding dependencies**. This applies to new projects, changes, fixes and reviews, even if the user only describes the desired result. No prompt reminder is required.

1. Identify the installed version, public exports and types. Look for the existing integration in the host. When developing Maverick itself, inspect the source, tests and package exports for the target version.
2. Map each required behavior to an existing API, a game-specific decision or a verified gap. For example, “jump twice” needs Maverick gravity and contacts. The game sets jump speed and limits the number of jumps. Keep this check brief and do it without asking the user to inventory the engine.
3. Reuse and configure the existing API. Do not add parallel renderers, model loaders, animation clocks, physics calculations, input polling loops, caches or equivalent libraries for capabilities Maverick provides. Import from `@morvillestudios/maverick` and its documented subpaths. A copied demo or engine file is never a runtime dependency.
4. If the API seems insufficient, check configuration, version and supported extensions. Reproduce the missing behavior with the public API. When authorized, implement reusable support in Maverick, export it, test the packed package and use it in the host. Otherwise record the gap and continue independent work. Do not hide it behind a second implementation.
5. Review the diff for duplicated behavior. Exercise the actual engine path in a test. Check that the result still works using the installed package alone.

## Where to look first

Use the installed declarations to confirm these examples for the version in use. A slash path below follows `@morvillestudios/maverick`.

| Requested behavior | Maverick owns | The game or host owns |
| --- | --- | --- |
| Draw 2D, isometric and 3D together | Root `Game`, viewport, Three.js rendering, layers and frame timing | Scene composition, art and rules |
| Display models or play animation | `/render3d` viewport, `prepareGLB`, actor instances, rigs, clips and `CharacterAnimator3D` | Asset selection, authored clips and when to play them |
| Load content and change scenes | Root `LoadingSession`, scene stack and asset lifecycle | Which assets and scenes to request |
| Move, jump or collide | Root `KinematicBody.step`, `CollisionSystem` and `CollisionBox` | Speeds, jump limits, score and win conditions |
| Walk, navigate or interact in 3D | `/render3d` character controller, navigation, `canSeeCharacter3D` and `headingTo3D` | Destinations, conversation range and dialogue |
| Validate and simulate authored assets | `/physics` validation and `/production` simulation, particles and character effects | Models, costumes, authored settings and creative tools |
| Direct a shot or enter VR | `/cinematic` cameras and capture, `/xr` headset and input support | Story, timeline, shot choices and interaction rules |
| Controls, menus, sound and saves | Root action bindings, `gamepadStick`, UI, audio and persistence APIs | Bindings, labels, music and save contents |

## Check the project and version

In the engine repository, start with [AGENTS.md](https://github.com/Morville-Studios/maverick/blob/master/AGENTS.md) and the [project primer](https://github.com/Morville-Studios/maverick/blob/master/docs/PROJECT.md). Treat roadmap items as proposals until implementation and public exports are verified.

For [0.12.0](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-012.md), also check `/production` for `FrameProfiler3D`, `CharacterStream3D`, `facialTrack3D`, `alignInteraction3D`, `rigPlayback3D`, `compareGLBVariants3D` and `packAtlas3D`. Check `/cinematic` for `captureTake`. Preserve authored room decks and keep breakpoints in the development server. Record [external checks](https://github.com/Morville-Studios/maverick/blob/master/docs/EXTERNAL-TESTING.md) separately from local tests.

1. Read the app's package manifest, lockfile, entry point and existing tests. Run `npm ls @morvillestudios/maverick three --all` from the app root. State the version you find. A local preview archive and a registry install prove different things.
2. Check the installed package's `exports` and type declarations. For example, run the following to verify the game and viewport APIs without opening a browser.

```sh
node --input-type=module -e "import {Game} from '@morvillestudios/maverick'; import {mountViewport} from '@morvillestudios/maverick/render3d'; console.log(typeof Game, typeof mountViewport)"
```

Expect `function function`. If resolution fails, check the installed version and [migration steps](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#migration) before changing application code. Never invent an export to satisfy a missing import.

3. Check who owns the rendering surface, animation clock and cleanup. Preserve existing scenes, asset paths, camera timing, user settings and saved projects. For generated games inspect `maverick.project.json`, edit source data and use the project's generation and validation scripts. Generated registration files are overwritten on rebuild.

## Choose the smallest integration

- **New game** — Use the [first game](https://github.com/Morville-Studios/maverick/blob/master/README.md#first-game). Mount once on a sized host. Use seconds in updates, logical pixels for drawing and one engine clock. Unmount on route changes.
- **2D or isometric game with a 3D world** — Follow the [mixed example](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#mixed-scene). Use `game.Viewport.Three` after mount. Submit `draw3D` before drawing interface elements. Let the game present the frame and release its own renderer.
- **Editor preview** — Use [mountViewport](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#editor-or-film-preview) on an unused host. Reuse the view between frames. Release loaded models, stop callbacks, disconnect observers and dispose the view when closing the panel.
- **Asset editor** — Keep model creation, character customization and project formats in the authoring app. Use `/physics` to validate data and `/production` to simulate it. Preserve the binding between a rig and its assets.
- **Movie editor** — Keep the timeline, editing and export decisions in the host. Use `/cinematic` for camera views and frame capture. Verify a paused frame, a seek and a camera change.
- **Missing capability** — Check [implemented features](https://github.com/Morville-Studios/maverick/blob/master/docs/FEATURES.md) and the package declarations. Describe the gap and its reproduction. Put reusable engine work in Maverick and application rules in the host.

All paths in the [import table](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#choose-an-import) belong to `@morvillestudios/maverick`. Do not add another renderer package, a source alias, copied engine code, a demo import, a sibling repository or a second WebGL context on the same canvas. Three.js is the shared renderer. For a scratch drawing texture a detached canvas is valid.

## Verify and report

- Use the app's own test and build scripts. For a generated project run `npm run check:project` and `npm run build`. In a browser check the visible result, input mapping after resize, fullscreen return when enabled, and repeated open/close. Capture any browser errors.
- For package work follow [release verification](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/npm-release.md). Test in a clean consumer with only the archive. Verify an actual registry install after publication. Distinguish simulated host checks from a real Avatarium or Cinemo run.
- Report the version and installation source, what changed, checks actually run, observed output and outstanding work. Leave publishing, deprecation and Git operations to the owner unless explicitly authorized.

## Example request to an assistant

> Check the installed Maverick APIs first and reuse the shared rendering and input systems. Read the mixed scene guide. Add a 3D cube behind the existing score display. Preserve the game clock, input and save data. Verify that the score stays visible after resize, that the same canvas remains mounted and that leaving the screen releases it. Report what you tested.
