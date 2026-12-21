# ADR-0034 - Managed startup and scene loading

**Accepted, 2026-12-21.** Owner approved ADR-0034 for MAV-117. See [loading specification](../SPEC-LOADING.md) and [existing scene contract](0002-scene-and-entity-model.md).

## Context

The synchronous start and switch paths are relied on by existing game code. A splash tied to an ordinary scene would need a running game, risk triggering timers and depend on assets that may still be unavailable. An asynchronous constructor cannot expose a usable cancellation and retry lifecycle to the caller.

## Decision

Add an engine-owned loading coordinator independent of presentation. A browser presenter mounts in the launch document or game container and hands off the original splash timestamp to the engine. A host can supply an equivalent presenter or observe snapshots in tests. The optional viewport contributes preparation work without importing Three into core.

Provisional entry points are Game.launch(initialSceneId) and SceneManager.loadTo(id, game, options). Each returns a request handle with a readiness promise, cancellation and snapshot subscription. Resolve after the prepared first frame is presented. Reject with a typed cancellation or failure, including the stage and asset ID where applicable. Retry returns a new handle. Game and Scene expose optional onPreload(batch) declarations. Keep simulation methods synchronous. Share in-flight operations and keep separate ownership leases for game, current scene and incoming scene.

On a managed game route transitions and layers through the coordinator. Reject synchronous bypass of an unprepared target with a diagnostic. Preserve existing transition ordering. Hold the old scene through preparation, commit the lifecycle once, then draw a covered first frame before revealing. If failure follows outgoing exit, offer restart. A dedicated transition clock must complete fades while gameplay is gated.

## Alternatives and consequences

Keeping per-game loaders duplicates failure handling across exports. Making start or switchTo always async changes existing return values and timing. A fixed delay alone can hide a missing asset. The proposed additive route preserves old programs and costs two supported paths plus temporary overlap in memory. Reference counting, load budgets and interruption tests are required.

## Migration

New project templates and IDE game exports use managed launch by default. Existing games retain synchronous start and switchTo until migrated together. Move registrations needed before onReady to setup, move asset I/O to preload declarations and use loaded handles in onReady and onEnter. Preserve direct viewport clients and unit tests. No change to the published package in this proposal.
