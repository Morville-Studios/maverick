---
name: collision-and-movement
description: Modify collision boxes, movement rules, overlap queries and spatial logic.
---

# Collision And Movement

## Procedure

Inspect CollisionBox and CollisionSets before changes. Define units, bounds, edge-touch policy and coordinate space. Separate logical collision from visual sprite dimensions. Test touching edges, zero sizes, negative positions, symmetry and movement at large delta where relevant. Do not silently change existing public semantics.

## Definition of done

Boundary regression tests and compatibility notes.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
