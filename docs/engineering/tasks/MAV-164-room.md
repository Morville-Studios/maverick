# R13-23 and R13-24 · Painted Room checkpoints

## Local verification

Both installed 1.2.1 and the unmodified candidate rejected a single painted tile with the documented v1 error. The revised [simulation](../../../packages/render3d/src/room.ts) reuses existing controllers and [traffic](../../../packages/render3d/src/room-traffic.ts). The terrain extension records a segment, owner and planned steps. Search replay uses the original obstacle set. Release and grant frames follow the fixed actor order. See [consumer guidance](../../ROOM-SNAPSHOTS.md).

An isolated TypeScript build using the renderer tsconfig and the Node Room suite passed all 27 tests. [R13-23/24](../../../packages/render3d/test/room-checkpoint13.test.mjs) compare 600 ticks after JSON restore at active, waiting, retreat, released and incremental search states. Separate six-actor checks restored every third tick across 1,200 updates in both collision modes. No GPU or performance claim. Rerun the normal renderer suite and installed consumer checks at integration.

## Decision record · 29 December 2026

Owner authorized both [Room checks](../../SPEC-1.3.0.md). Runtime state belongs in Maverick. The editor only invokes the existing snapshot, validateSnapshot and restore methods. No UI, callback, renderer or asset changes.

The 1.2.1 Room API and working 1.3.0 candidate reject painted checkpoints in roomIdentity. The Room definition already holds every tile, deck, blocker and authored route. TerrainWalker3D holds interpolation progress. RoomTraffic owns reservations, pending moves and incremental searches. Reuse their existing deterministic grid, clearance and route functions. Restore on detached controllers and publish only after all actors validate. Preserve the exact existing v1 flat shape. Require a tagged terrain extension on previously unsupported painted checkpoints, with the collision setting and actor-bound progress. Older players reject these rooms. Roll back with a flat checkpoint or restart the painted room from its authored definition.

Both lockfiles and installations use MIT-licensed three 0.180.0 and TypeScript 5.8.3. The [registry](https://registry.npmjs.org/three/latest) and [maintainer release](https://github.com/mrdoob/three.js/releases/tag/r188) report three 0.188.0. Its [scene serialization](https://threejs.org/docs/pages/Object3D.html) cannot own Room simulation closures or deferred traffic plans. [Object cloning](https://github.com/mrdoob/three.js/issues/11132) and [scene reload](https://github.com/mrdoob/three.js/issues/30898) illustrate separate renderer concerns. An upgrade would require [renderer migration](https://github.com/mrdoob/three.js/wiki/Migration-Guide) without supplying this state. The [advisories page](https://github.com/mrdoob/three.js/security/advisories) listed none at review. No support window or independent security certification was established. Keep dependencies unchanged.

[Structured clone](https://html.spec.whatwg.org/multipage/structured-data.html#structuredserializeinternal) isolates incoming data but cannot persist live generator execution. [JSON](https://tc39.es/ecma262/multipage/structured-data.html#sec-json.stringify) already transports saved Room data across browsers and Node. Retain plain values and bounded reconstruction of pending searches. A binary codec would add migration and packaging work without resolving ownership. Replaying all prior inputs requires unbounded storage and behavior callbacks. No new library or speed claim. Validate equal output over 600 ticks, malformed data rejection before mutation, existing flat saves, and collision-mode isolation.

## Isolated verification

Renderer TypeScript compilation and 27 Room tests passed under .artifacts/room130. The 600-tick comparisons include mid-segment player movement, snapped bridge height, reservation priority, release, retreat and incremental detours. Repeated restoration of six actors every third tick matched uninterrupted simulation over 1,200 ticks with collisions enabled and disabled. Existing flat saves retain their format. Package and full-suite verification belong to the release run.
