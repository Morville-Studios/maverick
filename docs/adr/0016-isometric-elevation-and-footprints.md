# ADR-0016: Elevated isometric maps and explicit object footprints

- **Status:** Accepted — owner explicitly approved this ADR as drafted on 2026-12-08
- **Date:** 2026-12-08
- **Related:** [ADR-0009](0009-managed-project-format.md), [ADR-0010](0010-managed-scene-runtime-and-startup.md), [ADR-0012](0012-managed-maps-and-scene-attachment.md), [IDE AC-4](../SPEC-MAVERICK-IDE.md), [MAV-063](../engineering/tasks/MAV-063.md).

## Context

The accepted `maverick-map-v1` format stores flat orthogonal or 2:1 isometric ground cells, ordered tile layers and explicit walkability. A scene's `SceneSerializer` v1 data stores object positions in world pixels. The map draws before all objects; `depthSort` orders objects by `zIndex` then world Y. A packed two-orientation pilot and browser render pass, but the format cannot represent raised terrain, visible cliff faces, a grid-anchored multi-cell object, per-cell occupancy cutouts, or tall-art occlusion. Those are general 2.5D capabilities needed before a later Ekonomiya adoption pilot. This proposal defines Maverick's own coordinates and data contracts; it does not import Ekonomiya's renderer or editor format.

## Decision

1. **Version the opt-in authoring formats.** Project schema v5 adds `maverick-map-v2` and `maverick-object-v1` resources through an explicit, previewable v4→v5 upgrade. `maverick-map-v1` and existing script-only objects continue to load and build unchanged. Map v2 adds `elevationStepPixels` (positive integer), a row-major `elevationSteps` integer per map cell, and optional isometric cliff-face frame references. All legacy flat cells migrate to elevation zero only on explicit upgrade. SceneSerializer v2 adds optional grid placement while preserving import of v1 scene files through a versioned migration. The project checker validates every new field and cross-reference before a transaction writes files.
2. **Keep ground coordinates separate from artwork.** A cell `(col,row)` has a flat ground top vertex from today's `tileToWorld`. In an isometric map its raised top vertex is `(flat.x, flat.y - elevationSteps[row*columns+col] * elevationStepPixels)`. Orthogonal maps use the same vertical lift. A grid-placed object's ground anchor is the center of that raised cell: add `(0,tileHeight/2)` for isometric cells, or `(tileWidth/2,tileHeight/2)` for orthogonal cells. The authored sprite pivot aligns with this anchor; visual height never changes collision occupancy or its depth key. Existing free-positioned objects retain their world-pixel `pos` and are not silently snapped.
3. **Represent footprints as object data, not inferred sprite bounds.** A managed object definition may declare a stable set of integer cell offsets from anchor `(0,0)`, each with explicit solid/interaction flags. An instance's grid placement names integer `col,row` and quarter-turn rotation `0..3`. Quarter-turn transforms are deterministic: clockwise `(dx,dy) → (-dy,dx)` in map grid axes, repeated per turn. The instance anchor and occupied cells must remain inside its attached map unless an explicit allow-outside flag is added in a later version. Empty cells in a footprint are passable cutouts. The object script still owns rules; footprint data supplies occupancy and editor overlays. Arbitrary sprite `rotation` does not rotate occupancy and produces a checker diagnostic when combined with a grid footprint. `isWalkable` remains a terrain query; a separate occupancy query combines terrain and object footprints without silently changing existing movement physics.
4. **Define raised picking and depth order.** Pointer coordinates pass through `Camera2D.screenToWorld` first. `pickTopCell` tests visible raised diamond tops that contain the world point and returns the frontmost candidate by the same documented draw order, with a stable `(row,col)` tie-break. Exact shared edges retain the current inverse-floor ownership when elevations are equal. A point covered by a visible cliff face reports the face/cell separately from its top, so an editor never paints a hidden flat cell by accident. Ground tiles may retain chunk caching; raised tops and cliff faces enter a stable world-depth pass with grid-placed actors. Draw keys use each item's ground anchor Y, then explicit layer rank, then stable resource/instance ID. Tall art extends upward from that key and can be occluded by later items; optional roof/foreground layers draw in a named final pass. No game rule depends on draw order.
5. **Author and verify the same data.** Map Studio edits elevation steps, top and cliff-face frames, layer pass, and per-cell walkability. Object/Scene Studio edits footprint cells, rotation, instance anchor and visual height while showing ground footprint separately from art. The inspector displays projected world and screen coordinates. All edits remain checked operation bundles under ADR-0009 until a browser writer can satisfy the same transaction contract. Browser preview uses the runtime renderer, picker and occupancy query rather than a second projection implementation.

## Required implementation order and proof

1. Add explicit v4→v5 preview/apply migration and checker fixtures. Preserve a v4 project byte-for-byte until apply; v1–v4 projects and SceneSerializer v1 remain importable. Reject unknown future versions and invalid elevation/footprint files without partial writes.
2. Implement pure raised projection, inverse candidate picking, quarter-turn occupancy and depth-key functions with round trips, shared edges, negative coordinates, adjacent height differences and overlapping raised tops. Fix expected results before rendering code.
3. Add runtime top/face drawing, occupancy queries and deterministic object/occluder ordering. Test camera pan/zoom, scene switching, repeated registration and disposal. Measure a representative map against the current flat-map baseline before selecting chunk invalidation or a new spatial index.
4. Add editor controls and packed browser pilots: two elevation levels, cliff faces, a 2×2 footprint with a cutout and quarter-turn, a tall object behind/in front of another, terrain and occupancy walkability, and world/screen picking. Reopen/build/relative URL output must match the editor. Circus, Kung Fu, existing map imports and code-first consumers retain behavior.

## Alternatives considered

| Alternative | Reason rejected for this proposal |
| --- | --- |
| Add optional elevation and footprint fields to `maverick-map-v1` or SceneSerializer v1 | Old copied project tools would interpret the same version differently or ignore new collision meaning. |
| Infer occupancy and depth from transparent sprite pixels or art bounds | Animation and tall art would change game movement and ordering unpredictably. |
| Store footprint only in arbitrary `state` or scene metadata | The checker and editor could not validate or share one contract. |
| Adopt Ekonomiya's map/object studio records | Couples a general engine to one game's assumptions and violates Maverick's accepted ownership model. |
| Add physics boxes for every raised or occupied cell automatically | Changes current collision behavior and performance without a movement contract. |

## Consequences and approval boundary

The owner approved this contract on 2026-12-08 as the AC-4 implementation direction. Project v5, map v2, object data and SceneSerializer v2 add migration work, projection/depth tests, rendering performance risk and new editor controls. Existing v1 ground maps and free-positioned scene objects remain supported.
