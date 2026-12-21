# Maverick Scene Editor: managed projects

[Generate a game](../../packages/create-maverick/README.md) · [Use the unified renderer](../../docs/USAGE.md) · [AI integration guide](../../docs/AI-GUIDE.md)

For the development editor run `npm ci` and `npm run build` at the repository root and serve that root over HTTP. The editor imports the browser build from `dist/browser`. The hosted editor uses the self-contained tutorial bundle.

The static editor supports standalone SceneSerializer JSON import/export and reads indexed scene data from a managed Maverick project. The managed runtime path is tracked in [MAV-046](../../docs/engineering/tasks/MAV-046.md).

Open `project-browser.html` to inspect every indexed resource's exact source paths and known references from managed scene, map and animation data. TypeScript references are not scanned, so an empty reference list does not authorize deletion.

## Project settings / Loading

Select **Loading** in the scene editor, open the project folder and expand **Project settings / Loading**. Choose the launch scene, an imported PNG logo, an accessible label and colors. The first five visible seconds of game startup use Maverick branding. The project logo takes over for any remaining wait and later scenes.

**Edit scene bundle** lists assets and the known byte total. The editor follows managed scene, map, UI, behavior and animation references. Assets referenced by the scene are required. Assign additional assets for scripts as required or optional per scene, or shared across the game. Unassigned assets default to shared for existing code. Selecting shared removes duplicate per-scene assignments. Save to the local IDE service or apply the downloaded operation bundle with the project CLI. Reopen the project after applying changes.

**Play Scene** loads the selected scene without a minimum wait. Check **Full launch** before Play to run the hosted game's startup scene and splash. The standalone editor simulates startup with the inspected scene. The Play inspector shows phase and item counts. A generated project must use the loading-capable SDK and launchProject template to run the managed path. Older SDK versions retain synchronous play.

Open `new-project.html` to create a schema-v4 managed project in a user-granted empty folder. Choose a folder name matching the project name, then run the shown install/check/dev commands there. The wizard scaffold is checked for byte parity with the CLI and never overwrites an existing folder.

Open `ui-studio.html` with a schema-v4 project to create a Canvas UI layout. The hierarchy, canvas and inspector edit widget data, keyboard focus order and optional per-axis anchors. **Preview with Maverick** instantiates real widgets at a chosen logical viewport size and logs command IDs without running game rules. Anchors resolve once at mount against the authored reference size; changing the viewport later requires remounting. Export a save bundle, apply it through the project service, and reopen. Gamepad navigation and complete wired menu flows remain staged work.
The **New Layout** selector includes blank, title, HUD, pause, settings and save/load starting layouts. These provide command IDs that game code must bind; they do not implement save slots or game transitions automatically.

Open `code-studio.html` to edit existing authored TypeScript in `src/game/MyGame.ts`, `src/main.ts`, indexed scene/object scripts, or discovered `src/content/systems/` scripts. It excludes `src/generated/`. Save exports a hash-checked code bundle; **New System Script** exports a checked new file. Apply either through `npm run apply:project -- path/to/bundle.json`, reopen the folder, then run `npm run diagnose:project` and click **Load Diagnostics**. The command writes `.artifacts/diagnostics.json` with validation, TypeScript or build errors tagged by resource and source path. Code Studio reads that report; it does not compile TypeScript in the browser.

1. Serve `tools/editor/` from localhost or HTTPS in a browser with `showDirectoryPicker`. Select **Open Project Folder** and grant read access to a managed game's root folder.
2. Choose a scene with a `data` entry in `maverick.project.json` pointing to SceneSerializer v1 JSON under `src/content/scenes/`. Edit it in the hierarchy, canvas or inspector. In a schema v2 project, the **+ Object** palette lists indexed object types.
3. Choose **Export Save Bundle**. From the game folder, run `npm run apply:project -- path/to/downloaded-operation.json`, then `npm run check:project`. Reopen the folder in the editor to refresh its revision.
4. **New Scene**, **New Object**, **Set Startup**, **Duplicate Scene**, **Move Scene File**, and safe deletion actions export project operation bundles. Duplicate and delete of scripted scenes require a separate reviewed plan. Apply each bundle and reopen the folder before the next change. Run `npm run build` to typecheck imported object factories.

The browser does not write into the project folder. The bundle is applied by the journaled Node project service; version 2 bundles include the index revision and the scene file's SHA-256 hash. A changed index or scene file rejects the operation. Projects scaffolded before version 2 bundle support need a current `tools/project.cjs` before applying these bundles; the old tool rejects them.

Script-only scenes have no visual placement data to edit. New starters contain both a scripted scene and an indexed JSON scene. New generated projects host the editor at `/tools/editor/` while `npm run dev` is running; open the same project folder there, then **Play Scene** runs the saved scene through its real `MyGame`, scene classes, and object factories. Apply and reopen any unsaved bundle first. The standalone `tools/editor/` and tutorial copy use generic inspection actors in Play mode. Stop/Play cleans up the mounted game between runs.

## Sprite Studio

The **Slice uniform grid** control appends complete row-ordered frame crops with stable `prefix-row-column` IDs. It leaves existing frames and regions alone; set pivots and per-frame regions after slicing.

Open `sprite-studio.html` from the same editor folder. Open a managed schema v2 project folder, or import a PNG and enter a new lowercase sheet ID. Add frames with stable IDs; set each crop rectangle and pivot in image pixels. Select a frame to add named `body`, `hurt`, `hit`, `trigger`, or `interaction` rectangles in crop-local pixels. Drag an existing rectangle to move it, or enter exact coordinates. Add a clip and enter its frame IDs in playback order, FPS, and loop flag. **Step Frame** and **Play clip** preview the authored frames and overlays; saved game playback uses generated project registration and `FrameAnimationController` in object code.

Choose **Export Save Bundle**, run `npm run apply:project -- path/to/fighter.sprite-bundle.json` from the game folder, then reopen the project. One bundle carries PNG bytes, frame JSON, clip JSON, index changes, and SHA-256 file preconditions. The Node project service rejects stale or invalid bundles without partial writes. Legacy unversioned sheet resources are not converted automatically. PNG import, axis-aligned rectangles, and unrotated frame regions are the supported first slice. Use `getManagedSheet(id)` and `getManagedClip(id)` from `src/generated/registerProject.ts` with `FrameAnimationController` in a game object; see the [sprite tutorial](../../docs/tutorial/02-elements-and-sprites.html).

## Map Studio

Open `map-studio.html` with a schema v3 project. Make an orthogonal or 2:1 isometric map, set its world origin, and add managed sprite frames whose top-left pivot and rendered size match the map tile. Paint/erase/fill on ordered ground layers, choose visible and collision-enabled layers, and mark solid palette tiles. Export the map bundle, apply it with `npm run apply:project -- path/to/bundle.json`, and reopen the folder. Attach the saved map to a scene from Map Studio or Scene Editor using another bundle. Scene Editor then shows the layers as colored placeholders and can snap objects to map cells; the built game's Play mode draws registered sprites. `Scene.Map.isWalkable(col, row)` is an explicit query on collision-enabled layers, not automatic collision resolution. The standalone and tutorial editors show inspection actors in Play mode; use the generated project's hosted editor for its real game classes.

## Audio Studio

Open `audio-studio.html` with a schema v3 project. Import mono/stereo 8/16-bit PCM WAV, set a lowercase cue ID, choose sound effect or music, volume and loop defaults, then click Play Preview. Export the cue bundle, apply it with `npm run apply:project -- path/to/bundle.json`, and reopen. The Node service checks the binary and cue before writing, and generated registration imports its URL into `SoundMixer`. Existing code-owned sound entries remain untouched. Browser playback requires a player gesture. Waveform editing, compressed formats and audio timelines are later work.

## Font Studio

Open `font-studio.html` with a schema v3 project. Import a TrueType `.ttf`, choose a stable lowercase ID other than `default`, set size, color, weight and style, and inspect the canvas preview. The studio reports a browser font-load failure before exporting. Apply the downloaded bundle with `npm run apply:project -- path/to/bundle.json`, then reopen. Generated registration adds the named style to `game.Fonts`; game startup can await `preloadManagedFonts()` before mounting to avoid a fallback first frame. Existing code-owned font entries remain untouched. WOFF2, variable fonts and license metadata are later work.
