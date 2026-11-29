# ADR-0009: Managed project format and canonical resource locations

- **Status:** Proposed — owner review required before implementation
- **Date:** 2026-11-29
- **Related:** [Circus workflow specification](../SPEC-CIRCUS-ENGINE-WORKFLOW.md), [ADR-0002](0002-scene-and-entity-model.md), [ADR-0008](0008-visual-editor-and-070-platform.md), [MAV-027](../engineering/tasks/MAV-027.md)

## Context

Maverick's runtime already has `Scene`, `GameElement`, `PrefabRegistry`, `SceneSerializer` v1, `TileMap`, asset managers, and `AnimationPlayer`. The current `create-maverick` starter generates one `src/main.ts`. The standalone visual editor edits `SceneSerializer` JSON in memory and has no project-wide resource index. Circus demonstrates that a real game needs separate ownership for scenes, objects, animation definitions, media, UI, and shared systems. Allowing each scene to invent its own object/media folders makes resources hard for humans and tools to find and register.

This ADR proposes an **authoring project format**. It does not change the browser runtime's module loading, `SceneSerializer` v1 payload, or the ability of existing code-first consumers to import `maverick` from any folder layout. The owner asked for a familiar OOP structure enforced for games managed by Maverick's developer tools.

## Proposed decision

### 1. Fixed resource roots for managed games

`create-maverick` generates the following roots; editor, CLI, and AI authoring tools write resources only to the corresponding root. A resource used by one scene still belongs under its type root. Namespaced subdirectories *within* a type root are allowed (`src/objects/stage-one/FireHoop.ts`); a scene-local `src/scenes/stage-one/objects/` is invalid.

| Resource | Source code | Authored data | Binary asset |
| --- | --- | --- | --- |
| Bootstrap and game composition | `src/main.ts`, `src/game/` | Project index at root | — |
| Scenes | `src/scenes/` | `content/scenes/` | — |
| Game objects and prefabs | `src/objects/` | `content/objects/` | — |
| Shared game systems | `src/systems/` | — | — |
| Sprite sheets and frame metadata | — | `content/spritesheets/` | `public/assets/sprites/` |
| Animation clips/controllers | `src/animations/` if custom code is needed | `content/animations/` | — |
| Audio cues and behaviors | `src/audio/` if custom code is needed | `content/audio/` | `public/assets/audio/music/`, `public/assets/audio/sfx/` |
| Fonts | — | Optional font metadata in the project index | `public/assets/fonts/` |
| UI | `src/ui/` | `content/ui/` when authored in a tool | — |
| Tests | `tests/unit/`, `tests/browser/` | — | Local fixtures under tests |
| Generated registrations | `src/generated/` | — | — |

`src/main.ts` mounts the game; `src/game/MyGame.ts` composes global services and calls one generated registration function from `onReady`. That hook can run again after `start()` or remount, so registration must be idempotent for the same `Game` instance. Scenes coordinate composition and lifecycle. Objects own per-object state/behavior, systems own rules shared across scenes, and UI classes own presentation. The checker enforces locations and references; code review and tests enforce class responsibilities.

### 2. One versioned project index

A managed project has one root-level `maverick.project.json`. Version 1 is proposed as an authoring index with `schemaVersion: 1`, a stable `projectId`, and a `resources` array. Each entry has `kind`, stable `id`, and applicable relative `data`, `script`, and `asset` paths. Allowed kinds are `scene`, `object`, `spritesheet`, `animation`, `sound`, `font`, and `ui`; systems are ordinary source code, not editor-managed resource instances. The index points to detailed resource files and does not duplicate their contents.

Illustrative v1 entry shape:

```json
{
  "schemaVersion": 1,
  "projectId": "circus",
  "resources": [
    { "kind": "scene", "id": "stage1", "data": "content/scenes/stage1.scene.json", "script": "src/scenes/Stage1Scene.ts", "export": "Stage1Scene" },
    { "kind": "object", "id": "charlie", "script": "src/objects/Charlie.ts", "export": "Charlie" },
    { "kind": "spritesheet", "id": "performer", "data": "content/spritesheets/performer.json", "asset": "public/assets/sprites/performer.png" },
    { "kind": "animation", "id": "lion-run", "data": "content/animations/lion-run.json" },
    { "kind": "sound", "id": "jump", "data": "content/audio/jump.json", "asset": "public/assets/audio/sfx/jump.wav" }
  ]
}
```

New IDs should use lower-case ASCII letters, digits, and hyphens, beginning with a letter. Uniqueness is checked **case-insensitively within each kind** to avoid cross-platform collisions. The pair `(kind, id)` is the stable reference key; renaming a file or display name does not change it. Existing runtime IDs such as Circus's mixed-case image IDs must remain usable during migration. The migration tool must preserve runtime-facing IDs or supply explicit aliases rather than silently rewriting save data, scene JSON, or code references. A resource's `data`/`script`/`asset` path must stay inside its table root after normalization, including symlink resolution on a filesystem writer. Paths are repository-relative, use `/`, and cannot traverse outside the project.

For a scene, indexed `id` must match the `SceneSerializer` scene `id`; for an object, indexed `id` or an explicit mapping must match its `PrefabRegistry` type. Cross-references name a resource by `(kind, id)`, never by a filesystem path, and must match the canonical ID casing. Scene data remains `SceneSerializer` v1 JSON; TileMap JSON remains importable. The index is discovery and build metadata, not a new scene or tilemap format. `data` is optional for code-backed objects: `content/objects/` is reserved for an editor-authored prefab format that needs its own schema and migration design. Detailed sprite-sheet, animation, audio, and UI data schemas likewise need their own implementation specs; their example paths here do not claim those formats already ship. Unknown future index versions fail with a clear migration message; upgrades are explicit and versioned.

### 3. One project operation path for tools

The CLI, visual editor, future sprite-sheet/animation/audio tools, and AI authoring workflows submit create, import, rename, move, and delete operations to the same project service. Tools must not write an individual resource and leave the index or generated code stale. The service validates the proposed complete result before changing files: canonical path, ID uniqueness, frame bounds and asset existence where applicable, reference integrity, and whether the target file is already owned by another resource.

The service stages the new index, resource files, and generated outputs, then applies them as one recoverable transaction. On failure it restores the previous consistent state and reports the affected operation; a crash-recovery marker or equivalent mechanism must allow the next command to finish or roll back an interrupted write. Rename/move keeps the stable ID and updates paths and generated imports. Delete is rejected while other resources reference the ID unless an explicit, reviewed cascade plan is supplied. Concurrent writes must detect an index revision change and ask the caller to rebase rather than overwrite another tool's work. Generated files in `src/generated/` are deterministic and marked as tool-owned; `check:project` detects manual edits or stale output.

The current editor is a standalone static browser page and cannot silently write a repository. An editor with a user-granted local-directory handle may apply the same validated operation through a browser adapter. Without such a handle it must export a complete operation bundle for the project CLI to apply, rather than downloading only one scene JSON and leaving registration work to the developer. Browser permissions and unsupported browsers require a clear fallback. The exact transport/transaction implementation is an open review point below; the consistency contract is fixed by this proposal.

### 4. Build, enforcement, and compatibility

The starter contains one call site for a generated `registerProject(game)` function; new resources update generated imports/registration and do not require reopening `MyGame.ts`. `Game.start()` invokes `onReady` on every run, including remounts, so `registerProject` may be called repeatedly on one game instance. It must reconcile with the **current** managers: leave an identical generated registration in place without recreating it, restore a missing generated registration after cleanup, and reject a same-kind/same-ID registration owned by different code or with incompatible metadata. It must never silently replace a user registration. A simple per-game “already registered” flag is insufficient when a scene or asset was removed between runs. Registration should validate the full generated set before making changes and avoid partial state on a conflict. Tests must cover two `start()` calls, unmount/remount, a removed-and-restored registration, and a conflicting ID with unchanged existing state.

The authoring index can generate an `AssetManifestLoader` input and `PrefabRegistry`/scene registration using existing public runtime APIs. It does not enter the published `maverick` runtime package as a filesystem dependency.

The starter includes `check:project`, and first-party managed games run it in CI before build. The checker rejects misplaced managed resources, duplicate IDs, missing files, broken references, and stale generated output with actionable file/ID diagnostics. Empty optional roots are allowed; namespaced subfolders are allowed only under their correct type root. A checked project should be buildable without editor intervention.

Existing runtime-only consumers keep their layout and public imports. Existing `create-maverick` projects continue to build; opting into editor/project checks requires an explicit migration. Circus may have a temporary migration mode for `src/main.js` and its current `assets/` root, but its completed migration must pass the strict checker. Migration is a previewable plan, never an automatic destructive move: it reports collisions and changed paths, preserves stable runtime IDs and saves, and verifies asset loading and SceneSerializer/TileMap round trips. The project format may need its own semver or schema version independent of the runtime package version.

## Alternatives considered

1. **Documentation-only folder convention:** Minimal tooling, but editors and AI workers still cannot reliably discover resources, prevent duplicate IDs, or update registrations. Rejected for managed projects.
2. **Per-scene folders containing every resource:** Convenient for small isolated scenes, but the same object/animation/sound becomes scattered or duplicated across scenes. Conflicts with the owner's discoverability requirement. Rejected.
3. **Runtime filesystem enforcement:** The browser runtime cannot see TypeScript source folders and would become coupled to an authoring layout. Rejected; the runtime remains framework and layout independent.
4. **A second scene format replacing `SceneSerializer`:** Creates migration and editor incompatibility for no demonstrated runtime benefit. Rejected; the index references existing scene data.
5. **Static editor downloads individual JSON files:** Preserves today's simple editor but leaves humans to update manifests, imports, and IDs manually. Retained only for standalone legacy use, not the managed-project workflow.

## Consequences and risks

Positive: one known place for each resource type; tool-generated registrations; easier OOP navigation and AI handoff; consistent IDs and resource references; first-party CI can detect layout drift. Costs: project service, index migrations, generated-code maintenance, transaction recovery, and editor browser-permission/fallback work. Strict checks can frustrate code-first consumers if applied outside the managed format, so only managed projects opt into this authoring contract. Scene-specific behavior may still be separated into namespaced files under the canonical type root.

Failure modes to test: case-only ID/path collisions on Windows, renamed files with stale imports, orphaned binary assets, interrupted multi-file saves, simultaneous editor/CLI edits, broken references after delete, unsupported index versions, legacy mixed-case IDs, repeated `onReady`/remount registration, conflicting runtime IDs, and browser editor without filesystem permission. No one may mark this ADR accepted or begin MAV-028/029/035 until the owner reviews these trade-offs.

## Owner review points before acceptance

1. Confirm `maverick.project.json` as the file name and the v1 index entry shape, especially whether `script`/`export` belong directly in resource entries or a separate code registration map. Decide whether editor-authored object/prefab data is in scope for the first release; it needs a separate detailed schema.
2. Confirm the stable ID syntax and legacy-ID migration rule. The proposed case-insensitive uniqueness is intentional for Windows and cross-platform projects.
3. Choose the browser editor write path: user-granted directory handle plus operation-bundle fallback, or operation-bundle-only for the first release. Both must use the same project validation rules.
4. Confirm the crash-recovery mechanism and whether a Node CLI service is the authoritative filesystem writer for all tools.
5. Confirm the temporary migration window for Circus/older starters and the versioning policy for future index schema changes.

On acceptance, MAV-028 owns the index/checker/starter implementation, MAV-029 owns editor scene/object integration, and MAV-035 owns media authoring. Each task must provide generated-project, checker failure, editor round-trip, packed-consumer, and browser evidence as appropriate.
