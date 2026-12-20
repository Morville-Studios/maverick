# ADR-0031 · Shared character simulation and viewport lifecycle

**Proposed, pending architecture review.** Related [production spec](../SPEC-3D-PRODUCTION.md), [caller-owned viewport](0027-optional-render3d.md), [live input](0028-live-preview.md) and [live actors](0030-live-actors.md).

## Context

The current Maverick character controller sweeps an upright box against obstacles. The navigation agent supplies steering. In Avatarium, `src/ragdoll.js` drives jointed bodies with cannon-es, `src/secondary.js` and `src/hairContact.js` evaluate secondary motion and contact, and `src/characterModel.js` chooses the cloth path. Ordinary solved poses and export share `solveContacts`. Strikes and falls select `RagdollCloth` to bound work when deep hip flexion makes exhaustive folding expensive. Cached poses may skip solving entirely.

These are different responsibilities and operating modes. The future risk is independent copies of each effect in game, authoring preview and cinematic delivery. Replacing one renderer does not fix existing collision errors.

## Proposed decision

1. Add a mounted form of the existing renderer with engine-owned canvas creation and disposal. Keep the caller-owned entry point compatible. The host provides its clock and dimensions. Each renderer reads immutable snapshots for a simulation tick. Drawing a second camera, shadow pass or portrait must never advance state.
2. Put reusable character simulation in an optional Maverick module with no rendering, DOM, editor, story or game-rule dependency. Do not pull it into the 2D bundle. Select or reuse a backend only after testing the existing solvers against representative fixtures, reviewing licenses and measuring performance. A common interface may support multiple algorithms and quality budgets. Keep the authoritative behavior and regression tests together.
3. Avatarium owns master geometry, proportions, fitting, sewing patterns, rig construction, weights, collision proxies, profile authoring, validation and export. A generated package describes neutral geometry, constraints, bindings, attachments, units, skin coverage, clip metadata and optional baked channels. A GLB alone cannot communicate every live solver setting. Keep engine-specific objects out of saved projects.
4. A game owns movement intent, world inputs and performance budgets. Cinemo owns takes, shot timing, playback and render scheduling. Avatarium owns preview controls. Each host can independently load the same pinned simulation package. Give actors separate mutable states and shared immutable assets.

## One authority per channel and tick

| State | Authority | Required transition |
| --- | --- | --- |
| Locomotion | Controller or extracted animation root | Consume displacement and gravity once. Navigation requests intent. |
| Fall | Jointed body simulation | Seed current pose and velocity. Suspend competing root updates. On recovery align the controller to the resolved root, then blend once. |
| Cloth, hair and secondary motion | Live solver, baked track or explicitly inactive per channel | Declare channel ownership and coordinate space. A baked channel cannot receive a second copy of the same effect. A baked body animation can still drive live hair. |
| Seeking or editing | Host requests a revision and time | Restore a compatible checkpoint or resample the bake. Invalidate stale topology, rig or profile caches. Never combine a new body with old contacts. |

Specify fixed-step inputs, wind, collision layers, deterministic ordering, seed, tick, revision and output pose. Serialize cache identity and backend version. Fail clearly on incompatible profiles. Do not silently substitute a lower collision setting. Dispose per-actor state and release shared data after its final consumer.

## Alternatives and migration

Separate product implementations drift in behavior and bug fixes. A renderer-owned solver ties physics to draw count and breaks multi-camera output. Baking everything keeps playback simple but cannot respond to new impacts or wardrobe edits. One optional runtime plus explicit bakes supports these workflows at the cost of versioning and parity tests.

Keep existing production paths during characterization. First capture ordinary motion, kicks, falls, layered garments and known failures. Move one behavior at a time behind the shared contract and compare offline against recorded inputs. Never run both implementations as active authorities. Prove that editing, game playback and frame-indexed rendering agree, then remove the superseded runtime path from the host. Keep Avatarium's authoring and independent validation code. Roll back to a previous verified package and compatible profiles if a gate fails.

Test at different render rates and with two cameras. Compare the same tick after pause, seek and restart. Check controller handover, joint limits, foot and floor contacts, seam and layer intersections, wind, hair, baking, memory and frame cost. Record numeric tolerances and raw failures. Hardware-independent results require measurement across devices.
