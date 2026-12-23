# create-maverick

Every generated project includes an `AGENTS.md` file. It directs assistants to check the installed Maverick APIs before implementing any feature. Keep these instructions in the project when sharing it.

The `create-maverick` command scaffolds a managed Maverick browser game. The generated project keeps code, data, and media for each resource type under `src/content/<type>/`, with `maverick.project.json` as its resource index.

From the Maverick repository root, run `node packages/create-maverick/bin/create-maverick.js my-game --project-id my-game --width 960 --height 540` to set the stable project ID and logical canvas size at creation. Omit the options for the existing 640×360 starter. Width and height are whole logical pixels from 64 to 4096; the ID uses lowercase letters, digits and hyphens and starts with a letter.

Change into the new folder with `cd my-game`. For an unpublished engine, follow the [archive instructions](../../docs/USAGE.md#before-publication). After publication, run `npm install`, `npm run dev`, `npm run check:project`, or `npm run build`. The build emits `dist/index.html` with game code and assets. The visual-game template uses schema v6. The default starter uses schema v4 with `startupSceneId`, a SceneSerializer JSON starter scene, and an indexed object factory. Generated registration imports that data and factory at build time. Run `npm run upgrade:project -- preview`, then `npm run upgrade:project -- apply <revision-from-preview>` to advance a v4 project to v5 for opt-in raised maps and managed object footprints. Preview does not change files.

## Work from the terminal

Use [the 0.16.0 guide](../../docs/MAVERICK-016.md) for a complete workflow. Keep `npm run dev` for the game. Use `npm test` to validate the project and run its Node tests. Supply gameplay tests for your own changes. For visual editing, open the folder separately with [Maverick IDE](https://github.com/Morville-Studios/maverick-ide). New games have no bundled editor service.

| Option | Values |
|---|---|
| --template | starter, blank, platformer, top-down, isometric, visual-game |
| --input-preset | keyboard, keyboard-gamepad |
| --startup-scene | starter, title |
| --base-path | ./, / or an absolute URL path ending in / |
| --renderer | three by default. Older canvas2d and webgl2 settings select the same renderer. |

## Managed content

- Edit the project index and authored files. Run `npm run generate:project` to refresh registrations and `npm run check:project` before building.
- For scene logic, use [visual behaviors](../../docs/SPEC-MAVERICK-DUAL-BEHAVIOR.md) or TypeScript. For maps, Scene.Map.isWalkable checks collision-enabled ground layers. Choose map sprites with top-left pivots and tile-sized frames.
- Pass getManagedSheet and getManagedClip results to FrameAnimationController. Use frameRegionsOverlap for role-based contacts.
- Load UI data with getManagedUILayout and mount it with mountManagedUI. Bind command IDs in game code and dispose the returned handle when the screen exits.
- Call preloadManagedFonts before the first frame that needs a custom font. Use getManagedSound to read PCM WAV cue defaults and start playback after user activation.

## Compatibility and recovery

`maverick-project` provides the checker, generated registration, revision, recovery, operation-bundle, and migration commands. Operation bundle version 1 remains accepted. Version 2 adds `expectedFiles` SHA-256 preconditions so an editor save cannot overwrite a scene file changed since it was opened. Newly generated projects include this support in `tools/project.cjs`; an older generated project's copied tool must be updated before applying a version 2 bundle. See the generated project README and [ADR-0009](../../docs/adr/0009-managed-project-format.md) for the accepted project contract.

For an existing indexed project, use a current `maverick-project` service from this package in the game root: `maverick-project upgrade preview [startup-scene-id]` prints the current revision and affected files without writing. Then run `maverick-project upgrade apply <revision> [startup-scene-id]`. This advances one schema version at a time through v6. The v1 upgrade accepts only the known unmodified generated `MyGame.ts` startup code. Custom game startup code requires a reviewed integration of `getStartupSceneId()` before upgrading. Project schema and operation-bundle versions are separate formats.

## Managed loading

Every new game uses Three.js through @morvillestudios/maverick. The same package supplies 2D, isometric and 3D rendering. Existing projects keep their pins. Older --renderer arguments are accepted for script compatibility and use the same renderer.

The generated loading plan assigns unlisted media to the shared launch batch. Project loading settings can assign required and optional media to scenes, change the colors and caption, and select a sprite sheet as a custom logo. Save and regenerate before testing a full launch. Use game.Scenes.loadTo(id, game) in authored transitions for scenes with declared prerequisites.
