# Build with Maverick

[Choose a feature by gameplay goal](AI-GUIDE.md#choose-a-feature-for-your-game) · [Practice with guided lessons](TRAINING.md)

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the [ownership decision and architecture review scale](adr/0043-product-ownership.md) for every task.

Start with the [first game](../README.md#first-game). It supplies a working HTML page, TypeScript file and development server. For a managed project use the [headless generator](../packages/create-maverick/README.md). For an existing app keep its own build tools. The [AI guide](AI-GUIDE.md) gives coding assistants a checklist for the same workflow.

See [1.1.0 animated contact and cinematic rendering](CINEMO-11.md), [1.1.0 adaptive characters, saves and delivery](HANDOFF-110.md), [1.0.0 graphics and runtime](MAVERICK-019.md), [0.18.0 browser APIs](MAVERICK-018.md), [0.17.0 runtime additions](MAVERICK-017.md), [0.16.0 project migration](MAVERICK-016.md) and [0.15.0 runtime changes](MAVERICK-015.md). For 0.13.0, see [character playback](../packages/render3d/INTERCHANGE.md), [physics](MAV-145-PHYSICS.md), [shots](CAMERA-PLAYBACK.md) and [smaller imports](LEAN-IMPORTS.md). See [Using Maverick 0.12.0](MAVERICK-012.md) for the room, character, profiling, debugging and recording examples.

For a complete 3D game with movement, object interaction, NPC replanning, streaming, save recovery and replay, run [Dawn Relay](../examples/mission/README.md).

## Start with Maverick's built-in features

Before choosing a library or writing your own calculations, follow the [capability checklist](AI-GUIDE.md#first-step-for-every-task). Use the same rule for human and AI-authored changes. For example, configure a Maverick character controller to walk or run and keep the game's stamina rules in the game.

## Install one version

The unified API begins at 0.11.0. This guide targets 1.3.0. From the app folder, check availability with `npm view @morvillestudios/maverick@1.3.0 version`. When it returns `1.3.0`, run `npm install --save-exact @morvillestudios/maverick@1.3.0`. For a later release use its verified version throughout. Commit the app manifest and updated lockfile together. Three.js is a dependency of Maverick.

### Before publication

1. In the engine checkout, follow [Prepare and inspect](engineering/npm-release.md#prepare-and-inspect). Use `npm run verify:npm -- --local-only` to skip the registry dry run. Installing dependencies may still require network access.
2. Find the exact filename and integrity in `.artifacts/npm/release.json`. Place the corresponding archive in a disposable app folder. For 1.3.0, run `npm install --no-save ./morvillestudios-maverick-1.3.0.tgz` there in place of the registry install. For a fresh generated game, use this as the first install. It also installs the declared build tools. A separate install can replace the temporary package.
3. Run the same browser and build checks as for a registry install. Keep local file paths out of the app's committed dependencies. Repeat with the published version before reporting registry success.

## Choose an import

Each path below belongs to the same npm package. Use the exact spelling in TypeScript and JavaScript.

| Task | Import from | Start with |
| --- | --- | --- |
| Run a game, draw sprites, map a tile or show loading progress | `@morvillestudios/maverick` | `Game`, [`TileMap.fromTiled`](engineering/TILES-019.md), `worldToIso`, `LoadingScreen`, [interactive lessons](https://maverick.morvillestudios.com/) |
| Draw 2D or isometric screens without model loading | `@morvillestudios/maverick/screen` | `createScreenViewport`, `worldToIso`, `isoToWorld` |
| Query 3D colliders, simulate bodies or connect joints | `@morvillestudios/maverick/runtime-physics` | `PhysicsWorld3D`, `castShape3D`, [gameplay](MAVERICK-017.md) |
| Play video, bake static lighting or query visibility | `@morvillestudios/maverick/production` | [GameVideo, VisibilityCells3D and OcclusionQueries3D](COMPETITOR-REVIEW-019.md#using-the-installed-package), [StaticLightmap3D](engineering/BAKE-019.md) |
| Clip a screen item | `@morvillestudios/maverick/render3d` | [ScreenItem.masks](engineering/MASKS-019.md) |
| Stream terrain and navigate | `@morvillestudios/maverick/production` | `WorldStream3D`, `NavigationMesh3D`, [navigation](NAVIGATION-017.md) |
| Simulate a character in a worker | `@morvillestudios/maverick/runtime-physics` | `CharacterPhysics3D`, `cameraSegment3D`, [runtime guide](MAVERICK-015.md) |
| Validate character or sprite data | `@morvillestudios/maverick/physics` | `validatePhysics` for edits, `openPhysics` for file bytes, [contract](../packages/physics-contract/README.md) |
| Display a model in an editor | `@morvillestudios/maverick/render3d` | `mountViewport`, `prepareGLB`, [viewport guide](../packages/render3d/README.md) |
| Simulate rooms, crowds or particles | `@morvillestudios/maverick/production` | `createRoomSimulation`, `ParticleEmitter3D`, [world effects](WORLD-EFFECTS.md) |
| Direct or capture a shot | `@morvillestudios/maverick/cinematic` | `createCameraBank`, `captureSequence`, [sequences](CINEMATIC-SEQUENCES.md) |
| Sample a fitted actor or record poses | `@morvillestudios/maverick/production` | [Poses and geometry](../packages/render3d/INTERCHANGE.md), [impacts and cloth](MAV-145-PHYSICS.md) |
| Use CPU utilities independently | `/tween`, `/color`, `/cast`, `/crowd`, `/pose` (0.14.0+) | [Imports and measured sizes](LEAN-IMPORTS.md) |
| Add headset support | `@morvillestudios/maverick/xr` | [Managed entry and recovery](XR-SESSION.md), `createHeadset`, `attachXRInput`, [Town](../examples/spatial/README.md) |

Use the root for new game imports. `@morvillestudios/maverick/dist` is a compatibility alias. Project files, scenes and models belong to the game. Install the optional IDE separately. The npm package supplies the runtime.

## Mixed scene

Replace the `onDraw` method in the first game with this method. Add `worldToIso` beside `Game` in its import. Keep the existing update and mount code.

```ts
onDraw() {
  const view = this.Viewport
  view.draw3D({
    camera: { kind: 'perspective', position: [0, 0, 4], target: [0, 0, 0], fov: 0.7 },
    nodes: [{ id: 'cube', shape: 'box', color: 0x4287ff }],
    background: 0x10182e,
    ambient: 3
  })
  const point = worldToIso(1, 0)
  view.drawRect(point.x, point.y, 12, 12, '#40ef93')
  view.drawRect(this.x, 176, 20, 8, '#ffffff')
}
```

Expect a blue cube, a green marker at logical position (32, 16) and a moving white bar. The camera angle is in radians. The default isometric tile spans 64 by 32 logical pixels. `worldToIso` projects grid positions onto the screen. Projected markers stay on the overlay and do not automatically follow the 3D camera.

Submit the world first. Draw overlays afterward. `Game` presents the frame once the draw hook returns. Leave the canvas and shared `game.Viewport.Three` under game ownership. Use the [display guide](GAME-DISPLAY.md) to connect graphics controls to realistic, cel or anime settings.

### See it in a game

Open [Lantern Lake](https://maverick.morvillestudios.com/examples/basic/index.html). Move **3D moonlight** to change the direction of light on the sphere. Click the sky or press Space to launch 2D particles and their reflections in front of it. [The demo source](../examples/basic/index.html) paints the shore once into a texture, submits the scene with `draw3D` and draws the particles through the same viewport.

Circus, Kung Fu and Maverick Market select the same Three.js viewport for their 2D scenes. They can add a 3D frame without replacing the canvas. Office uses world surfaces and interface layers together. Its [character interaction example](../packages/render3d/README.md#character-sight-and-facing) checks distance, facing and obstacles before enabling Talk. Town and After School use a host-controlled view for their own camera and timing needs.

## Editor or film preview

Use a standalone viewport when your application owns the clock. Replace the first game's entire `main.ts` with this static preview. It uses the same HTML container.

```ts
import { mountViewport } from '@morvillestudios/maverick/render3d'

const host = document.getElementById('game-root')
if (!host) throw new Error('Missing #game-root')
const view = mountViewport(host)
function paint() {
  view.resize(host!.clientWidth, host!.clientHeight, window.devicePixelRatio)
  view.render({
    camera: { kind: 'perspective', position: [0, 0, 4], target: [0, 0, 0], fov: 0.7 },
    nodes: [{ id: 'preview', shape: 'box', color: 0xff963c }],
    background: 0x10182e, ambient: 3
  })
}
paint()
const observer = new ResizeObserver(paint)
observer.observe(host)
window.addEventListener('pagehide', () => {
  observer.disconnect()
  view.dispose()
}, { once: true })
```

Resize the window. The orange box should stay centered. In a routed editor, disconnect the observer and dispose the view when the panel closes. For animation, let the host render at its selected time. Load each GLB model outside the draw loop, handle failed loads and release its lease when unused. Dispose camera banks and effects before the standalone view. See [asset preparation](../packages/render3d/README.md), [character effects](CHARACTER-EFFECTS.md) and [shot controls](CINEMATIC-SEQUENCES.md).

Avatarium owns model creation, fitting, cloth behavior, garment collision correction and animation baking. Cinemo owns movie editing and shot timing. Both can call Maverick for rendering, animation playback and validation. Neither application needs to be present to run these examples.

## Migration

1. Find imports and dynamic loaders in app code, tests, editor helpers and generated templates. Change `@morvillestudios/maverick-render3d` to `@morvillestudios/maverick/render3d`. Move the old package's `/production`, `/cinematic` and `/xr` suffixes directly under `@morvillestudios/maverick`.
2. Install the unified engine and run `npm uninstall @morvillestudios/maverick-render3d`. Remove source aliases, links to sibling checkouts and copied runtime files after replacing their uses. Preserve game assets and saves.
3. Remove custom renderer wiring for normal games. Use `Viewport` methods or `game.Viewport.Canvas2DContext` for 2D drawing. A legacy `renderer: 'canvas2d'` setting draws to a texture for older paths and filters. Both legacy settings still require WebGL2. Give Maverick an unused canvas or a container.
4. From the migrated project run `npm ci` and `npm ls @morvillestudios/maverick three --all`. Check the lock for the removed package and run your application's build. Open a real scene, resize, unmount and reopen. Confirm one visible game canvas, correct input and no console errors.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Missing package subpath | Inspect the installed version and the import table. A 0.10.0 install predates the unified entries. |
| Blank game | Check that the container has height, the browser supports WebGL2 and another library has not claimed the canvas. Use a local server for module imports. |
| Invisible overlays | Submit `draw3D` before drawing the overlay. Avoid clearing the frame afterward. |
| Duplicate or fast updates | Use one clock. For manual stepping mount with `deferStart: true` and supply seconds to `game.step`. |
| Model fails to load | Inspect the asset URL, browser response and `AssetError.assetId`. Check the model is included in the exported app. |

[Feature inventory](FEATURES.md) · [Release checks](engineering/npm-release.md) · [Back to README](../README.md)
