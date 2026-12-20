# ADR-0032 · Data-driven collisions and layered presentation

**Proposed · 2026-12-20.** Extends [scene management](0002-scene-and-entity-model.md), [optional viewport](0027-optional-render3d.md) and [shared runtime proposal](0031-shared-character-runtime.md). See [acceptance criteria](../SPEC-PHYSICS-LAYERS.md).

## Context

A character has reusable anatomy, a game has rules and a scene has forces. Recomputing these from visible triangles, screen pixels or UI state ties gameplay to graphics settings. Likewise, pausing the entire clock also pauses menus. A fixed canvas per menu would grow resource usage with presentation depth.

## Proposed decision

Use immutable local shape data and selectable profiles with per-instance state. Keep gameplay decisions in hosts. Maintain independent 2D and 3D world units. Rendering and UI observe fixed-tick state. Each physical effect and each advancing world has one owner.

**Owner direction for the next implementation** — Extend the existing `SceneManager` for layered scenes. Use Three.js for 2D, isometric and 3D rendering on one visible canvas per game view. Keep caller-owned mounts and public 2D entry points. Associate active, visible and input state independently with each scene. Suspend a world while a modal continues updating on the same host clock. See the [implementation gates](../SPEC-PHYSICS-LAYERS.md#layered-viewport-contract).

## Alternatives, consequences and migration

A parallel scene registry duplicates lifecycle and focus ownership. Stacking HTML canvases complicates resize, input and capture. Use ordered passes on one renderer. ADR-0027 describes the original experimental route. Retain ADR-0007 compatibility for existing consumers until verified parity. A native 2D context and WebGL cannot share a canvas. Isolate legacy callbacks or preserve the old project mode while blocked. Keep 2D simulation independent of 3D packages and measure the rendering dependency cost.

Adapters can map old element-local collision data into the new contract. Preserve one-way and slope behavior. Optional descriptors never invalidate a legacy asset merely by being absent. Reject invalid required features explicitly. Roll back by disabling the adapter and restoring the prior consumer package. Final schema, packaging and versioning require implementation review.
