# ADR-0006: Collision Layers, Lifecycle Events, and Spatial Hash

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

`CollisionSets.collidesWithElement` previously offered only a manual pairwise O(N²) boolean query with no layers/masks, no enter/stay/exit lifecycle events, and no spatial queries.

## Decision

1. **Bitmask Layers and Masks (`CollisionSets`)**:
   - Add `layer: number` (default `1`) and `mask: number` (default `0xFFFFFFFF`) to `CollisionSets`. Two sets can interact only when `(a.layer & b.mask) !== 0 && (b.layer & a.mask) !== 0`.
2. **Lifecycle Events and Spatial Hash (`src/CollisionSystem.ts`)**:
   - `SpatialHash` buckets active `GameElement` AABBs into uniform grid cells (`cellSize`, default `64`) for fast broad-phase candidate lookup.
   - `CollisionSystem.step(elements)` tracks active overlapping pairs across fixed simulation steps and dispatches `onCollisionEnter`, `onCollisionStay`, and `onCollisionExit` callbacks.
   - `CollisionSystem` also provides `queryPoint`, `queryRect`, and `raycast` queries filtered by bitmask.

## Consequences

- Action and RPG games (*Bocarena*, *Justice Man*, *Path to Odamyrus*) gain scalable collision events, layer filtering (e.g. player vs. enemy vs. wall), and raycast/area queries while keeping manual `collidesWithElement` backward compatible.
