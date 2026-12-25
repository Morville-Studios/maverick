# Rival capabilities missing or limited in Maverick

[Additional browser requirements G112–G116 and reopened defects](COMPETITOR-REVIEW-018.md) extend the original 104 browser requirements to 109. The seven excluded platform items stay separate.

[Permanent register](ENGINE-PARITY.md) · [0.18 proposal](SPEC-018.md) · [Existing results](engineering/EXPANDED-017.md)

**Current scope.** [All G tests and exclusions](ENGINE-PARITY.md#browser-game-acceptance-checklist) · [Four approved decisions and five exclusions](SPEC-018.md#nine-owner-decisions). The owner assigned all browser-game findings to 0.18.0 and excluded section 12 (G097–G103). Tables below preserve the original assessment. Their coverage column describes the earlier draft.

**Audit finding.** The 37 planning IDs cover selected scenarios. They did not inventory whole feature families such as live 2D physics, vehicles, network transport, localization and audio mixing. The 102 cells count planned comparisons, not rival features or successful matches.

**111 findings** include 59 missing capabilities, 43 partial capabilities and 9 unproven outcomes. Of these, 77 are new relative to the draft targets, 25 overlap the draft at least in part and 9 require a product or architecture decision. These are grouped findings, not 111 independent promises. Entries labeled Local target have no verified competitor benchmark.

## Method and limits

Baseline is the local 0.17.0 working tree, including pending changes, [package exports](../package.json), [root entry](../src/index.ts), [renderer](../packages/render3d/src/index.ts), [production entry](../packages/render3d/src/production.ts), [consumer audit](../tools/qa/check-npm-consumer.mjs) and linked tests. Reference families are [Unity 6.0](https://docs.unity3d.com/6000.0/Documentation/Manual/UnityManual.html), [Unreal Engine 5.9](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation) and [Godot 4.5](https://docs.godotengine.org/en/4.5/about/list_of_features.html). Rows with rival examples link to the reference family or a specific feature. Local targets flag a Maverick limitation or evidence gap only. Other rivals may also have it. Some examples are official optional packages or platform-specific capabilities. This is a public API and documentation review. No competitor executable was benchmarked.

- **Missing** means no equivalent reusable feature was found in Maverick's public package. A host can sometimes build it with the browser or Three.js directly.
- **Partial** identifies an existing path and the specific behavior missing from it. **Unproven** separates scale or visual quality from functionality.
- **New** means absent from the original P targets. P numbers identify original overlaps. **Decision** marks the original nine questions. See the current scope above for their disposition.
- G identifiers are permanent findings for review. They do not change any P acceptance criteria. Do not close a G row based only on the related P row. Preserve the exact supported behavior when adding tests.
- Coverage is first-party engine capabilities and selected official packages relevant to making and running games. It excludes individual convenience methods, third-party marketplaces and private SDKs. A complete API-by-API inventory of three engines has not been verified.

## 2D, isometric and tile games

[Sprite contacts](../src/Physics2D.ts) explicitly reject live authority, constraints and rotation. [Movement](../src/KinematicBody.ts), [tile maps](../src/TileMap.ts), [lights](../src/Lighting2D.ts) and [frame animation](../src/SpriteAnimation.ts) already exist.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G001 | Missing | Live 2D rigid bodies with mass, torque, angular velocity, collisions that impart spin, sleep and wake. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#2d-physics) | New |
| G002 | Partial | Rotated sprite contacts and polygon, segment and concave collision shapes beyond the supported axis-aligned boxes and circles. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#2d-physics) | New |
| G003 | Missing | 2D pin, groove and damped spring constraints between moving bodies. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#2d-physics) | New |
| G004 | Missing | 2D skeletal playback with bone-weighted deformable sprite meshes. Avatarium would supply the assets. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_skeleton2d.html) | New |
| G005 | Partial | Shadow-casting 2D lights, occluder polygons and normal-mapped sprite lighting beyond ambient and radial glow. | [Godot](https://docs.godotengine.org/en/4.5/tutorials/2d/2d_lights_and_shadows.html) | New |
| G006 | Partial | Hexagonal, half-offset and staggered grids with cell conversion, neighbors and picking. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_tileset.html) | New |
| G007 | Missing | Terrain-aware automatic tile transitions, tile alternatives and per-tile navigation and light occlusion layers. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_tileset.html) | New |
| G008 | Missing | A 2D navigation mesh and avoidance service beyond grid search and 3D steering. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_navigationagent2d.html) | New |

## 3D physics and character movement

[World](../packages/render3d/src/physics-world.ts) · [Shapes](../packages/render3d/src/rig-runtime.ts) · [Queries](../packages/render3d/src/world-query.ts) · [Existing continuous collision results](benchmarks/continuous-017.md). Rotating body sweeps, hinges, springs, ropes and ragdoll behavior already have coverage.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G009 | Partial | Convex hull, concave triangle mesh and heightfield rigid-body colliders beyond boxes, capsules and spheres. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-physics) | New |
| G010 | Missing | Multiple local collision shapes with a single rigid mass and inertia, rather than separate linked bodies. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-physics) | New |
| G011 | Partial | Box casts in the standalone query API. PhysicsWorld3D already sweeps boxes. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_physicsdirectspacestate3d.html) | New |
| G012 | Partial | Slider and configurable six-axis joints with per-axis drives, motors, limits and break thresholds. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ConfigurableJoint.html) | New |
| G013 | Missing | Vehicle chassis and wheel solver with suspension, steering, brakes and tire slip. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/class-WheelCollider.html) | New |
| G014 | Missing | Overlapping physics volumes that change gravity and damping with explicit priorities. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_area3d.html) | New |
| G015 | Partial | General fracture collections, hierarchical destruction and secondary debris events beyond predefined Breakable3D pieces. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-in-unreal-engine) | New |
| G016 | Partial | Water-body buoyancy and wave-driven floating rigid bodies beyond surface rendering. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-system-in-unreal-engine) | New |
| G017 | Partial | Carry a standing character through combined platform rotation and translation with correct release velocity. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_characterbody3d.html) | P26 |
| G018 | Unproven | Long-running mixed body, constraint and moving-platform load. The existing numerical tests cover smaller cases. | Local target | P33 |

## Rendering, lighting and image reconstruction

[Camera settings](../packages/render3d/src/cinematic/views.d.ts) · [Lighting measurements](benchmarks/light-graph-017.md) · [Probes](RENDER-017.md) · [World effects](WORLD-017.md). Existing capabilities include lightmaps supplied by the host, cascaded shadows, HDR, depth of field, fog, bloom, color grading, stylized shading and FXAA.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G019 | Partial | Stable indirect lighting from hidden sources and offscreen geometry. The current bounce uses visible screen data. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine) | P18 |
| G020 | Missing | Volumetric irradiance grids and voxel or signed-distance-field light transport for moving receivers. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | New |
| G021 | Partial | Overlapping reflection probes, per-instance participation and local probe selection. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | P19 |
| G022 | Missing | Roughness-aware screen-space reflections mixed with probe fallback. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | New |
| G023 | Missing | A documented screen-space ambient occlusion pass with configurable sampling and radius. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | New |
| G024 | Missing | Clustered or tiled lighting for large counts of overlapping local lights. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | New |
| G025 | Missing | Volumetric cloud layers with participating light and cloud shadows. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-cloud-component-in-unreal-engine) | New |
| G026 | Missing | Temporal anti-aliasing, history rejection and motion-vector-based temporal upscaling. Resolution scaling alone does not reconstruct history. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/temporal-super-resolution-in-unreal-engine) | New |
| G027 | Missing | Variable-rate shading where supported by hardware. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | Decision |
| G028 | Missing | Hardware ray tracing and a progressive path-traced reference renderer. These require a rendering strategy decision. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/path-tracer-in-unreal-engine) | Decision |
| G029 | Missing | Sparse virtual texture pages and runtime virtual texture compositing. Mesh streaming does not provide texture paging. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/virtual-texturing-in-unreal-engine) | New |
| G030 | Missing | Explicit occluders and hidden-object culling behind walls beyond frustum and distance tests. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_occluderinstance3d.html) | New |
| G031 | Partial | Decals that wrap corners, clip to receiver geometry and respect exclusions. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_decal.html) | P22 |
| G032 | Missing | Projected material decals carrying normals, roughness, metallic, occlusion and emission channels. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_decal.html) | New |
| G033 | Partial | Normals, motion vectors and visual picking consistent with programmable vertex deformation. Preserve authored physics. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#shaders) | P21 |
| G034 | Missing | General compute kernels, storage buffers and GPU synchronization exposed to games. Specialized vertex shaders already run. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_renderingdevice.html) | Decision |
| G035 | Unproven | Photoreal, cel and anime image fidelity across skin, hair, transparency, distance and motion. These modes already exist. | Local target | P25 |
| G036 | Partial | In-place recovery after a native draw exception without asking the host to recreate its viewport. | Local target | P30 |

## Worlds, terrain and large scenes

[Streaming and cells](WORLD-017.md) · [Terrain](../packages/render3d/src/terrain-generation.ts) · [Performance](benchmarks/expanded-017.md). Maverick already streams clusters and rebases coordinates.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G037 | Unproven | Large mesh streaming with a bounded replacement peak, pixel error and continuity under missing detail. The earlier controlled mesh was 9,216 bytes. | Local target | P20 |
| G038 | Unproven | Sustained 4,096-cell traversal with 1,000 saved actors and interrupted travel. | Local target | P28 |
| G039 | Partial | Simultaneous streaming sources for separated players, independently active world layers and hierarchical proxies for unloaded settlements. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) | New |
| G040 | Partial | Reusable terrain material weight layers, tree and grass population with density, distance culling and wind response. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/terrain-UsingTerrains.html) | New |
| G041 | Missing | Procedural population of streamed regions with deterministic placement rules, exclusion volumes and regeneration around moving sources. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-pcg-generation-modes-in-unreal-engine) | New |
| G042 | Missing | Connected rivers, lakes and oceans with flow, shore transitions and underwater rendering. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/water-system-in-unreal-engine) | New |
| G043 | Missing | A shared runtime spline with distance-based traversal, orientation, tangent, nearest point and path following for roads, rails and actors. | [Unity package](https://docs.unity3d.com/Packages/com.unity.splines@2.6/manual/index.html) | New |
| G044 | Missing | A 3D tile grid that places reusable mesh, collision and navigation cells from a shared piece library. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-tools) | New |

## Animation, crowds and character playback

[Existing clip layers](MOTION-017.md) · [Pose solver](../packages/render3d/src/pose.ts) · [GPU playback](GPU-017.md) · [Skinned instances](REPEATED-ACTORS-017.md). Preserve joint masks, blend support, retarget mappings, root motion, foot placement and two-bone solves. These gaps concern playback of supplied assets.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G045 | Missing | Motion matching that searches supplied pose data using trajectory and pose features. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-matching-in-unreal-engine) | New |
| G046 | Missing | Motion warping that adjusts supplied root motion to reach a spatial target within a clip window. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine) | New |
| G047 | Partial | Arbitrary-length IK chains and coordinated full-body multi-effector constraints beyond individual limb solvers. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-ik-rig) | New |
| G048 | Partial | Playback of nested animation state machines with reusable transitions, blend spaces, masks and interruption rules as a single graph. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_animationtree.html) | New |
| G049 | Partial | Interpolated GPU crowd pose sampling and depth, normal, ID, shadow and motion capture for live groups. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#animation) | P23 |
| G050 | Partial | Batch repeated fully skinned actors while preserving independent tints, masks, draw order and transparent attachments. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#3d-graphics) | P17 |
| G051 | Unproven | 200 full-detail actors at 1080p within 16.67 ms p95. Best measured configuration was 76.70 ms. No rival result on this fixture is established. | Local target | P16 |

## Particles and effects

[Emitter](../packages/render3d/src/particles.ts) · [GPU kernel](../packages/render3d/src/particle-gpu.ts). Seeded effects, absolute-time seeking and multiple presets already work.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G052 | Partial | GPU execution for fountain, ripple, rain, wind, smoke, fire and petals. Five other presets have GPU preview. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_gpuparticles3d.html) | P24 |
| G053 | Missing | Collision-aware particles that bounce, die or generate events at scene surfaces. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_gpuparticlescollision3d.html) | New |
| G054 | Missing | Attractor volumes, force fields and vector-field-driven particle motion. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_gpuparticlesattractor3d.html) | New |
| G055 | Missing | Subemitters triggered by birth, collision or death with inherited velocity and color. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/class-ParticleSystem.html) | New |
| G056 | Missing | Persistent particle trails, ribbons and configurable mesh particle renderers. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-visual-effects-in-niagara-for-unreal-engine) | New |
| G057 | Missing | Reusable simulation modules and data exchange between emitters beyond selecting presets. Visual graph editing stays in the IDE. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-visual-effects-in-niagara-for-unreal-engine) | New |

## Navigation, AI and gameplay systems

[Navigation and steering](NAVIGATION-017.md) · [NPC behavior](../packages/render3d/src/npc-behavior.ts) · [Game primitives](../src/GameplayPrimitives.ts) · [Components](../src/ComponentRegistry.ts). Existing state machines, behavior trees, pools, blackboards and route planning are credited.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G058 | Partial | Automatic dead-end detection and route recovery integrated with local crowd avoidance. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_navigationagent3d.html) | P27 |
| G059 | Partial | Runtime generation and incremental rebuilding of navigation meshes from changed scene geometry. Existing paths use supplied walkable data. | [Unity package](https://docs.unity3d.com/Packages/com.unity.ai.navigation@2.0/manual/index.html) | New |
| G060 | Partial | Navigation links with cost, direction, reservation and explicit traversal states for jumps, ladders and doors. World cell connections cover only part of this. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_navigationlink3d.html) | New |
| G061 | Missing | An environment query system to generate, filter and score cover, attack and hiding positions. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/artificial-intelligence-in-unreal-engine) | New |
| G062 | Partial | General AI senses for sound, damage, stimulus memory and team filtering beyond visual pursuit. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/artificial-intelligence-in-unreal-engine) | New |
| G063 | Missing | Reusable smart-object discovery and reservable interaction slots shared by multiple AI agents. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/smart-objects-in-unreal-engine) | New |
| G064 | Missing | Hierarchical gameplay tags with reusable tag queries and conditions. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-tags-in-unreal-engine) | New |
| G065 | Missing | An ability runtime for attributes, costs, cooldowns, stacking effects, cancellation and predicted activation. Games own content and balance. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-ability-system-for-unreal-engine) | New |
| G066 | Partial | Data-oriented entity queries, chunked component storage and scheduled systems beyond the component registry. | [Unity package](https://docs.unity3d.com/Packages/com.unity.entities@1.3/manual/index.html) | New |
| G067 | Missing | A dependency-aware job scheduler with worker pools, parallel data iteration and completion fences. Worker tests alone do not supply one. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/JobSystemOverview.html) | New |

## Networking

[Replication](REPLICATION-017.md) already covers authoritative ticks, prediction, interpolation, reconciliation, state deltas and reliable event cursors. The host supplies a connection.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G068 | Missing | Built-in client and server transport adapters with connection lifecycle, channel selection and delivery policy, including WebSocket or WebRTC. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#networking) | New |
| G069 | Missing | Registered remote procedure calls with sender permissions and targeted recipients. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#networking) | New |
| G070 | Missing | Per-client relevance, visibility filters and update priorities to avoid sending the entire world to every peer. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_multiplayersynchronizer.html) | New |
| G071 | Partial | Fresh-process reconnect from a checkpoint, bounded recovery beyond the replay window and isolation of a peer that stops acknowledging. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine) | P31 |
| G072 | Unproven | Thirty-minute, 32-client network stress with constrained delivery and repeated disconnects. The existing check uses two clients. | Local target | P32 |
| G073 | Missing | A distributable dedicated server target with engine-managed connection startup, world lifecycle and graceful shutdown. Headless simulation is available. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/networking-and-multiplayer-in-unreal-engine) | New |

## Audio

[SoundMixer](../src/SoundMixer.ts) · [Spatial audio](../src/SpatialAudio.ts). Keep source pooling, buses, fades, timed playback, listener positioning, distance attenuation and environment filters.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G074 | Partial | Routable mixer groups and sends with ordered equalizer, compressor, limiter, delay and reverb effects. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#audio) | New |
| G075 | Missing | Mixer snapshots, timed transitions and automatic sidechain ducking. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/AudioMixer.html) | New |
| G076 | Partial | Geometry-driven sound obstruction, automatic occlusion and acoustic reverb zones beyond manual environment filtering. | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-in-unreal-engine) | New |
| G077 | Missing | Automatic listener and emitter velocity tracking for Doppler pitch shift. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_audiostreamplayer3d.html) | New |
| G078 | Missing | Explicit multichannel output routing and surround speaker layouts. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#audio) | New |
| G079 | Missing | Engine-level microphone recording, MIDI input and real-time audio stream generation interfaces. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#audio) | New |
| G080 | Missing | Reusable sound variation containers with random or sequential sample selection and pitch or gain ranges. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#audio) | New |

## Input, UI, accessibility and languages

[Input](../src/InputManager.ts) · [Controls](../src/UIControls.ts) · [Widgets](../src/UIWidgets.ts) · [Localization](../src/Localization.ts). Current gamepads, rebinding, touch sticks, subtitles, accessible overlays and translated strings are real capabilities.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G081 | Partial | Composite action bindings for modifier chords and multi-input axes with interaction rules. | [Unity package](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/ActionBindings.html) | New |
| G082 | Missing | Gamepad rumble and stop, pause and resume haptic control. | [Unity package](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/Gamepad.html) | New |
| G083 | Missing | Pointer lock for continuous relative first-person mouse aiming, including focus loss and reacquisition. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_input.html) | New |
| G084 | Missing | Bindings for accelerometer, gyroscope, stylus pressure and tilt. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_input.html) | New |
| G085 | Partial | Text composition via IME, candidate positioning, selection and multiline editing beyond simple keyboard entry. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_displayserver.html) | New |
| G086 | Missing | Rich text with inline formatting, hyperlinks and embedded images. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_richtextlabel.html) | New |
| G087 | Missing | Tree and multi-column controls, color pickers, dropdown controls and built-in virtualized lists. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#gui-system), [Unity](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/UIElements.ListView.html) | New |
| G088 | Missing | Cross-widget drag-and-drop payloads, validation, previews and cancellation. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_control.html) | New |
| G089 | Partial | Locale-aware plurals, contextual translations, gettext catalogs and pseudo-localization. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#internationalization) | New |
| G090 | Partial | Automatic right-to-left layout mirroring and explicit bidirectional text handling throughout managed UI. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#internationalization) | New |

## Asset loading and content distribution

[Preflight](../packages/render3d/src/preflight.ts) · [GPU textures](../packages/render3d/src/gpu-texture.ts) · [Loading](../src/Loading.ts) · [Assets](../src/PersistenceAndAssets.ts). GLB, Meshopt, supplied GPU texture variants, progress, cancellation and fallbacks already have supported paths.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G091 | Partial | Host-authorized external glTF buffers and images beyond the embedded GLB path. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#import) | P29 |
| G092 | Partial | Runtime Basis ETC1S and UASTC transcoding to device formats alongside the existing native KTX2 uploads. | [Unity package](https://docs.unity3d.com/Packages/com.unity.cloud.ktx@3.2/manual/index.html) | P29 |
| G093 | Partial | An extensible glTF runtime extension registry. The built-in preflight rejects required extensions. | [Godot](https://docs.godotengine.org/en/4.5/classes/class_gltfdocumentextension.html) | Decision |
| G094 | Partial | Addressable content catalogs with dependency bundles, labels, reference-counted release, remote catalog changes and differential content updates. | [Unity package](https://docs.unity3d.com/Packages/com.unity.addressables@2.2/manual/index.html) | New |
| G095 | Partial | Platform-specific asset cooking, dependency-aware incremental reimport and cached derived assets as a headless build pipeline. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/AssetDatabase.html) | P34 covers iteration only |
| G096 | Missing | Unloading and replacing optional game content packs independently of the base installation. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/AssetBundlesIntro.html) | New |

## Platform support and XR (section 12, excluded)

[PC and mobile delivery](GAME-DELIVERY-017.md) · [XR](../packages/render3d/src/xr/index.d.ts) · [Traces](../src/RuntimeTrace.ts). The PC launcher embeds a web game. The mobile path is web delivery. WebXR supports controllers, hand input, quality settings, headset rendering and picking.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G097 | Missing | Standalone native Windows and Linux player without a browser runtime. Current executables launch a browser. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#platforms) | Decision |
| G098 | Missing | Native Android and iOS game builds with native lifecycle and mobile platform plug-ins. Offline web builds are a different target. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#mobile) | Decision |
| G099 | Missing | Native desktop multi-window and monitor placement controls beyond a canvas shell, fullscreen or multiple camera panels. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#windowing-and-os-integration) | Decision |
| G100 | Missing | Native OpenXR runtime and standalone headset application packaging. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#xr-support-ar-and-vr) | Decision |
| G101 | Missing | AR session tracking, plane and image detection, hit tests, anchors and real-world depth occlusion. | [Unity package](https://docs.unity3d.com/Packages/com.unity.xr.arfoundation@6.0/manual/index.html) | Decision |
| G102 | Unproven | Native Linux window behavior, physical phones, headset behavior, audible output, controllers and assistive technology checks. | Local target | P37 |
| G103 | Unproven | Sustained update, cache replacement, suspend, resume and rollback across desktop and mobile targets. | Local target | P35 |

## Profiling and tooling (section 13, included)

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G104 | Partial | Allocation ownership beyond explicit leases, measured resource lifetimes and per-system memory analysis. | Local target | P15 |
| G105 | Missing | Engine frame debugger data for stepwise draw replay, intermediate render targets, bindings and shader state. The visual inspector belongs in Maverick IDE. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/FrameDebugger.html) | New |
| G106 | Partial | Low-overhead cross-thread CPU and GPU timeline correlation with worker tasks and asynchronous load dependencies. | Local target | P15 covers accuracy only |
| G107 | Missing | A general runtime plug-in lifecycle for registering and unloading subsystems, their settings and resources. Existing component and behavior extension points are narrower. | [Godot](https://docs.godotengine.org/en/4.5/about/list_of_features.html#scripting) | New |
| G108 | Unproven | Headless large-project iteration time, repeatable failure diagnosis and public integration coverage on the next archive. | Local target | P34, P36 |

## Gameplay cameras and reusable scenes

[GameCamera3D](../packages/render3d/src/game-camera.ts), [shot tracks](../packages/render3d/src/cinematic/tracks.d.ts) and [serialized scene construction](../src/SceneSerializer.ts) already support camera collision, camera keys and prefab factories.

| ID | Status | Missing capability or limit | Rival example | Original draft |
|---|---|---|---|---|
| G109 | Partial | Automated framing of multiple weighted moving targets, including lens or distance adjustment to keep the group inside screen margins. | [Unity package](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/index.html) | New |
| G110 | Partial | A virtual gameplay camera stack that arbitrates priority, blends between rigs and handles interruption and return. Host-authored camera tracks are separate. | [Unity package](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/index.html) | New |
| G111 | Partial | Nested prefab variants with inherited overrides and propagation of base changes to derived instances. Keep visual editing in the IDE. | [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/Prefabs.html) | New |

## Rival suite capabilities outside the runtime package

These are separate ownership or platform questions. Absence from the npm package is intentional in several cases. No sibling product was audited here.

| Rival feature family | Where the work belongs |
|---|---|
| Scene and prefab editor, inspector, asset browser, graph editing, play-mode inspection, visual debugging, hot editing and custom editor extensions. Examples include [Godot editor](https://docs.godotengine.org/en/4.5/about/list_of_features.html#editor), [Unity Shader Graph](https://docs.unity3d.com/Packages/com.unity.shadergraph@17.0/manual/index.html) and [Unity Visual Scripting](https://docs.unity3d.com/Packages/com.unity.visualscripting@1.9/manual/index.html). | Maverick IDE for human interaction. Maverick supplies headless commands, runtime evaluation, validation and diagnostic data. |
| Terrain sculpting, foliage painting, visual world partition editing, navmesh and lightmap baking tools. See [Unity terrain](https://docs.unity3d.com/6000.0/Documentation/Manual/terrain-UsingTerrains.html) and [Unreal World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine). | Authoring tools own editing and baking. The engine loads, streams and evaluates the resulting data. |
| Model import and conversion pipelines, skeleton construction, rig editing, weights, retarget setup, facial and body animation creation, clothing, fitting and baking. See [Unreal IK Rig](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-ik-rig) and [Godot import](https://docs.godotengine.org/en/4.5/about/list_of_features.html#import). | Avatarium. Maverick interprets supplied data. Direct FBX, OBJ, USD and Draco import should be evaluated against the agreed export path before adding runtime decoders. |
| Shot sequencing, editorial tracks, scene direction, render queues and finished video production. See [Unity Timeline](https://docs.unity3d.com/Packages/com.unity.timeline@1.8/manual/index.html). | Cinemo. Maverick supplies frame-accurate playback, camera evaluation and render passes. |
| Native extension languages, alternate backends, platform SDKs and store integrations. See [Godot platform and language support](https://docs.godotengine.org/en/4.5/about/list_of_features.html). | Explicit product decisions. TypeScript and one Three.js WebGL2 view remain the current architecture. PC and mobile are the targets. Console delivery remains excluded. |
| Marketplace inventory, managed matchmaking, hosting, accounts, voice services, payments, analytics and cloud builds. | Separate ecosystem or service evaluations. None are prerequisites for a local runtime pass. |

## Evidence still needed

P13–P15, P34 and P36 also track comparison quality, CI, iteration and documentation. Keep physical testing and platform upgrades outside this release. Each active G finding now has a proposed test in the permanent register.
