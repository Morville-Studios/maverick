# ADR-0009: Managed project format and canonical resource locations

- **Status:** Accepted — owner decisions recorded 2026-11-29
- **Date:** 2026-11-29
- **Related:** [Circus workflow specification](../SPEC-CIRCUS-ENGINE-WORKFLOW.md), [ADR-0002](0002-scene-and-entity-model.md), [ADR-0008](0008-visual-editor-and-070-platform.md), [MAV-027](../engineering/tasks/MAV-027.md)

## Context

Maverick's runtime already has `Scene`, `GameElement`, `PrefabRegistry`, `SceneSerializer` v1, `TileMap`, asset managers, and `AnimationPlayer`. The current `create-maverick` starter generates one `src/main.ts`. The standalone visual editor edits `SceneSerializer` JSON in memory and has no project-wide resource index. Circus demonstrates that a real game needs separate ownership for scenes, objects, animation definitions, media, UI, and shared systems. Allowing each scene to invent its own object/media folders makes resources hard for humans and tools to find and register.

This ADR defines an **authoring project format**. It does not change the browser runtime's module loading, `SceneSerializer` v1 payload, or the ability of existing code-first consumers to import `maverick` from any folder layout. The owner asked for a familiar OOP structure enforced for games managed by Maverick's developer tools. Editor implementation is deferred; the starter, project service, and Circus migration must keep project files and operations compatible with a future visual editor so creators can use tools instead of editing registration code.

## Decision

### 1. One visible source tree for managed games

`create-maverick`, the future editor, CLI, and AI authoring tools use the same type-first tree under `src/content/`. A resource's script, data, and media live together under its type directory; there is no `content/` root, `public/assets/` root, or editor-to-filesystem path mapping. A scene-specific resource remains in its type directory, for example `src/content/objects/stage-one/FireHoop.ts`; `src/content/scenes/stage-one/objects/` is invalid.

```text
my-game/
  maverick.project.json       # indexed IDs and exact source paths
  index.html                  # development entry, transformed for distribution
  src/
    main.ts                   # mount/bootstrap
    game/MyGame.ts            # global composition
    content/
      scenes/                 # scene classes and scene/level data
      objects/                # object classes and prefab data
      systems/                # shared game rules
      spritesheets/           # images and frame metadata
      animations/             # clips and optional controllers
      audio/                  # sound/music files, cue data, optional behaviors
      fonts/                  # font files and optional metadata
      ui/                     # UI classes and authored layouts
    generated/                # tool-owned registrations
  tests/unit/
  tests/browser/
  dist/                       # generated web distribution, never authored
```

Optional categories may be empty. Namespaced subdirectories are allowed inside a type directory. The editor shows these same paths; resource kind determines which type directory is valid but never remaps an authored file into a separate code/data/asset tree. Tests and generated files have their own roots because they are not authored game resources.

`src/main.ts` mounts the game; `src/game/MyGame.ts` composes global services and calls one generated registration function from `onReady`. That hook can run again after `start()` or remount, so registration must be idempotent for the same `Game` instance. Scenes coordinate composition and lifecycle. Objects own per-object state/behavior, systems own rules shared across scenes, and UI classes own presentation. The checker enforces locations and references; code review and tests enforce class responsibilities.

### 2. One versioned project index

A managed project has one root-level `maverick.project.json`. Version 1 is an authoring index with `schemaVersion: 1`, a stable `projectId`, and a `resources` array. Each entry has `kind`, stable `id`, and applicable relative `data`, `script`, `export`, and `asset` fields directly in that entry; there is no separate code registration map. Fields apply only where needed. Allowed kinds are `scene`, `object`, `spritesheet`, `animation`, `sound`, `font`, and `ui`; systems are ordinary source code, not editor-managed resource instances. The index points to detailed resource files and does not duplicate their contents. Editor-authored object/prefab data is deferred until a separate schema is designed; code-backed objects can be indexed in v1.

Version 1 entry shape (the detailed data-file schemas remain separate work):

```json
{
  "schemaVersion": 1,
  "projectId": "circus",
  "resources": [
    { "kind": "scene", "id": "stage1", "data": "src/content/scenes/stage1.scene.json", "script": "src/content/scenes/Stage1Scene.ts", "export": "Stage1Scene" },
    { "kind": "object", "id": "charlie", "script": "src/content/objects/Charlie.ts", "export": "Charlie" },
    { "kind": "spritesheet", "id": "performer", "data": "src/content/spritesheets/performer.json", "asset": "src/content/spritesheets/performer.png" },
    { "kind": "animation", "id": "lion-run", "data": "src/content/animations/lion-run.json" },
    { "kind": "sound", "id": "jump", "data": "src/content/audio/jump.json", "asset": "src/content/audio/jump.wav" }
  ]
}
```

New IDs should use lower-case ASCII letters, digits, and hyphens, beginning with a letter. Uniqueness is checked **case-insensitively within each kind** to avoid cross-platform collisions. The pair `(kind, id)` is the stable reference key; renaming a file or display name does not change it. Existing runtime IDs such as Circus's mixed-case image IDs must remain usable during migration. The migration tool must preserve runtime-facing IDs or supply explicit aliases rather than silently rewriting save data, scene JSON, or code references. A resource's `data`/`script`/`asset` path must stay inside its single `src/content/<type>/` root after normalization, including symlink resolution on a filesystem writer. Paths are repository-relative, use `/`, and cannot traverse outside the project. Each path names the actual source file shown in the editor, not a path inferred by a separate mapping rule.

For a scene, indexed `id` must match the `SceneSerializer` scene `id`; for an object, indexed `id` or an explicit mapping must match its `PrefabRegistry` type. Cross-references name a resource by `(kind, id)`, never by a filesystem path, and must match the canonical ID casing. Scene data remains `SceneSerializer` v1 JSON; TileMap JSON remains importable. The index is discovery and build metadata, not a new scene or tilemap format. `data` is optional for code-backed objects: editor-authored prefab data under `src/content/objects/` needs its own schema and migration design. Detailed sprite-sheet, animation, audio, and UI data schemas likewise need their own implementation specs; their example paths here do not claim those formats already ship. Unknown future index versions fail with a clear migration message; upgrades are explicit and versioned.

### 3. One project operation path for tools

The CLI, visual editor, future sprite-sheet/animation/audio tools, and AI authoring workflows submit create, import, rename, move, and delete operations to the same project service. Tools must not write an individual resource and leave the index or generated code stale. The service validates the proposed complete result before changing files: canonical path, ID uniqueness, frame bounds and asset existence where applicable, reference integrity, and whether the target file is already owned by another resource.

The Node CLI is the first filesystem writer and the reference implementation of the project service. It validates a complete operation, obtains a project lock, records the expected index revision, and writes a recovery journal containing the operation, affected paths, prior-file backups, and target hashes. It stages new files on the same filesystem, replaces each target atomically where supported, and commits by writing the new index last. On the next invocation, an incomplete journal is recovered before any new operation: restore the backups and prior index, or finish a fully staged transaction if that result can be verified; never continue from a partial project. The journal is removed only after validation of the final state. Recovery must be repeatable after another interruption. A concurrent writer must fail on a changed index revision, not overwrite it. Rename/move keeps the stable ID and updates paths and generated imports. Delete is rejected while other resources reference the ID unless an explicit, reviewed cascade plan is supplied. Generated files in `src/generated/` are deterministic and marked as tool-owned; `check:project` detects manual edits or stale output.

The current editor is a standalone static browser page and cannot silently write a repository. Future editor work must support **both** a user-granted local-directory handle and export of a complete operation bundle for the Node CLI. The browser handle adapter must use the same operation schema, validation rules, revision check, recovery journal, and post-write verification as the CLI; if a browser cannot provide the required safe write/recovery behavior, it must offer the operation-bundle path instead of attempting a weaker direct write. The Node CLI remains authoritative for CLI, AI, and imported operation bundles; the browser adapter is an additional writer only when it can uphold the same transaction contract. Editor UI and browser adapter implementation are deferred, but v1 file formats and the project service must not assume that humans will hand-edit source registration sites.

### 4. Build, enforcement, and compatibility

The starter contains one call site for a generated `registerProject(game)` function; new resources update generated imports/registration and do not require reopening `MyGame.ts`. `Game.start()` invokes `onReady` on every run, including remounts, so `registerProject` may be called repeatedly on one game instance. It must reconcile with the **current** managers: leave an identical generated registration in place without recreating it, restore a missing generated registration after cleanup, and reject a same-kind/same-ID registration owned by different code or with incompatible metadata. It must never silently replace a user registration. A simple per-game “already registered” flag is insufficient when a scene or asset was removed between runs. Registration should validate the full generated set before making changes and avoid partial state on a conflict. Tests must cover two `start()` calls, unmount/remount, a removed-and-restored registration, and a conflicting ID with unchanged existing state.

The authoring index can generate an `AssetManifestLoader` input and `PrefabRegistry`/scene registration using existing public runtime APIs. It does not enter the published `maverick` runtime package as a filesystem dependency.

The game build takes root `index.html` and `src/main.ts` as entries, bundles game code and the engine dependency, processes referenced files from `src/content/`, and emits a self-contained web distribution in ignored `dist/`: `index.html`, JavaScript, CSS if used, and emitted media/font files. The build rewrites asset references to emitted URLs and supports serving the distribution from a relative base path. No gameplay code or editor metadata may assume that source paths are public URLs or that `/public/assets/` exists. `check:project` and the build fail on an unreferenced or missing indexed media file rather than silently losing it. The concrete bundler and output asset naming belong to MAV-028; `dist/` layout is build output, not another authoring layout. This web distribution is distinct from the independently published `maverick` engine npm package.

The starter includes `check:project`, and first-party managed games run it in CI before build. The checker rejects misplaced managed resources, duplicate IDs, missing files, broken references, and stale generated output with actionable file/ID diagnostics. Empty optional roots are allowed; namespaced subfolders are allowed only under their correct type root. A checked project should be buildable without editor intervention.

Existing runtime-only consumers keep their layout and public imports. Existing `create-maverick` projects continue to build; opting into managed-project checks requires an explicit migration. There is no permissive mode in the final checker and no time-limited window in which old code-first projects stop working. A separate `migrate:project` command previews the move from a legacy starter or Circus's current `src/main.js` and `assets/` paths, then applies it only on explicit request; the result must put authored resources under `src/content/` and pass the strict checker. Migration reports collisions and changed paths, preserves stable runtime IDs and saves, and verifies asset loading, emitted distribution URLs, and SceneSerializer/TileMap round trips. Circus must complete this migration before MAV-030 is verified.

Project `schemaVersion` is independent of the engine npm package version. Writers accept only the current schema; an older schema opens read-only with an explicit `migrate:project` path, and a newer unknown schema fails without writing. Each released schema transition gets a sequential, tested, previewable migration; upgrades never happen silently during build or editor open. The toolchain retains migrations from every released managed-project schema, so older starters have a supported opt-in path without making the strict current checker permissive.

## Alternatives considered

1. **Documentation-only folder convention:** Minimal tooling, but editors and AI workers still cannot reliably discover resources, prevent duplicate IDs, or update registrations. Rejected for managed projects.
2. **Per-scene folders containing every resource:** Convenient for small isolated scenes, but the same object/animation/sound becomes scattered or duplicated across scenes. Conflicts with the owner's discoverability requirement. Rejected.
3. **Runtime filesystem enforcement:** The browser runtime cannot see TypeScript source folders and would become coupled to an authoring layout. Rejected; the runtime remains framework and layout independent.
4. **A second scene format replacing `SceneSerializer`:** Creates migration and editor incompatibility for no demonstrated runtime benefit. Rejected; the index references existing scene data.
5. **Static editor downloads individual JSON files:** Preserves today's simple editor but leaves humans to update manifests, imports, and IDs manually. Retained only for standalone legacy use, not the managed-project workflow.

## Consequences and risks

Positive: one visible source tree with code, data, and media together for each resource type; tool-generated registrations; easier OOP navigation and AI handoff; consistent IDs and resource references; first-party CI can detect layout drift. Costs: project service, index migrations, build-time asset processing, generated-code maintenance, transaction recovery, and editor browser-permission/fallback work. Strict checks can frustrate code-first consumers if applied outside the managed format, so only managed projects opt into this authoring contract. Scene-specific behavior may still be separated into namespaced files under the canonical type root.

Failure modes to test: case-only ID/path collisions on Windows, renamed files with stale imports, orphaned binary assets, interrupted multi-file saves and recovery interrupted again, simultaneous editor/CLI edits, broken references after delete, unsupported index versions, legacy mixed-case IDs, repeated `onReady`/remount registration, conflicting runtime IDs, and browser editor without filesystem permission.

## Owner decisions and implementation sequence

On 2026-11-29, the owner confirmed the file name and direct resource entry shape, the proposed ID and legacy migration rules, and both browser editor write paths. The owner delegated the recovery and versioning choices recorded above. The first implementation slice is MAV-028's index, project service, starter, checker, and web build, followed by MAV-030's Circus migration and runnable browser distribution. MAV-029 and MAV-035 editor work is deferred. Circus must demonstrate the layout and build contract now; future editor tools must be able to create and maintain the same project without requiring users to edit registration code directly.
