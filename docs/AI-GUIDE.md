# AI guide for projects that use Maverick

For imported Avatarium packages, read their generated README first and consume the matching manifest/sidecars through published APIs. Distinguish actual per-tier capabilities, baked versus live motion and unsupported runtime features. Never infer simulation from bone names; use one writer per channel and route generic runtime gaps to Maverick. Legacy packages without the guide require manifest inspection. See [producer contract](https://github.com/adonisv79/avatarium/blob/main/docs/CHARACTER_PROJECT.md#exported-asset-quick-start-required-next-delivery) (next-delivery requirement).

Use one engine-owned GPU rendering path for 2D, isometric, 3D, HUD and effects. Do not introduce a live Canvas 2D renderer, custom external presenter, cross-context frame copy or compatibility shim; use bounded cached artwork generation only where justified. Keep the exact installed engine pin until an explicitly approved upgrade; report real missing GPU capabilities to Maverick and migrate to the new documented APIs rather than maintaining a legacy rendering fork.

## Morville consumer capability brief

**Read before design or implementation.** These tools exist to eliminate repeated engineering, not merely provide examples. Choose the owner and existing public operation first. Capabilities below are discoverability pointers, not a promise that every version, asset or device qualifies. Check the actual installed package declarations, current producer documentation, delivered manifest/sidecars and supported configuration. Record a brief reuse decision (requirement, owner, concrete API/asset/clip/metadata used, version/hash, validation and only the game-specific work left). Missing evidence means unknown; inspect it before creating a fallback. Never promote a gray-box approximation over a delivered reusable capability.

| Need | Owner and what to reuse |
| --- | --- |
| Human identities, geometry, rig, skin, clothing/hair, character poses | **Avatarium.** Use approved editable character recipes and exported rigged GLBs, exact identity/wardrobe/rig revisions, stable bones/sockets, material roles, skin weights and facial/secondary morphs. Request new outfits/rig repairs from Avatarium; do not re-model a face or rebuild a rig in a game. |
| Character animation and LOD | **Avatarium** authors and retargets reusable clips and exports named channels/markers (stance, walk/stride, run/jog, jump, combat attacks/reactions, expressions/speech where supplied). Resolve actual clip names and masks; use the same actor's cinematic, gameplay, crowd, RTS or compatible tactical variants from the manifest. Respect rest axes, root policy, live/baked ownership and constraints. Character-specific corrections belong upstream. Joint limits and portable mixed locomotion must be verified on the specific version, not assumed from a roadmap. |
| Character collision / hit detection | **Avatarium supplies body geometry; Maverick queries it.** Native body export supplies fitted bone-bound shapes (typically 18) and binding. Read skin extras.bodyCollision or entry.collision and its per-tier physics JSON sidecar; verify digest and matching skeleton. Use installed /physics openPhysics and /runtime-physics CharacterPhysics3D, with current posed bone transforms and actor root applied once. Reuse canonical physical/hurt shapes and appropriate hand/foot contact; game owns damage rules, hit windows, eligibility, push/spacing and reactions. Physical role is not an active damage role. Never hand-build spheres or approximate stick joints over a supplied validated collider set; only use explicitly labelled disposable test proxies when asset data is genuinely unavailable.  |
| Game loop, rendering, scene, 2D/3D gameplay, physics, animation sampling/blending, contacts, cameras | **Maverick.** Use root and documented public subpaths /render3d, /physics, /runtime-physics, /pose, /production, /cast or /cinematic as applicable. Read installed types and feature guide. Reuse the generic clock, world/queries, rig playback, masks/IK where supported, asset loading, lighting/preferences and diagnostics instead of a second renderer, physics system or sampler. Games define their own mechanics, content, timing, UI intent and rules. |
| Controls, menu, audio, graphics, persistence and packaging | **Maverick** provides reusable input/actions, gamepads, scene/UI, game shell, audio, display/graphics settings, save/delivery and public gameplay helpers. Check installed GameShellOptions first. In 1.3.0 candidates use shell.navigation for controller and keyboard navigation and inputMenu for approved profile edits. Keep one owner of the dialog. Retain the existing host fallback on 1.2.1. Use optional **Maverick IDE** for human editing, inspection, debugger and export; keep games independently buildable and runnable without the IDE. |
| Cinematics, scripted performances, storyboards and manga | **Cinemo** directs approved actors from Avatarium through Maverick, manages casting, script, timing, motion layers, voice/audio, shots/cameras, review, editable boards and rendered film delivery. Consume approved rendered media or supported saved formats; do not reimplement lip-sync direction, scene production, book layout or video encoding for every game. Current Book Studio and illustration work have partial/pending gates; professional ink rendering is a separate Maverick capability milestone. Only use verified export formats. |

**Producer documentation:** [Avatarium physics/export and hitboxes](https://github.com/adonisv79/avatarium/blob/main/docs/SPEC-PHYSICS-LAYERS.md), [batch export](https://github.com/adonisv79/avatarium/blob/main/docs/BATCH_EXPORT.md), [LOD](https://github.com/adonisv79/avatarium/blob/main/docs/LOD.md), [motion exchange](https://github.com/adonisv79/avatarium/blob/main/docs/MOTION-EXCHANGE.md), [facial animation](https://github.com/adonisv79/avatarium/blob/main/docs/FACIAL_ANIMATION.md); [Maverick public features](https://github.com/Morville-Studios/maverick/blob/master/docs/FEATURES.md), [usage](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md), [display](https://github.com/Morville-Studios/maverick/blob/master/docs/GAME-DISPLAY.md), [local input](https://github.com/Morville-Studios/maverick/blob/master/docs/LOCAL-INPUT.md); [Cinemo production workflow](https://github.com/Morville-Studios/cinemo/blob/main/PRODUCTION-WORKFLOW.md), [motion reuse](https://github.com/Morville-Studios/cinemo/blob/main/PERFORMANCE-REUSE.md), [delivery](https://github.com/Morville-Studios/cinemo/blob/main/DELIVERY.md), [storyboard](https://github.com/Morville-Studios/cinemo/blob/main/STORYBOARD-040.md). Read accessible local producer checkouts for uncommitted work and current handoffs; do not import their source or hardcode a sibling path into a delivered game. Recheck published versus development versions.

**Handoff rule:** Before any new feature, inspect the actual producer capabilities/asset data and choose the existing supported implementation; if genuinely missing or incompatible, record a reproducible gap (expected/actual, exact inputs, versions, owner and acceptance) in the existing request/issue tracker. Do not silently add a duplicate production implementation. Continue independent work; temporary fixtures cannot satisfy asset/consumer acceptance. At release, producers update this concise packaged guide and their own authoritative linked docs, verify the contract with installed consumer versions, and remove stale guidance rather than copy full manuals. Downstream project AGENTS.md must point here and require this capability preflight. Local deterministic execution; AI directs and validates, not a hidden runtime dependency.


For WebGL2 character scenes with refractive eyes, animated shadows and camera look changes, measure `prepareCharacterPasses: true` on the viewport and supply `upcomingLooks` to the first camera bank preparation when the next looks are known. Leave both omitted for the ordinary path. Compare first interaction, full capture time, frame times, memory and images on the target device. See the [preparation example](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-120.md#preparing-character-scenes).

For the 2.0.0 release, follow the [GPU migration guide](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-200.md). Mount one Game and load models through game.Viewport.Three. Queue the world with draw3D before screen commands on game.Viewport.Draw. Game submits once. Never request another drawing context or copy a live canvas. Keep model creation and motion authoring with Avatarium, shot direction with Cinemo and editor tools with Maverick IDE.

For the earlier 1.3.0 release, see the [developer handoff](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-130.md) for local atmosphere, camera feeds, material controls, animation constraints and contact diagnostics. Check the installed version before selecting an API.

From 1.3.1, when a pose solver samples intermediate states, call `view.render(frame, { evaluateOnly: true })` and check for ready status before `view.readPose(id)`. This replaces the current scene without drawing it. Render the final result normally. See [sampling poses between visible frames](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-130.md#sampling-poses-between-visible-frames).

For one-level reverse-seek differences at blended edges, test camera panel `settings.float32Blend` on the target GPU. Leave it off for ordinary gameplay. Check [memory costs, device requirements and fallback](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-130.md#precision-for-transparent-layers) before adoption.

When upgrading from 1.2.1, use the [migration checks](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-130.md#migrating-from-121) before retiring an adapter. Read each loaded clip's `morphBindings` to reserve exactly the baked weight vector. Keep ambiguous clips protected. Use the Room simulation's snapshot and restore methods for painted terrain and traffic. Use `createSessionSaveMenu` with `openSaveSession` for concurrent saves. Keep existing slots until the player accepts migration. For repeated camera changes, inspect `FrameProfiler3D.characterPasses()` before and after disposal and retain ordinary preparation unless matched measurements justify opting in.

For “can this device run my game?”, use [Device Score](DEVICE-SCORE.md) in Graphics. Measure each game preset before tagging it. Never infer a VR score from desktop results or guess a grade from a device name.

### M14 migration for a 2.0 package

Read the installed [game and UI migration](HANDOFF-200.md), [GPU examples](HANDOFF-gpu.md) and [audio and loading contracts](HANDOFF-audio-life.md). For 1.x installs use the guide shipped with that version. Never switch pins merely to make an example compile.

- A world and HUD share one mounted view. Submit the world first, then draw the interface. Keep dynamic layers on the GPU. Use an ellipse mask or the native circular clip for round art. Reuse authored images and dispose retained GPU layers.
- Prefer a managed selection for a fixed set of choices, a virtual grid for long lists and bindComposedText for IME. Keep item ordering, drop legality, prompts and input policy in the game. Supply appropriate local fonts.
- For a strict no-raster game, use the [strict build and prepared glyphs](HANDOFF-gpu.md#strict-gpu-games) together. Count both HTML and offscreen context requests from startup.
- Use SoundMixer with a versioned region for music, AudioTransport for seeking and renderAudioMix for a common offline clock and stems. Keep theme choice and editorial timing outside the engine.
- For editable ink or synchronized stereo output, use the [camera bank workflows](HANDOFF-200.md#camera-output-and-illustration). For signed constraints and contact use the [motion diagnostics](HANDOFF-200.md#motion-and-support). Keep these optional imports out of games that do not use them.
- Use the foreground loader. Store sample markers with the track. Use FrameProfiler3D on the mounted view and RuntimeDiagnostics for owned resources. Record missing timer samples as unknown.

## First step for every task

Maverick uses ordinary TypeScript or JavaScript. No new language, editor project or code generator is required.

**Start here when the user says “make a game.”**

1. In an existing app, inspect its package version, entry file and controls. Keep its build system. In an empty folder, start from [Hit the Zone](https://github.com/Morville-Studios/maverick#start-a-new-game). The installed package also includes this two-file starter in `README.md`. Copy only the example markup and game logic. Keep imports pointed at the npm package.
2. Express the first playable objective in one sentence. For example, “Jump between platforms, take a coin and restart after falling.” Put game facts such as score and checkpoint in your game object. Choose the [engine feature](#choose-a-feature-for-your-game) that supplies each mechanic.
3. Use one `Game` instance. Initialize in `onReady`, update rules in `onUpdate(seconds)`, draw in `onDraw` and release listeners and resources in `onDisengaged`. Keep movement and scoring out of drawing. Use the existing loop, input actions, collision queries and viewport. Embedded previews can use a standalone view instead.
4. Run the smallest playable scene. Show one success, one failure and a clean restart. Run type checking and the production build. Confirm the browser displays the game and responds to input. Report untested devices separately.

**Prompt to reuse**

> Build a small browser game with the installed @morvillestudios/maverick package. First read its docs/AI-GUIDE.md and find the relevant exported types. Start with a working game loop, one controllable character, one objective and restart. Reuse the engine's drawing, input, physics and asset loading. Keep the rules in TypeScript. Test the game in a browser and tell me what to press and what I should see.

**Find a working pattern** in the [playable gallery](https://maverick.morvillestudios.com/examples.html). Open “How Maverick powers this game” below a demo to match the visible effect to its implementation. Try Sky Runner for jumping, Maverick Market for tile movement and saves, Lantern Isles for hex maps, Office for conversations, Dawn Relay for a 3D quest and Beacon Reach for switching graphics devices. Use these examples as references. The installed package is the runtime dependency.

Start with [the game decision guide](#choose-a-feature-for-your-game) and [the ownership table](#where-to-look-first).

Use TileMap.fromTiled and setAnimationTime for inline animations and projected grids, ScreenItem.masks for nested HUD clipping, and the /production exports GameVideo, VisibilityCells3D, OcclusionQueries3D and StaticLightmap3D before adding game-specific implementations. See the [1.0 usage examples](https://github.com/Morville-Studios/maverick/blob/master/docs/COMPETITOR-REVIEW-019.md).

For [1.0.0](https://github.com/Morville-Studios/maverick/blob/master/docs/MAVERICK-019.md), declare required effects before backend selection. Keep XR and cinematic passes on WebGL2. Use the package's graphics, compute, streaming, pose, camera and audio APIs before adding equivalent host code. Keep model creation and baking in Avatarium and direction and production in Cinemo.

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

## Choose a feature for your game

Start with what a player should see or do. Choose the smallest engine feature that delivers it. Decide which rule belongs to the game, where to update it and what observation would prove the choice works. The [import table](https://github.com/Morville-Studios/maverick/blob/master/docs/USAGE.md#choose-an-import) gives exact package paths. In the tables below, a slash extends `@morvillestudios/maverick`.

### Choose the world and the view

| Player experience | What to use and where | How to tell it fits |
| --- | --- | --- |
| A side-scroller with platforms | Start with `Game` and sprites. Use `/screen` when an existing host only needs a drawing surface. Keep platforms in world coordinates and the score in screen coordinates. | Pan the camera. The platforms move across the screen while the score stays put. |
| A farm viewed from an angle | Use `worldToIso` to draw a grid as diamonds and `isoToWorld` for picking. Keep paths and occupancy in the original grid. | Select the same plot before and after panning. Use a 3D world if two floors share a footprint and the camera must move under a bridge. |
| A hex strategy map or animated water | Import the map with `TileMap.fromTiled`. Drive `setAnimationTime` from the game clock. Projected tile layouts need their own cell lookup. | Pick both sides of a sloping tile edge. Pause and rewind the animation without changing which cells block movement. |
| A 3D room with a flat inventory | Put models and screen items in one `/render3d` view. Declare `screenEffects` for WebGL2 and use `ScreenItem.masks` for content clipped inside a scrolling panel. | Orbit the room. The panel stays anchored and its contents stay inside the frame. Test input bounds separately. |
| A new scene on mixed hardware | Use `createGraphicsSession3D` from `/production` with Auto and declare required effects before creating the view. Choose WebGL2 for XR, camera banks and incompatible effects. | Inspect requested and actual backend and the reason. On a failed forced WebGPU choice, offer WebGL2. Recover the view, rebind canvas input and verify the score survives. |

### Decide who moves an object

| Situation | Choose this behavior | Test the boundary |
| --- | --- | --- |
| A platform runner needs a precise jump | Use `KinematicBody.step` for controlled movement and `CollisionSystem` for contacts. The game decides jump height, extra jumps and scoring. | Walk off a ledge, jump into a ceiling and land on a platform. A single pickup should award one coin. |
| A character walks while a ball bounces | Use a character controller for player intent and `PhysicsWorld3D` from `/runtime-physics` for bodies driven by forces and contacts. Use `castShape3D` to check the space a moving shape would sweep through. | Throw the ball against a wall. Check that the wall blocks its path and that releasing the controls stops intentional walking. |
| A guard must reach another floor | Use grid paths for contiguous tiles. For walkable 3D surfaces, use `NavigationMesh3D` and explicit links between levels. Let the controller follow the route. | Block the stairs. A route must use another connection or report no path. Two stacked positions alone do not create a connection. |
| Talk to the coworker in front of you | Use `headingTo3D` and `canSeeCharacter3D` in the interaction check. The game sets range, facing tolerance, target priority and the dialogue. | Try a nearby coworker behind the player, one behind a wall and one directly ahead. Only the visible intended target should respond. |
| An imported actor needs motion | Validate asset metadata through `/physics` before play. Load the model once, use independent actor state for each instance and play authored clips through `CharacterAnimator3D`. Use `/pose` when sampling or blending is necessary. | Play different clips on two instances. Seeking one must leave the other alone. A baked joint must have only one writer. |

### Choose where to spend frame time

First reproduce a slow spot with the same camera, models and resolution. Time loading, game updates and drawing separately. Change one setting, then compare both the frame and the time.

| Symptom | First choice | Tradeoff or failure to check |
| --- | --- | --- |
| Slow first entry | Use `LoadingSession` for progress and failures. Prepare shared GLB data once. Offer a compatible alternative when a compressed model cannot load. | More simultaneous work may exhaust memory. Test a cold start, a repeat visit and retry after a missing file. |
| Smooth simulation but slow drawing | Start with Balanced and High. Performance reduces optional effects and shadow cost. Quality favors detail. Low, Medium and High select 65%, 80% and 100% resolution independently. | Lowering resolution softens fine lines and text. Keep the profile fixed when comparing resolution. The loading limits of one (Performance), two (Balanced) or three (Quality) simultaneous tasks affect subsequent model loads. |
| Large areas are out of sight | Use `SceneStream3D` to load nearby detail, `VisibilityCells3D` for known room relationships and WebGL2 `OcclusionQueries3D` when geometry can hide costly objects. | Streaming controls residency. Visibility controls drawing. Keep a coarse fallback, cancel pending work on camera cuts and verify a newly opened doorway immediately reveals its contents. |
| Lighting is expensive | For fixed surfaces and fixed lights, bake illumination with `StaticLightmap3D`. Keep moving lights and actors dynamic. Choose realistic, cel or anime shading for the intended art. | Move the light to reveal stale baked shadows. Compare small props at near and far distances for lost outline detail. |
| Hundreds of repeated actors or effects | Reuse prepared assets. Use crowd support for groups and `ParticleEmitter3D` for decorative rain or sparks. Use a simulated object for a projectile that must hit something. | Track draw submissions and visible detail. A player's hit result should remain identical with decorative effects disabled. |
| Update work grows with entity count | Begin with serial updates. Measure before moving independent work to a worker. Use `createCompute3D` for data processed in parallel, with equivalent CPU callbacks for fallback. | Include data transfer time. Replay identical inputs through each path and compare state. Rendering can be fast while the game update is slow. |

### Connect controls, sound and playback

- Map keyboard, gamepad and touch to the same game action. Let menus consume input while open. Test a held stick when opening a dialog, then disconnect and reconnect the controller. See the [controller playground](https://maverick.morvillestudios.com/controller/).
- Route music, effects and dialogue through separate mixer channels when players need independent levels. Start audio after user interaction. Mute effects while speech plays, then leave the scene and check that looping sounds stop.
- Use a following camera when the player controls the view. Use `/cinematic` camera banks for several repeatable views of the same scene. For an already produced clip on a screen, use `GameVideo` instead. Replay a cut twice and compare the first frame after the cut. Cinemo owns timing, edits and film output.
- Use `/xr` for immersive headset entry and controller input. Keep a desktop exit and recover from lost frames. A stereo preview exercises the two eye views. Physical comfort and text clarity require a real headset.
- Save durable game facts such as unlocked rooms and inventory. Rebuild views and input bindings on restore. For shared play, let the authoritative simulation decide disputed actions. Test reconnecting after two players try to collect the same item. See [replication and recovery](https://github.com/Morville-Studios/maverick/blob/master/docs/REPLICATION-017.md).

### Example decision for an AI coding agent

> In Office, the player wants to speak to a coworker. Reuse the engine's heading and visibility queries. Keep the interaction distance and joke selection in the game. Run the check on the Talk action. Show the result for a visible coworker, a coworker behind the player and one behind a divider. Record the installed version, public imports and observed results.

Use this pattern for new work. When two options seem suitable, name the observation that would change the choice. For teaching examples, use the [lesson plans and demonstrations](https://github.com/Morville-Studios/maverick/blob/master/docs/TRAINING.md).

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


Owner browser delivery contract: [on-demand loading, versioned caches and safe game asset repair](https://github.com/Morville-Studios/maverick/blob/master/docs/BROWSER-ASSET-DELIVERY.md). Use this contract for every generated game; preserve saved progress and scope cache invalidation to the game.

For close-ups and crowds use the [character rendering guide](https://github.com/Morville-Studios/maverick/blob/master/docs/CHARACTER-RENDERING.md). Read the actor material names, validate the versioned portrait table, declare portrait in graphics requirements and use CharacterPreparation3D and CharacterQuality3D from /production. Keep original hair when flow or coverage maps are missing. Never invent these maps from a flat color.

For animated contact, shared hand and foot goals, moving grips, prop transforms, independently sampled video frames, cinematic recovery, shadow batching and indirect light see [the 1.1.0 migration guide](https://github.com/Morville-Studios/maverick/blob/master/docs/CINEMO-11.md). Supply real speed limits for sweepAnimatedSurfaces3D. A possible contact interval never proves penetration. Keep one writer per joint and keep shot selection and cuts in the host.

For 1.1.0 see the [developer handoff](https://github.com/Morville-Studios/maverick/blob/master/docs/HANDOFF-110.md). Use GameAssetDelivery for verified optional content, SaveSlots for policy and optional player controls for save/load. Keep simulation and collision active when sampling distant poses less often. For authored actors use deviceCharacter3D and chooseCharacter3D before requesting a GLB, one CastLibrary3D per view and one CharacterStream3D per actor. Reserve cinematic assets for explicit use. Never simplify an animated character in a game.
