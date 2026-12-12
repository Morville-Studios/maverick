# ADR-0017: Dual visual and TypeScript behavior authoring

- **Status:** Accepted for implementation on 2026-12-10 under the owner's instruction to continue the remaining Maverick features to completion. The contract below is additive and opt-in; breaking API changes still require separate approval.
- **Date:** 2026-12-10
- **Related:** [IDE AC-9](../SPEC-MAVERICK-IDE.md), [dual behavior spec](../SPEC-MAVERICK-DUAL-BEHAVIOR.md), [ADR-0009](0009-managed-project-format.md), [ADR-0010](0010-managed-scene-runtime-and-startup.md).

## Context

The managed project format currently indexes scenes, objects, media and UI; authored rules live in TypeScript/JavaScript. `StateMachine` and other runtime primitives can execute rules but have no validated visual representation. The owner requires minimal-code visual creation and detailed typed customization in the same toolset. An editor-only graph would fail the built-game requirement; generated TypeScript as the editable source would make visual round-trips unsafe.

## Decision

1. Add an opt-in versioned `behavior` resource under `src/content/behaviors/` through an explicit project upgrade. The project index holds stable resource IDs; scene/object attachments refer to IDs. Existing code-first projects require no behavior files and retain their runtime behavior.
2. Represent visual rules as declarative, typed events, conditions, ordered actions, variables and explicit state transitions. A checked compiler/validator rejects unknown node versions, dangling edges, bad types, invalid references and unbounded immediate cycles before a write or build. No arbitrary JavaScript expression strings or dynamic `eval` run from project data.
3. Execute behavior plans through the existing `Game` fixed-step and `Scene` lifecycle. Define stable order among input, collision/signal delivery, graph actions and authored code hooks; one-shot actions fire once per event. Pause, scene exit, object removal and Play/Stop cancel pending behavior work and subscriptions. No second animation frame loop is created.
4. Publish a typed extension registration contract for custom events, conditions and actions. A TypeScript handler declares an ID, parameter schema and lifecycle ownership. Visual nodes may invoke registered handlers; authored code may emit named signals to attached visual plans. The editor shows missing or incompatible extensions as diagnostics, not silent placeholders.
5. Keep visual variables and code state explicitly owned. Visual variables may be transient, scene-local or saveable. Saveable values use versioned, typed payloads; code may read/change them through an API that enforces the declared type. A visual plan never rewrites authored TypeScript; Code Studio never rewrites behavior data except through a checked operation.
6. Editor Play and built games load the same behavior data and runtime evaluator. Generated registration may import and attach validated resources but remains tool-owned. The visual editor has graph/forms, undo/redo, active-node tracing and source-linked diagnostics.

## Alternatives considered

| Approach | Consequence |
| --- | --- |
| TypeScript only with visual templates | Does not let minimal-code creators finish the visual-only acceptance game. |
| Visual-only graph replacing code | Restricts complex custom algorithms and conflicts with existing code-first games. |
| Generate editable TypeScript for every graph | Round-trip and ownership become ambiguous when developers edit generated output. |
| Run graph events from a separate browser loop | Breaks pause, deterministic order, scene disposal and built/preview parity. |

## Consequences and approval boundary

This adds a new project resource kind, schema migration, runtime/public extension APIs and a substantial editor surface. AC-9 and VB-1–VB-5 remain the proof obligations. The owner directed completion of the remaining Maverick features after being told the behavior system was incomplete; that direction authorizes this additive contract. Any later breaking API change, dependency or external service still requires its own review. Ekonomiya remains untouched.

## Version 6 resource and execution contract

- `maverick.project.json` v6 accepts `{ kind: 'behavior', id, data, format: 'maverick-behavior-v1' }` under `src/content/behaviors/<id>.behavior.json`. An explicit v5→v6 preview/apply preserves existing resources and startup ID. Earlier schemas reject behavior resources and remain supported.
- A scene may list `behaviorIds: string[]` in the index. Each ID must resolve to one behavior resource. Repeated IDs or missing resources fail the checked project operation before any file changes. A behavior resource may be shared by scenes, but each attachment gets a separate runner and variable state. An object instance attachment and generic visual object factory will extend this contract within v6; the scene form is the first delivery slice.
- A behavior JSON file is `VisualBehaviorProgram` schema 1: stable ID, typed scalar variables, and ordered event/condition/action rules. Its optional `requiredExtensions` manifest declares `{ id, parameters }` for every custom action. The checker validates the manifest and each custom-action argument without evaluating project TypeScript. Runtime registration must provide matching handlers; missing or mismatched handlers fail before the scene is added.
- Generated `registerProject(game, extensions = {})` is additive to the existing call. The second argument maps stable action IDs to typed `VisualExtension` handlers. Generated code imports the JSON resources and attaches `VisualBehaviorRunner` instances to scenes before adding them. Preview and built games use the same imports and runner.
- The fixed-step order is input polling, timers/tweens, queued visual events and tick rules, then authored `Game.onUpdate`. Signals produced during a visual rule run enter the next fixed tick; static signal cycles fail validation. Scene transition midpoint controls runner enter/leave. `Game.pause()` remains an engine/debug pause; a visual pause menu uses a gameplay state variable and UI commands so Resume is still processed.
- Save snapshots include program ID, schema version and declared save variables. A changed variable set/type fails restore with a path-tagged error until a migration is authored. Scene variables reset on entry. No implicit serialization of TypeScript state occurs.
- Collision contacts will enter the visual queue only through an explicit adapter owned by the scene/game authoring layer. The v6 gameplay slice below settles the first feasible delivery phase; no second collision scheduler is introduced.

## Additive v6 gameplay slice (2026-12-12)

- A code-free indexed object is `{ kind: 'object', id, format: 'maverick-object-v1', data, visualFactory: true }`. It has no `script`, `export` or legacy `factory` field. Its existing v1 object data supplies the required anchor footprint; per-instance sprite, transform and state remain in SceneSerializer JSON. Generated registration uses Maverick's `ManagedVisualElement` factory. Other object records retain their scripted contract.
- A behavior may use `{ kind: 'input', action, phase }`, where phase is `pressed`, `just-pressed` or `just-released`. It reads the existing `InputManager` state after `Input.update()` once per fixed step. Generated projects bind standard actions before registration; a missing bound action fails runner construction. There are no new DOM listeners or frame loops.
- Built-in ordered actions are `{ kind: 'move-object', object, vx, vy }` (logical pixels per second), `{ kind: 'switch-scene', scene }` and `{ kind: 'play-sound', sound }`. They use a narrow `VisualBehaviorHost` supplied by the scene/game layer. The checker verifies finite speeds and indexed scene/object instance/sound references before writes. Custom TypeScript algorithms remain `extension` actions with declared parameter schemas.
- Signals already queued before a step run first, followed by active input events and tick rules. A scene change deactivates the outgoing runner immediately. `move-object` changes a scene object's local position; it does not imply physics or walkability. Audio dispatch is asynchronous and reports playback failure through the game logger.
- Authored scene movement runs after visual rules, so managed frame contacts are sampled after movement and delivered on the next fixed step. The frame-contact slice below defines its event payload and ordering. General collision-system contacts remain a separate future adapter.

## Scene-owned visual menu slice (2026-12-12)

- A data-only v6 scene may set `metadata.visualUiLayoutId` to one indexed `maverick-ui-v1` layout. The checker validates that reference before a write. Scripted scenes retain their existing UI ownership; this key is invalid on them. No project-index schema version changes.
- Generated registration constructs a Maverick-owned scene class for that data-only scene. It mounts the layout at scene entry, draws it above the scene world, and disposes its own nodes at exit. Existing `mountManagedUI` identity-safe disposal controls cleanup. The class does not draw all game UI globally or change code-first scene drawing.
- Each layout command emits its stable ID as a queued signal to the scene's attached visual runners. A visual signal rule may then change scenes or state on the next fixed step. Code-first projects can keep binding commands directly through `mountManagedUI`; the generated scene path is opt-in.

## Frame contact slice (2026-12-12)

- A visual rule may observe a named scene-object pair through `{ kind: 'contact', left, right, leftRole, rightRole, phase }`. Roles are existing managed frame-region roles (`body`, `hurt`, `hit`, `trigger`, `interaction`); phase is `enter`, `stay` or `exit`. The pair is ordered for authoring, and matching uses the existing inclusive-edge region overlap and layer/mask policy. A managed frame is required on both objects; absent or disabled regions yield no contact.
- The existing game fixed step samples visual contacts after authored `Game.onUpdate`, then queues matching events for the next fixed step. Contact state and queued events clear on scene exit, termination or remount. This avoids a second loop and permits authored movement to finish before contact detection. The first observed overlap after entry is an `enter`; `stay` begins on a later sample, and `exit` follows loss of overlap.
- `{ kind: 'set-sprite', object, frame }` changes the named object to a checked managed frame ID. Frame-region contact sampling reads the current sprite each step, so authored attack windows can change through ordered visual actions. This action does not advance an animation clip; animation timeline authoring remains separate.

## Score display and persistence slice (2026-12-12)

- A managed label may declare `variableBinding: '<behavior-id>.<variable-id>'`; its existing `text` is a prefix. A data-only scene resolves the binding from its attached runner before drawing UI. The checker requires the behavior to be attached and the variable to exist. Other layout mounts retain their existing static-label behavior.
- Built-in `{ kind: 'save-state', slot }` and `{ kind: 'load-state', slot }` actions delegate to an explicit persistence host. Generated v6 registration supplies a project-namespaced `SaveManager` and isolates slots by scene and program. The runner persists only declared `save` variables with its existing versioned snapshot and validates all loaded values before mutation. A missing slot or incompatible payload is a named action error, not a silent reset.
- Automatic visual UI currently has no localization resolver. The checker rejects `textKey` on a scene-owned visual layout until a checked locale binding exists; code-first `mountManagedUI` keeps its resolver contract.

## Object-instance attachment slice (2026-12-12)

- An authored scene element may add optional `behaviorIds: string[]` in schema v6. These are instance attachments, independent of the scene's `behaviorIds`. The scene serializer preserves the field so checked authoring round-trips. Earlier project schemas reject it before writing.
- An object-attached runner uses the same fixed-step order and program as a scene runner, but has its own variables, contact edges and lifecycle. The special object reference `self` resolves to its owning scene instance in object-attached rules. The checker validates any other named references against that scene. Save slots gain the instance name between scene and program, preventing two instances of one behavior from sharing state.
- The scene owns an instance runner while that exact element remains registered. Removal or replacement disposes it before another rule step or contact sample; scene exit and game termination deactivate it. A scene-level runner can still target the same object explicitly, and TypeScript can inspect an attached instance runner by scene, object name and program ID.

## Managed animation action slice (2026-12-12)

- `{ kind: 'play-animation', object, clip, restart? }` starts one indexed managed clip on a Maverick-owned visual object. The checker requires that object's `visualFactory` type and a clip whose sheet and frames are valid. `self` resolves for object-attached rules. The first frame and its body boxes apply immediately; subsequent frames advance in the existing scene element fixed update, before post-update frame-contact sampling. Engine pause stops advancement.
- A direct `set-sprite` action stops that object's managed clip before selecting the requested frame. Replaying the same clip without `restart` keeps its progress; another clip or `restart: true` starts at frame zero. Existing scripted elements retain their own animation ownership.

## Visual 2D kinematic slice (2026-12-12)

- An opt-in schema-v6 scene element may declare a checked `visualPhysics` block using Maverick's existing `KinematicBody` parameters. It applies only to Maverick-owned `visualFactory` objects. Managed `body` frame regions provide the collision boxes; an authored static visual object with a body region can act as a solid. The same fixed scene update syncs frames and then advances dynamic bodies once before post-update contact sampling. Camera update follows movement.
- Visual actions may set an object's horizontal/vertical velocity and request a jump with a positive speed. Jump only applies after the body has reported a floor contact; engine pause stops both physics and input rules. The scene owns body state per exact object instance, clears it on removal/replacement and does not alter scripted objects' movement.
- The checker validates numeric ranges, body-frame availability and object types before writes. The scene editor exposes the opt-in physics values. This is 2D kinematic authoring, not a new global physics scheduler or isometric elevation solver.

## Timed visual-rule slice (2026-12-12)

- A rule may use `{ kind: 'timer', id, seconds, repeat, autostart? }`. Timer IDs are unique within a program, durations are positive finite seconds, and `autostart` defaults to true. `{ kind: 'start-timer', timer, restart? }` and `{ kind: 'stop-timer', timer }` target a declared timer ID. Timer state belongs to each runner instance, resets on scene entry, and stops on exit, removal, pause and termination.
- The existing fixed rule tick decrements active timers once, delivers at most one firing per timer per tick, and coalesces intervals shorter than the fixed step. A timer event runs in the same tick that crosses its threshold, after queued signals and input collection. Actions still queue emitted signals for the next tick. No browser timer or second update loop is introduced.

## Source review and implementation staging (2026-12-10)

The owner directed work to begin after the dual-authoring proposal. The additive runtime slice, opt-in v6 project schema and first form editor are implemented; the complete creator workflow remains open. Source review found these constraints:

- `Game.step` updates input, timers and tweens before calling overridable `Game.onUpdate`. Some games also override `Scene.onUpdate` without `super`, so visual rules must run from `Game.step` through a `SceneManager` hook rather than either overridable hook. The first slice runs queued visual rules after timer/tween updates and before authored `Game.onUpdate`.
- Scene activation/exit occurs at the midpoint of animated transitions. The first slice activates/deactivates rules at that actual midpoint and deactivates on `Game.terminate` because termination does not invoke scene exit.
- General collision-system events still need a separate adapter. Managed frame-region contacts use the explicit post-update sample above. Synchronous code signals queue rather than reenter graph execution; per-tick event and action budgets remain enforced.
- The first v6 draft required `script` and `export` for every object. The later opt-in `visualFactory` registration now provides Maverick-owned visual elements for data-only objects; object-instance attachments use that same scene-population path.
- Engine `Game.pause()` stops fixed ticks, including a visual Resume event. The full contract must distinguish gameplay pause from engine/debug pause or define an out-of-band control event. Until that contract is settled, the runtime slice does not claim visual pause-menu completion.

These findings are recorded in MAV-069/070 and must be resolved before treating AC-9 as complete.
