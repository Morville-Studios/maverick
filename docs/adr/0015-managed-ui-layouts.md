# ADR-0015: Managed UI layouts and typed commands

- **Status:** Accepted — owner replied “continue” on 2026-12-05 after the explicit ADR approval request; browser IDE and integrated TypeScript are the working scope.
- **Date:** 2026-12-05
- **Related:** [Maverick IDE specification](../SPEC-MAVERICK-IDE.md), [ADR-0008](0008-visual-editor-and-070-platform.md), [ADR-0009](0009-managed-project-format.md), [ADR-0010](0010-managed-scene-runtime-and-startup.md), [MAV-052](../engineering/tasks/MAV-052.md).

## Context

Maverick has retained Canvas widgets, `UIManager`, input actions, localization, and saves. Managed projects reserve `src/content/ui/` and the `ui` resource kind, but no versioned UI data, visual authoring tool, or generated UI registration exists. Game menus remain handwritten. A complete Maverick IDE needs authored title, HUD, pause, settings and save screens that can be previewed and built without hand-editing generated files. Ekonomiya's eventual UI adoption is a validation target, not a schema source.

`UIManager` currently owns a flat set of root widgets. Some containers such as `UIStack` own children; `UIPanel` does not. Keyboard and pointer support exist, while gamepad focus navigation, responsive anchoring, modal input blocking and screen-reader semantics need explicit contracts. A JSON UI layout cannot safely contain JavaScript callbacks or execute strings as code.

## Decision

1. **Add an opt-in managed screen format.** Project schema v4 recognizes `{kind:"ui", id, data, format:"maverick-ui-v1"}` with data under `src/content/ui/<id>.ui.json`. Existing v1–v3 projects remain supported; a previewable v3→v4 upgrade is required before writing the new kind. The index discovers screens; each data file owns one layout and stable widget IDs. The checker validates ID/path identity, supported widget types, bounds, colors, font IDs, localization keys where statically known, and command identifiers. Unknown versions fail with the resource path and migration guidance. No UI data is fetched by source path at runtime; generated imports bundle it.
2. **Use declarative layout and typed handlers.** The first format describes `panel`, `label`, `button`, `progress`, `slider`, `checkbox`, and `text-input` nodes with explicit logical-pixel bounds, z-order, visibility, enabled state, text or localization key, and optional managed font ID. Buttons and input widgets name a command ID; game code supplies a typed command map. The loader fails on a missing command before mounting any widget. It never evaluates JSON strings. Scripts remain in `src/content/ui/` or `src/content/systems/`; the editor does not rewrite them. A generated `getManagedUILayout(id)` returns data, and a Maverick-owned mount helper binds it to `game.UI` with a disposal handle. Repeated mount/unmount must not duplicate IDs or callbacks. The generated helper uses stable, layout-qualified widget IDs and removes only nodes it added.
3. **Separate screen state from game rules.** Game code chooses when to mount a title, HUD, pause or settings layout and supplies current values and commands. The UI layout does not serialize save contents, scoring rules, market rules, or scene transitions. The editor may offer starter templates, but their commands are explicit typed hooks that a project must implement. Changes to a running preview are local until exported as a revision-checked operation bundle and applied by the existing project service.
4. **Author through UI Studio.** A separate static `tools/editor/ui-studio.html` opens the project read-only, edits a canvas layout with hierarchy and inspector, previews focus and pointer behavior through actual Maverick widgets, and exports one transactional bundle. The same tool appears in generated projects and public tutorials. It displays exact `src/content/ui/` paths and validation errors. It must not claim gamepad, responsive or accessibility parity until those paths are implemented and browser verified.
5. **Stage the broader UI needs.** First prove a title screen and HUD with keyboard/pointer activation and clean disposal. Then add explicit anchor resolution, focus order, gamepad/touch navigation, modal input policy, localization switching, settings and save/load templates, and accessibility semantics as separately testable extensions. The final AC-5 gate requires a complete title/gameplay/pause/settings/save flow in a built game. A future official DOM-backed Maverick adapter remains open if Canvas semantics cannot meet accessibility requirements; no Ekonomiya UI shell is reused.

## Compatibility and migration

The `maverick` runtime remains framework and project-layout independent. Runtime-only consumers and SceneSerializer v1 imports are unchanged. v3 projects continue under their existing checker and generated registration until explicitly upgraded. A schema-v4 checker rejects missing files, duplicate widget IDs, unsupported widget types, invalid asset references and missing command bindings with a path and ID. The proposed mount helper prevalidates and stages nodes before touching `game.UI`; on any add failure it removes only nodes from that call. Disposal clears focus and callbacks for its nodes. No managed UI screen silently overrides a code-owned node.

## Alternatives considered

| Alternative | Result |
| --- | --- |
| Keep menus handwritten | Preserves existing games but cannot meet IDE authoring or round-trip requirements. |
| Serialize function source or evaluate command strings | Unsafe and untyped; rejected. |
| Make the browser editor's HTML layout the runtime UI format | Couples the engine to one tool and does not preserve Canvas widget behavior; rejected. |
| Put complete layouts into the project index | Duplicates source data and makes resource operations noisy; rejected under ADR-0009. |
| Replace Canvas UI immediately with a DOM shell | Could improve semantics but is a major renderer/input decision without a representative Maverick pilot; defer. |

## Acceptance evidence required

1. A fresh v4 project authors title and HUD layouts, saves/reopens both, builds under a relative base path, and uses typed commands without edits to generated registration.
2. Missing commands, font IDs, duplicate node IDs, stale bundles, interrupted writes and invalid layouts fail without partial project or `UIManager` state.
3. Keyboard/pointer activation, focus order and repeated Play/Stop use the real game preview and pass browser checks; listeners and callbacks are disposed.
4. v3→v4 preview/apply and legacy v1/v2 compatibility tests pass. Packed consumer imports and declarations remain valid.

## Approval boundary

The owner approved proceeding with this contract on 2026-12-05. Implement the first gate in MAV-052. Browser IDE with integrated TypeScript is the working scope; fully visual rule authoring and desktop packaging remain separate optional proposals requiring their own decisions.

**Later product decision (2026-12-10):** The owner now requires visual rule authoring **and** TypeScript authoring as first-class workflows. The proposed implementation contract is [ADR-0017](0017-dual-visual-and-typescript-behavior.md). Desktop packaging remains a separate decision.
