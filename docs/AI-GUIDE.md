# AI guide for projects that use Maverick

## First step for every task

For [0.18.0](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-018.md), check the [physics and content APIs](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/PHYSICS-018.md), [world, UI and gameplay examples](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/WORLD-018.md) and [rendering examples](https://github.com/Morville-Studios/maverick/blob/master/docs/benchmarks/renderer-018.md) before adding game code. Preserve user volume, server authority and existing camera ownership. Keep performance assumptions tied to the tested scene and hardware.

For [0.17.0](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-017.md), use PhysicsWorld3D and castShape3D from /runtime-physics, GameCamera3D, GroundController3D, NavigationMesh3D, BehaviorTree3D, WorldStream3D and SurfaceMarks3D from /production. Check the root ControlProfile types, FixedReplay, ComponentRegistry and RuntimeDiagnostics before implementing game-side systems.

Use [ReplicationServer and ReplicationClient](https://github.com/Morville-Studios/maverick/blob/master/docs/REPLICATION-017.md) with authenticated peer IDs for authoritative play. Use RuntimeTrace for [frame budgets](https://github.com/Morville-Studios/maverick/blob/master/docs/GPU-017.md) and /production for MeshClusters3D, WorldCells3D and diagnoseShader3D. Start with the existing shader graph, animated pose rows and ParticleEmitter3D kernels. Keep CPU gameplay and exported assets authoritative. Package a self-contained web build for Windows, Linux or mobile with the installed maverick-deliver command. Steam is optional. Keep authored clips, terrain data, objectives, NPC choices and sound files with the game. Verify actual installed declarations before relying on new interfaces.

For [0.16.0](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-016.md), start with public APIs and structured game files. Choose the smallest relevant runtime imports. Game development and builds require no IDE. The independent [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) owns the Studios and visual debugging. Keep IDE code and dependencies out of game projects, Avatarium and Cinemo.

For 0.15.0 see the [runtime and migration guide](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-015.md). Use /screen for screen-only draws, /render3d for mixed worlds, /physics to validate assets, /runtime-physics to simulate them and /pose to sample or blend. Preview budgets stay out of final capture. Avatarium owns asset construction, fitting and baking. Cinemo owns direction and film production.

Check what Maverick already provides **before proposing a design, writing code or adding dependencies**. This applies to new projects, changes, fixes and reviews, even if the user only describes the desired result. No prompt reminder is required.

1. Identify the installed version, public exports and types. Look for the existing integration in the host. When developing Maverick itself, inspect the source, tests and package exports for the target version.
2. Map each required behavior to an existing API, a game-specific decision or a verified gap. For example, “jump twice” needs Maverick gravity and contacts. The game sets jump speed and limits the number of jumps. Keep this check brief and do it without asking the user to inventory the engine.
3. Reuse and configure the existing API. Do not add parallel renderers, model loaders, animation clocks, physics calculations, input polling loops, caches or equivalent libraries for capabilities Maverick provides. Import from `@morvillestudios/maverick` and its documented subpaths. A copied demo or engine file is never a runtime dependency.
4. If the API seems insufficient, check configuration, version and supported extensions. Reproduce the missing behavior with the public API. When authorized, implement reusable support in Maverick, export it, test the packed package and use it in the host. Otherwise record the gap and continue independent work. Do not hide it behind a second implementation.
5. Review the diff for duplicated behavior. Exercise the actual engine path in a test. Check that the result still works using the installed package alone.

## Runtime choices from 0.14.0

For actors sharing a GLB, profile `createViewport(canvas, { shareActorMaterials: true })` from `/render3d` against the default. Keep it off when equal-depth surface order matters. Compare identical frames and independent tints.

Use `/pose` for immutable `bindPose3D` sampling with reusable typed arrays. The same binding remains available from `/production`.

Use /production for ThrowableSphere3D (metres and seconds) and createRoomSimulation(room, undefined, {actorCollisions:true}) for stacked terrain with independent spawns. Keep scoring in the game. Avatarium supplies fitted assets.

Use /xr for createHeadset, attachXRInput and pickScene3D. Use the same visible surface for hover and activation. Bind grip to grab and release, select to activation and cancel to interrupted tracking. A simulator cannot confirm device support.

## Runtime choices from 0.13.0

- Read the installed declarations before choosing a path. Use `/tween`, `/color`, `/cast` and `/crowd` for independent tasks. Load the renderer only when needed.
- Use `/production` for shared casts, poses, particles, playback of exported wardrobe assets and impacts. Bind the actual asset first. Choose one writer per motion channel. Use `impact` for a selected hit and keep legacy launches on `fall`. Check profile availability through `/physics`. Drive contacts at fixed ticks and keep preview seeks free of game effects.
- Use `cameraTrack3D`, `timedTravel3D` and `mediaClock` from `/cinematic` for shot motion and playback timing. Preserve existing grades. Convert a normalized warmth control with `temperatureFromWarmth`. Pass sharp overlays to `bank.expose` as `finalScreen`. Keep creative direction, the edit and final encoding in Cinemo.
- [Character examples](https://github.com/Morville-Studios/maverick/blob/master/packages/render3d/INTERCHANGE.md) · [Physics examples](https://github.com/Morville-Studios/maverick/blob/master/docs/MAV-145-PHYSICS.md) · [Camera examples](https://github.com/Morville-Studios/maverick/blob/master/docs/CAMERA-PLAYBACK.md) · [Import costs](https://github.com/Morville-Studios/maverick/blob/master/docs/LEAN-IMPORTS.md)

## Product ownership

Always use the exact product name **Cinemo** for the filmmaking application. The After School demo demonstrates Maverick camera playback and is independent of Cinemo.

| Owner | Responsibilities |
| --- | --- |
| Maverick | Generic runtime physics and collision queries, rig and animation playback, material rendering, scene performance, cameras, input and audio. Loads and validates exported assets. |
| Avatarium | Model, rig and animation creation, testing, baking and export. Owns finger poses, expressions, skinning weights, garment construction, fitting, garment-specific collision correction and cloth behavior. |
| Cinemo | Directs cutscenes and films. Chooses assets, cues, shots, edits, sound and timing. Produces sample videos and final media including AVI and MP4. |

Before adding physics for a clothing request, show a use outside clothing using ordinary bodies, meshes or constraints. Bring a failing surface query or clip playback case to Maverick. Route wrong drape, seams, garment layering, fit or baked motion to Avatarium. Preserve existing GarmentLayer3D and GarmentCage3D calls for compatibility. Pause specialized solver development in Maverick. Keep wardrobe editors in Avatarium and film production tools in Cinemo.

Avatarium defines the garment outline, fit, skin weights, material roles and motion. It tests the garment on its model, corrects clipping and bakes animation where needed. Export versioned assets with stable rig, clip and material identifiers. Use the published @morvillestudios/maverick package for preview and playback in both Avatarium and Cinemo. Maverick renders the supplied geometry, materials and animation and owns generic physics and scene performance. Cinemo chooses shots, timing and edits and produces the film.

Check the installed API and existing integrations before implementing anything. Keep one writer per motion channel. Disable live updates on a baked channel. Preserve working imports and assets. Never copy engine source, add a parallel renderer or require a sibling checkout.

If the sleeve clips in the source motion, Avatarium fixes the fit or bake. If a validated export plays differently or renders slowly, send Maverick the smallest authorized fixture, asset and package versions, clip time, expected and actual frames, camera, resolution and device timings. If the cue is late in a shot, Cinemo checks the timeline. Compare the same asset and settings before retiring a workaround. Record the owning project, public API, evidence and rollback path in the handoff.

If a hand pose is wrong in a source clip, fix and test it in Avatarium. If the exported clip plays incorrectly across consumers, fix playback in Maverick. If the right gesture happens in the wrong shot, change the cue in Cinemo. Games choose when actions occur. Maverick can test playback against fixtures and capture frames without becoming a character editor or movie production tool.

Use versioned asset files and the public `@morvillestudios/maverick` package. Check the installed API before coding. Keep reusable engine behavior in Maverick. Record missing support with a small reproduction for its owner. Never copy source, depend on a sibling checkout or add a second implementation.

## Architecture review for every change

Score each area 0 (clear), 1 (needs attention) or 2 (blocking). Mark unverified areas unknown. Record a file or symbol and a check for each concern. Resolve blocking issues before recommending integration.

- Ownership and reuse. Who owns this behavior? Check existing APIs and implementations before adding code. A duplicate engine or a feature in the wrong product scores 2.
- Maintenance cost. Trace callers, public exports, dynamic loading, tooling and compatibility paths. Remove confirmed dead code. Give shared logic a single tested owner. A repeated rule with conflicting behavior scores 2.
- Reading cost. Can someone find and change one behavior without reading unrelated systems? Measure authored file and function sizes and the files needed for a typical edit. Flag files above 500 lines or functions above 100 for review. Split independent responsibilities at stable boundaries, preserve public imports and document where to look. Size alone never requires a split. Report generated, vendor and data files separately.
- Verification. Exercise the affected path and failure cases. Record checks and gaps. A known regression scores 2.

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

- Use the app's own test and build scripts. In a generated project, edit authored files and the index. Run `npm run generate:project` after indexed content changes, then `npm run check:project`, `npm test` and `npm run build`. Launch `npm run dev` and open the printed game URL. Add gameplay assertions for the feature under test. In a browser check the visible result, input mapping after resize, fullscreen return when enabled, and repeated open/close. Capture any browser errors.
- For package work follow [release verification](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/npm-release.md). Test in a clean consumer with only the archive. Verify an actual registry install after publication. Distinguish simulated host checks from a real Avatarium or Cinemo run.
- Report the version and installation source, what changed, checks actually run, observed output and outstanding work. Leave publishing, deprecation and Git operations to the owner unless explicitly authorized.

## Example request to an assistant

> Check the installed Maverick APIs first and reuse the shared rendering and input systems. Read the mixed scene guide. Add a 3D cube behind the existing score display. Preserve the game clock, input and save data. Verify that the score stays visible after resize, that the same canvas remains mounted and that leaving the screen releases it. Report what you tested.
