# SPEC-MAVERICK-DUAL-BEHAVIOR: Visual and TypeScript game rules

Status: Product requirement approved by owner on 2026-12-10; [ADR-0017](adr/0017-dual-visual-and-typescript-behavior.md), [ADR-0023](adr/0023-visual-behavior-timelines.md), [ADR-0024](adr/0024-visual-grid-actions.md) and [ADR-0025](adr/0025-visual-scene-exit.md) accepted for additive implementation. Named timelines, visual combat/isometric management and the fresh-project visual creator/export journey pass local browser checks. Repository CI must be rerun after the clean-checkout test preparation fix.
Related: [IDE spec AC-9](SPEC-MAVERICK-IDE.md), [managed project ADR-0009](adr/0009-managed-project-format.md), [IDE delivery record](engineering/IDE-DELIVERY.md).

## Problem and observable outcome

Maverick currently makes developers write code for game-specific behavior. An editor that only places objects and edits media does not let creators with minimal coding knowledge finish a game. Conversely, requiring every rule to fit a visual graph would constrain developers who need precise, complex or reusable TypeScript logic. The owner requires **both modes in one Maverick project**.

A creator can build, preview, debug and export a representative browser game by connecting visual events, conditions, state and actions. Another creator can write typed rules. They can mix the approaches on the same scene or object without competing schedulers or duplicate game state. Generated registration remains tool-owned.

## Current behavior and boundary

- `Game`, `Scene`, `GameElement`, `StateMachine`, `InputManager`, collision, UI, sound, timers and `SaveManager` provide runtime primitives. Code Studio edits authored TypeScript/JavaScript source using checked operation bundles. The first additive `VisualBehaviorRunner` slice now validates and runs attached data-only rules in `Game.step`, with typed extension handlers and save snapshots.
- Scene, object, UI and asset studios author managed data. Opt-in project schema v6 indexes behavior resources and attaches them to scenes or object instances; Behavior Studio forms, ordered rule graph and named object timeline editor edit the same checked resource, with typed TypeScript action declarations. Input, managed frame contact, fixed-step timers, object timelines, grid step/adjacency interaction, movement, sprite, clip animation, 2D kinematic land/jump, scene, sound and save/load slices pass local checks. Packed mixed TypeScript/visual, visual combat/pause and isometric management gameplay pass Chromium. A fresh visual 2D wizard project was edited in Scene, Sprite, Audio, UI and Behavior Studio, exported through the checked IDE ZIP flow and played from that ZIP at a relative URL without authored game-rule TypeScript edits.
- This work stays in Maverick. It does not modify Ekonomiya or copy its editor, data or rules. Farming, markets, fighting and scoring are game rules built on generic Maverick operations, not new engine-specific simulation types.

## Required creator workflows

1. **Visual-first:** select a scene or object, add an event (input, timer, collision/trigger, animation cue, UI command, scene entry/exit or custom signal), branch on typed conditions, and run ordered actions. Edit variables, timers, state transitions, movement, animation, audio, UI, scene changes and save/load through forms and a graph/timeline. Every connection is validated before save. A creator can complete the declared visual pilot without editing authored TypeScript or generated files.
2. **Code-first:** author scene/object/system rules in TypeScript with Maverick types, diagnostics and stable references to visual resources. Code owns custom algorithms and can subscribe to the same events or invoke the same actions. It must not need a visual graph.
3. **Mixed:** attach both modes to one game. A graph may invoke a registered typed custom action with editor-visible parameters; code may emit a signal consumed by a graph. The inspector shows which source owns each behavior. A deliberate order and cancellation/disposal rule prevents duplicate actions after pause, scene swap, preview reload or remount.
4. **Shared preview and delivery:** visual data, code and generated registration produce the same result in editor Play and built `dist/`. Errors identify project resource, node/edge or source path. A missing action, invalid parameter, cycle, stale reference or unsupported version cannot silently run a partial graph.

## Proposed contract to review before implementation

ADR-0017 proposes an opt-in, versioned behavior resource under `src/content/behaviors/`, indexed by stable `(kind,id)` and attached to scenes/objects by stable IDs. A validator compiles declarative event/condition/action/state nodes into a deterministic plan. The runtime executes that plan inside the existing game/scene fixed-step lifecycle. It does not evaluate authored JavaScript strings, write hand-editable generated rule code or start another frame loop.

The visual action catalog must have typed parameter schemas and runtime handlers. TypeScript extensions register a stable action ID with a checked parameter schema and runtime handler. The editor only exposes an extension after validation confirms its contract. Saveable graph variables use explicit types and versioned serialization; scene variables reset on scene entry. Custom event registration, built-in gameplay catalog and preview/build parity remain to be delivered.

## Acceptance criteria

- [x] **VB-1 Visual-only game:** In a fresh project, a creator uses only Maverick visual tools to build and export a playable two-scene 2D game with input-driven movement/jump, frame collision response, score, audio, UI, stage transition and save/load. Reopen and build preserve its behavior; no authored TypeScript edit is required.
- [x] **VB-2 Combat and management patterns:** Checked visual resources express an attack window, damage/cooldown/AI state and pause flow in a Kung Fu-like pilot; a generic isometric interaction, inventory change, timer and map transition work in a Maverick-native pilot. These are capabilities for later Ekonomiya adoption, not migration of that game.
- [x] **VB-3 Code-first and mixed:** A code-first version can use the same resources without a graph. A mixed scene calls a typed TypeScript action from a graph and emits a code-originated signal into a graph. Order, type errors, disposal and save state are tested.
- [x] **VB-4 Editor usability:** Visual authoring supports create/connect/edit/duplicate/delete, undo/redo, parameters, event/condition/action palettes, readable diagnostics and debug highlighting of active nodes. It exposes ownership and never requires generated-file editing.
- [x] **VB-5 Reliability and compatibility:** Invalid or cyclic graphs, missing resources/actions and stale writes fail before changing project files. Existing schema-v1–v5 and code-first games continue to build. A previewable migration introduces the new resource format. Packed consumer, browser Play/Stop, relative-path build and repeated scene swap checks pass.

## Architecture and dependency order

1. [MAV-069](engineering/tasks/MAV-069.md): settle ADR-0017 and executable acceptance fixtures.
2. [MAV-070](engineering/tasks/MAV-070.md): versioned project schema, validation, runtime plan and typed extension boundary.
3. [MAV-071](engineering/tasks/MAV-071.md): visual editor, debugging and shared preview integration.
4. [MAV-072](engineering/tasks/MAV-072.md): visual-only, code-first and mixed pilots, browser/packed verification and docs.

## Verification and risk

Run root typecheck, tests and build, project migration/check tests, packed consumer builds, and browser author/reopen/play/export journeys. Test fixed-step ordering, pause, one-shot events, reentrancy, scene disposal, missing extension IDs, saved variables and no duplicate listeners after repeated preview. The main risks are unbounded visual complexity, graph/code state ownership ambiguity, and a mismatch between editor preview and built runtime. The initial catalog must be broad enough for VB-1/VB-2 while keeping game-specific algorithms in authored code or data.
