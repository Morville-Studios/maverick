# ADR-0012: Managed tile maps and scene attachment

- **Status:** Accepted — owner approved on 2026-12-03 with “proceed”
- **Date:** 2026-12-03
- **Related:** [ADR-0009](0009-managed-project-format.md), [ADR-0010](0010-managed-scene-runtime-and-startup.md), [ADR-0011](0011-sprite-frames-and-collision-regions.md), [Maverick IDE spec](../SPEC-MAVERICK-IDE.md), [MAV-048](../engineering/tasks/MAV-048.md).

## Context and observed behavior

`TileMap` already stores row-major orthogonal or isometric tile layers, maps tile IDs to registered sprite IDs, draws through `GameViewport`, and imports a subset of Tiled and LDtk JSON. Its isometric grid position `(0,0)` is the top vertex of a diamond; drawing subtracts half the tile width so the image is centered on that vertex. `worldToTile` floors the inverse projection. It has no authored origin, managed resource schema, scene attachment, or export of its layers. `isWalkable` needs caller-supplied solid tile IDs and treats an out-of-bounds empty result as walkable. The current scene editor paints a fixed private `tileData` array; opening or saving a managed scene serializes only `SceneSerializer` elements. A creator can paint a preview and lose those tiles on reopen or build.

ADR-0009 lists the permitted index kinds and type roots, but includes no `map` kind or `src/content/maps/`. ADR-0010 makes scene JSON authoritative for placed objects and keeps `SceneSerializer` v1. The next IDE slice needs a map resource and scene reference without putting tile cells in scene metadata, copying an unrelated game's format, or silently changing v1 scene data.

## Proposed decision

1. **Add a versioned map resource through an explicit index upgrade.** Project schema v3 adds index kind `map`, whose `data` must stay under `src/content/maps/` and whose opt-in `format` is `maverick-map-v1`. An indexed scene may have one `mapId` referring to an indexed managed map. This amends ADR-0009's kind/root list. Existing v1 and v2 projects keep their current checker and build path; `upgrade:project preview|apply` for v2 to v3 updates the index and generated code through the existing lock, file preconditions, journal, and recovery. The known generated starter needs no hand edit to `MyGame.ts`. New starters may use v3 only after the upgrade and old-project tests pass. A v2 tool must reject v3 with an upgrade/tool-version diagnostic rather than misread it.
2. **Keep one map JSON authoritative for cells.** A v1 map data file declares `schemaVersion: 1`, matching stable `id`, `orientation`, positive integer `columns/rows/tileWidth/tileHeight`, finite world-pixel `origin: {x,y}`, a tile palette, and ordered layers. Isometric ground maps require a 2:1 tile width-to-height ratio in this slice. Palette entries have stable lowercase tile IDs, a runtime sprite ID, and `solid: boolean`; an empty cell is `null` (import may normalize `0` to `null`). A layer has a stable ID, `visible`, `alpha` in `0..1`, `collisionEnabled`, and exactly `columns * rows` row-major tile IDs or nulls. Layer order is draw order, with ground layers rendered before scene elements. Palette references to opt-in managed frames are checked as `${sheetId}/${frameId}`; code-owned legacy sprite IDs retain the same unresolved-at-build compatibility rule as scene sprites. The map file owns tile cells; the scene data file owns object instances.
3. **Hydrate before registering scenes.** Generated registration imports map JSON, constructs a fresh `ManagedTileMap` (name may vary without changing behavior) for each scene `mapId`, and attaches it to a new scene candidate before adding any scene to `SceneManager`. `Scene.Map` exposes the attached map to game code; base `Scene.onDraw` draws ground layers before elements. Scripted scenes that override `onDraw` explicitly call `super.onDraw` to use that default order. The map wrapper contains a `TileMap`, tile definitions, and a `isWalkable(col,row)` query that returns false outside map bounds or when any collision-enabled layer has a solid tile there. This is a query for game movement and pathfinding, not automatic `CollisionSystem` solids. Scene switching owns map visibility and cache lifetime; repeated `onReady` does not append duplicate maps or replace a running scene. Existing code-created `TileMap` and script-only scenes remain unchanged.
4. **Define one coordinate rule used by editor and runtime.** Orthogonal `origin` is the top-left of cell `(0,0)`. Isometric `origin` is the top vertex of cell `(0,0)`; its image bounds are `origin.x - tileWidth/2` through `origin.x + tileWidth/2`, and `origin.y` through `origin.y + tileHeight`. `tileToWorld` and `worldToTile` add/subtract origin around the existing projection. An exact shared edge belongs to the cell selected by the existing inverse `Math.floor` rule; tests pin positive and negative edge cases. Screen input is converted through `Camera2D.screenToWorld` before map picking. A map palette frame in this first slice must draw as a top-left anchored tile and match the configured tile image size after render scale; tall art and separate ground footprints require a later contract. Camera pan/zoom/rotation changes screen-to-world conversion, not tile coordinates.
5. **Use Maverick's transaction and editor workflow.** A Map Studio in `tools/editor/`, mirrored into generated projects and the public tutorial, opens the same managed folder and exports v2 operation bundles. It creates an orthogonal or isometric map, selects managed sprite frames for a palette, paints/erases/fills cells, edits layer order/visibility/collision, and shows the exact map path and unsaved state. The scene editor can attach a map by stable ID and place existing indexed object instances at world positions using map-cell snap. Map Studio and scene attachment save through the shared project service; no editor-only tile array is treated as persisted content. Preview uses the generated game's `Scene.Map` and real sprite registrations after applying a bundle. Invalid IDs, dimensions, palette/frame references, cell counts, stale hashes, or deleted referenced maps fail before writing. Removing a map used by a scene requires an explicit detach or reviewed cascade bundle.
6. **Keep imports and larger 2.5D work separately scoped.** Existing `TileMap.fromTiled()` and `fromLDtk()` remain available for code-first games. A later import slice may convert only the supported subset into managed map data and preserve the original file; it must diagnose unsupported object layers, transforms, chunks, and elevation rather than silently flattening them. This first map contract does not promise elevation, cliff faces, tall-art occlusion, terrain autotiling, multi-cell rotated object footprints, or physical tile colliders. Those are required by the broader IDE goal and get separate ADR/task gates before Ekonomiya migration.

## Example map data

```json
{
  "schemaVersion": 1,
  "id": "courtyard",
  "orientation": "isometric",
  "columns": 3,
  "rows": 2,
  "tileWidth": 64,
  "tileHeight": 32,
  "origin": { "x": 160, "y": 16 },
  "palette": [
    { "id": "grass", "sprite": "terrain/grass", "solid": false },
    { "id": "stone", "sprite": "terrain/stone", "solid": true }
  ],
  "layers": [
    { "id": "ground", "visible": true, "alpha": 1, "collisionEnabled": false,
      "data": ["grass", "grass", "grass", "grass", "grass", "grass"] },
    { "id": "walls", "visible": true, "alpha": 1, "collisionEnabled": true,
      "data": [null, "stone", null, null, null, null] }
  ]
}
```

## Compatibility, migration, and errors

- `SceneSerializer` v1 keeps its payload and remains usable without a map. The scene index's optional `mapId` is the association; no duplicate map cells appear in scene JSON. Existing runtime-only consumers and manual `TileMap` constructors do not need a managed index.
- The v2-to-v3 upgrade is previewable and explicit. It preserves resource IDs and file bytes, except deterministic generated registration and the index version. New `map` entries cannot be applied to a v2 project without upgrading its tool and index first.
- Map validation reports `map:<id>`, source path, and offending layer/cell or palette entry. Generated registration prechecks scene/map ownership and rolls back only new registrations on synchronous failure. As with managed sprites, image decode/load failures surface during preview or `preload` after static validation.
- `Scene.Map.isWalkable` does not move actors, attach `CollisionBox` instances, or infer damage. Game rules decide how to use it. The editor must label this accurately so a painted wall is not mistaken for an automatic physics body.

## Alternatives considered

| Alternative | Reason not selected |
| --- | --- |
| Store map cells in `SceneSerializer` v1 `metadata` | Makes unvalidated arbitrary metadata a second map format and duplicates large data when scenes share a map. |
| Treat a map as a scene or object resource in project schema v2 | Violates existing kind semantics and its checker; generated factories would be wrong. |
| Add `map` to v2 without an upgrade | Old copied project tools reject the kind, while the same schema version would mean different accepted files. |
| Keep the editor's private tile array and export JSON separately | Reopen and runtime build can disagree with what the creator painted. |
| Automatically create physics boxes for every solid tile | Changes `CollisionSystem` load and movement semantics before a tile-physics contract and performance measurement. |

## Acceptance evidence before marking the slice verified

1. Upgrade preview/apply preserves a v2 sample project and its resources; new v3 project creates two ground layers, saves/reopens, attaches a map to a scene, and builds from a relative base path without editing generated code.
2. Orthogonal and 2:1 isometric projection round trips with nonzero origin; shared edges, negative coordinates, camera pan/zoom/rotation, and map bounds agree between editor picking and runtime. Solid-tile walkability is deterministic across collision-enabled layers.
3. Invalid palette/frame ID, unknown scene `mapId`, malformed layer length, non-finite origin, duplicate IDs, missing file, stale bundle, and deleting a referenced map leave all project files and generated output unchanged.
4. Browser smoke shows authored ground layers and an indexed scene object at its saved world position, with accurate walkability queries and scene-switch cleanup. Existing manual `TileMap`, Tiled/LDtk imports, SceneSerializer v1, Circus, Kung Fu, and packed consumers still pass typecheck/tests/build.

## Approval boundary

This decision amends the accepted project-kind list, adds project schema v3 and a public scene/map contract. The owner approved this first slice on 2026-12-03; elevation, footprints, automatic tile physics, and Ekonomiya migration remain separate work.
