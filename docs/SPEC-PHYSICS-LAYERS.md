# Shared asset physics and layered viewports

**Current ownership.** [Garment ownership and compatibility](adr/0054-garment-ownership.md) supersedes earlier garment assignments. Avatarium owns garment construction, fitting, garment-specific collision correction, cloth behavior and animation baking. Existing APIs remain available. Specialized solver work in Maverick is paused. Prioritize generic runtime physics, animation playback, material rendering and scene performance. Cinemo owns direction and film production.

> For current installation, rendering and compatibility see [Using Maverick](USAGE.md) and [ADR-0041](adr/0041-unified-renderer.md). Older baselines describe the project at the time of the specification.

**Proposed · owner-requested specification · 2026-12-20.** See [MAV-111](engineering/tasks/MAV-111.md) for implemented layers and remaining qualification. P1 ships in the 0.10.0 release under [ADR-0040](adr/0040-public-physics.md), with 2D and 3D runtime consumers. Coordinates with [3D production](SPEC-3D-PRODUCTION.md), [MAV-110](engineering/tasks/MAV-110.md) and the [proposed character runtime](adr/0031-shared-character-runtime.md). No new API or file format is released by this document.

## Outcome and evidence

An artist authors local collision shapes once. A game chooses their behavior and profile. The engine updates each instance once per simulation tick, irrespective of camera count, redraws or overlays. A player can pause a 3D scene during a portrait conversation, open settings, back out twice and resume at the exact point in the conversation.

Today [CollisionBox](../src/CollisionBox.ts) uses logical pixels and [CollisionSets](../src/CollisionSets.ts) supports filters and box/circle tests. Keep one-way and slope semantics and existing 2D projects. [CharacterController3D](../packages/render3d/src/character.ts) sweeps an upright box in metres. [SceneManager](../src/SceneManager.ts) keeps Current as the base and supports ordered overlays. [Office](../examples/office3d/office.mjs) draws world, interactive monitor, HUD and nested menus through one Three.js surface. [Compatibility checks](benchmarks/mav111/README.md) cover both original and opt-in paths.

## Authority and data boundaries

| Owner | Persistent inputs or responsibility |
| --- | --- |
| Maverick | Reusable detection, response, constraints, transform evaluation, filtering, fixed-step event delivery, diagnostics and optional simulation modules. Keep 2D and 3D solvers separate behind compatible concepts. |
| Asset package | Sprite or character ID, shape geometry, anchors, material defaults, mass distribution, joint limits, attachment data, clip markers, profile variants and compatible rig or atlas versions. Avatarium builds character assets. A 2D authoring tool may supply sprite assets independently. |
| Scene | World ID and dimensions, gravity, surface properties, wind, static geometry and collision groups. |
| Game | Select profile, actions, attack windows, blocking, invulnerability, damage, teams, hit repetition, knockback, event responses and input policy. |
| Instance | Current root and pose, world shapes, velocity, contacts, active action, consumed events, sleep and solver state. Keep these out of the reusable asset. Saves and replay checkpoints may persist them separately. |

Never execute scripts from physics data. Validate before activation. An asset cannot overwrite world or gameplay rules. A scene supplies defaults for omitted physical settings. A game may apply explicit permitted instance overrides after profile selection. Reject unknown required fields, unsupported shape types, ambiguous units, missing anchors, incompatible versions, invalid masks, non-finite values and invalid dimensions. Include package, profile, shape ID and field in the diagnostic. Preserve the last valid instance on failure.

## Portable contract v1

The package manifest references a versioned JSON physics descriptor by relative path and content hash. Keep standard sprite images, atlas metadata and GLBs usable independently. Resolve local IDs within a pinned package. Do not embed engine objects or assume a GLB reconstructs live physics. Maverick owns the [descriptor](../packages/physics-contract/physics.schema.json), [binding context](../packages/physics-contract/binding.schema.json) and [manifest reference](../packages/physics-contract/reference.schema.json). The owner approved version 1 for P1. Each consumer must verify the same pinned package before implementing writers.

| Descriptor field | Meaning |
| --- | --- |
| format, version, assetId, bindingId | `maverick.physics`, integer 1, stable asset ID and versioned sprite atlas or rig binding. Pin topology where vertex references occur. |
| dimension, units, timebase | `2d` and logical pixels, or `3d` and metres. Seconds for simulation, rational rate for sampled animation tracks. Use kilograms for physical mass. Require an explicit pixels-per-metre conversion when using physical units in 2D. |
| shapes | Stable ID, role, shape kind, local anchor, offset, rotation, dimensions, material, named collision group and accepted groups. Resolve names to validated project masks. |
| constraints, channels | Joint IDs, connected bodies, local pivots and axes, limits, stiffness, damping and optional hair, cloth and body channel bindings. Supply units and valid ranges per field. |
| tracks | Clip ID and timebase, per-frame or keyed shape changes, enable intervals and suggested contact markers. Resolve against the actual clip or sprite sequence. |
| profiles, defaultProfile | Named sets of active shapes and constraints, channel authority, quality budget, required features, explicit fallback policy and compatibility with detail tiers. |

**2D.** Preserve existing positive-right, positive-down logical coordinates. Bind to a sprite pivot, element origin or 2D bone. Account for atlas trimming, frame pivot, scale and facing once. For mirrored sprites reflect geometry around the pivot, including off-centre attacks. Author a rectangle by local corner and size, a circle by centre and radius. Keep existing box-centred radius conversion. Polygons and capsules require separate capability declarations. Isometric presentation uses the 2D world projection. A camera or device pixel ratio change never changes collision geometry.

**3D.** Use right-handed metres, +Y up, actor +Z forward, seconds and local normalized quaternions in xyzw order. Bind shapes to root, bone or socket IDs. Compose actor world transform, current model-space bone transform and collider local transform exactly once. Skinning matrices include inverse bind and cannot directly replace bone transforms. Specify sphere radius, box half-extents and capsule radius, local axis and total end-to-end height including caps. Reject height below twice the radius. Bake non-uniform scaling into a refit or reject it explicitly. Keep deforming render meshes separate from stable collision proxies.

**World boundaries.** Each collider belongs to one dimension and one world. Shared overlays never register gameplay contacts implicitly. Picking a 3D object from the HUD requires an explicit viewport-to-camera ray. A UI-only rectangle is a UI hit target. It cannot block a 3D actor.

## Roles and event sequence

| Role | Expected behavior |
| --- | --- |
| movement | Locomotion body, floor and obstacle response. |
| physical | Solid contacts with material response. |
| hurtbox | Query-only target with stable region and optional side. |
| hitbox | Query-only action volume attached to a limb, sprite frame or equipment socket. |
| trigger | Enter, stay and exit notifications without solid response. |
| ragdoll | Constrained bodies with declared self-contact exclusions and explicit controller handoff. |
| cloth, hair | Dedicated body and garment proxies with declared collision layers and exclusions. |

At each fixed tick resolve inputs, advance action time, sample pose and root authority, update attached shapes, apply filters, solve or query, then publish ordered events and a pose snapshot. Define stable pair ordering. Filter both directions and exclude same-owner combat unless explicitly allowed. Include tick, action instance, source and target instance and shape IDs, region, and available point and normal. Damage is never computed by the asset or renderer.

Use half-open intervals [start, end). Evaluate crossed intervals, including loop wrap and fast playback, so short attacks survive low presentation rates. Sweep fast volumes or use bounded substeps. Emit contact candidates separately from the game's once-per-action or multi-hit decision. Reset on interruption and new action instances. Scrubbing and drawing never cause gameplay hits. End active pairs once on removal or profile change. Test paused, reversed preview, repeated playback and simultaneous overlaps.

## Profiles

These are initial named presets for both dimensions. Hosts can provide additional profiles. Explicitly declare unavailable features. An absent 3D-only capability is valid for a 2D asset that never requests it.

| Profile | Typical configuration |
| --- | --- |
| cinematic | High-detail attachments, secondary channels, checkpointed or baked dynamics and deterministic seeking. Gameplay events suppressed in offline renders. |
| gameplay | Movement, solid and trigger volumes, optional region queries and bounded dynamic layers. |
| combat | Precise frame or bone-bound attack and hurt regions, swept queries, action markers, optional location-specific impacts and ragdoll transitions. |
| crowd | Simplified movement proxies, shared immutable definitions, reduced optional secondary work and declared event needs. |
| lightweight | Minimal explicit proxy and baked motion for distant characters or RTS units. Preserve required selection, combat and defeat behavior. |

Profiles are independent of visual LOD. A lower rendering tier must never silently weaken authoritative hit detection. Choose a profile at spawn. Validate and commit switches atomically at a tick boundary. Preserve root, velocity, animation phase and action identity. Map equivalent shapes by stable ID and end removed contacts exactly once. Transfer root authority once between controller and ragdoll. Each effect is live, baked or explicitly inactive. Never add gravity, displacement or baked secondary motion twice. Reject incompatible switches and show the active profile, budget and reason for any allowed fallback.

## Layered viewport contract

**Owner direction** — Extend the existing `SceneManager` for layered scenes. Use Three.js for 2D, isometric and 3D rendering on one visible canvas per game view. One renderer, one WebGL context, one visible HTML canvas and one host clock per view, regardless of layer count. No stacked HUD canvas, independent render loops or second layer manager. Preserve caller-owned and engine-managed mounting. See [ADR-0032](adr/0032-physics-and-layers.md).

### Scene ownership and drawing

Extend [SceneManager](../src/SceneManager.ts) and [Scene](../src/Scene.ts) in place. Registration alone never activates a layer. Preserve Current, switchTo, transitions, serialization and lifecycle order for existing single-scene callers. In layered mode Current identifies the base scene. Push enters once, pop exits once, and temporary suspension does neither. Define replacement and teardown explicitly, including cleanup of input subscriptions. Avoid duplicate callbacks through Game hooks.

- Active=false skips scene updates, owned timers, tweens, camera motion, behaviors, particles, AI, animation and physics. Keep the last pose drawable. Scene-owned clocks resume without accumulated time. Shared worlds have a single explicit update owner.
- Visible=false skips presentation independently of updates. InputEnabled gates input separately. Default paused layers to input disabled. Route by frontmost eligible layer and respect modal capture. Preserve authored flags through nested overrides.
- Use stable DrawOrder and UpdateOrder with insertion order for ties. Keep existing element depth sorting inside a scene. A scene may reference an orthographic or perspective camera. Drawing and capture read immutable snapshots.
- Draw 2D sprites, tilemaps, text, primitives and UI through Three.js orthographic passes in logical pixels. Preserve pixel snapping, atlas sampling, alpha, clipping, lighting and blend order. Batch compatible draws without reordering transparent content. Avoid a mesh or material per sprite and full-frame CPU texture uploads for native draws.
- Draw 3D through the same renderer with a perspective or orthographic camera. Clear once at frame start, then isolate depth and state between passes. For a playable 2D game on a TV, render once into a reusable GPU texture sampled by the TV mesh. Test pointer mapping through screen UVs. A second camera never advances the embedded game. Release targets on removal or resize.

| Back to front | Space and drawing | Input and updates |
| --- | --- | --- |
| 3D world or 2D level | World camera and depth or 2D element ordering | World fixed ticks and gameplay input when permitted. |
| World labels and effects | Project anchors into viewport, apply visibility rules | Usually pass-through. |
| 2D HUD and graphical menus | Screen coordinates, health, inventory, minimap | Consume handled controls. Forward untouched areas only by policy. |
| Dialogue | Animated anime portrait, speaker, subtitle text, choices, voice cues | Capture advance and choice actions. A scene may continue, slow or suspend behind it. |
| Pause and settings | Dimmer and modal panels | Freeze selected lower simulation, dialogue, audio and input. UI clock continues. Nested settings close before pause. |
| Diagnostics | Developer overlays, excluded from normal delivery | Read-only by default. Capture only when explicitly interactive. |

Provide named push, replace, pop and dispose operations with stable ordering and deferred mutation during callbacks. A layer declares its ID, space, camera, world reference, visibility, update policy, time domain, input capture or pass-through, audio policy and capture visibility. Separate drawing, updating and input. Limit one advancing owner per world. Clear world depth before a screen-space pass and preserve world color. Restore viewport, clipping, blend and depth state. Keep one size and safe-area transform for rendering and picking.

Dispatch keyboard, pointer, touch and gamepad from top to bottom. A modal blocks the underlying scene even outside its controls. Save and restore focus and pointer capture, cancel held gameplay actions on entry and suppress dismissal input until released. Track nested pause reasons including tab visibility. Resume without a catch-up burst or duplicate contacts. Preserve existing global pause and single-scene switching. A running pause menu uses layer-level suspension because the global pause stops updates. Cinemo can include selected overlays in output while omitting editor tools. Switching cameras or capturing a frame never ticks physics.

## Compatibility and performance gates

**L0 precedes implementation.** Map every shipped 2D feature in [the inventory](FEATURES.md) to a regression check. Freeze the exact revision, builds, assets, input traces and reference frames for existing Canvas 2D and WebGL2 paths. Include Circus, Kung Fu, isometric maps, high sprite counts, lighting, particles, text and localization, modal controls, custom drawing, editor Play and exported games. Preserve save formats, public API, collisions, camera transforms, audio, input, accessibility, transitions and existing no-WebGL support.

Inventory direct canvas.getContext('2d') calls separately from engine primitives. Context types cannot share a surface. Test offscreen compatibility drawing for callbacks that allow it, including ordering, readback and cost. Preserve legacy single-surface mode for projects requiring a native visible context or unavailable WebGL. Report the actual selected backend. Legacy runs never count as unified passes. Keep Three.js types internal, avoid loading unused 3D assets or modules, and preserve existing lightweight imports. Retire old paths only after compatible migration is demonstrated.

**L2 release gate.** Run baseline and candidate separately on matched devices, browsers, resolutions, pixel ratios, settings, seeds and entity counts. Include integrated GPU and mobile coverage. Record cold load and compressed bytes separately. After warm-up run at least five paired 60-second samples per fixture. Report median and p95/p99 frame time, missed refreshes, input latency, CPU update and draw, GPU time where available, draw calls, allocations and peak memory. Compare state traces and image differences at identical ticks. Include responsive resizing, context loss and recovery.

Keep existing budgets and refresh targets. At 60 Hz measure missed 16.67 ms deadlines even when average FPS appears capped. Establish run-to-run variability before testing the candidate. Investigate any slowdown beyond baseline noise per fixture and device. Block cutover on reproducible regressions, unverified required cases, missing features or visual loss. Never lower workload, resolution, effects or simulation rate to pass. Attach commands, raw measurements, captures and unresolved gaps to MAV-111.

## Acceptance and sequencing

- **P1** — Publish schema and validators with 2D sprite and 3D rig fixtures and negative cases. Round-trip through an independent packed consumer. Retain legacy projects with no descriptor.
- **P2** — Verify mirrored 2D attack frames, crouch hurtboxes, one-way platforms, circles, masks, contact order and independent instance state. At 30, 60 and 120 presentation Hz replay identical fixed ticks and compare ordered events.
- **P3** — Fit two different 3D builds, change proportions, hair and equipment, compare bone-local debug shapes and exported data, verify collision handoff during a fall and seek. Compare all five profiles and reject an invalid live switch without changing the current actor.
- **L1** — Demonstrate a 3D game with 2D HUD, animated dialogue, pause and settings. Pause mid-line, resize at two pixel ratios, close settings and pause, verify identical world and dialogue time, focus restoration, no click-through and immediate input after release. Repeat on a pure 2D scene. Verify gamepad, touch and keyboard.
- **L2** — Push and pop 100 times. Assert stable surfaces, resources, listeners and tick counts. Verify pure 2D, isometric and mixed Three.js passes with instrumented surface and context counts. Compare against legacy baselines separately, including capture with and without UI. Preserve existing 2D, isometric and caller-owned examples. Report hardware and measured CPU/GPU budgets.

L1–L2 extend 3D-3C and 3D-3D. P1 informs 3D-4D. P2 can proceed separately once the contract is agreed. P3 connects 3D-4B, 4D, 5A and 5B. Do not block the basic editor migration on future physics or cinematic features. Follow [MAV-111](engineering/tasks/MAV-111.md) for sequencing and verification.
