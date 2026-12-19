# ADR-0027 — Optional Three.js viewport

Accepted 2026-12-19 UTC for [3D-1](../SPEC-3D.md). The owner selected Three.js after the [3D-0 comparison](../benchmarks/3d-0.md).

## Context and decision

Preserve [ADR-0007](0007-webgl2-renderer-and-singleplayer-060.md) and every existing 2D import. Build a separate experimental ESM package, @maverick/render3d, with a dedicated caller-owned WebGL2 canvas and a Three.js 0.180.0 implementation. Keep the package private during evaluation. Publish no Three types in its contracts. Avatarium drives preview updates and Cinemo samples exact frame times. A game uses its existing update and draw hooks with a separate transparent HUD. The renderer owns GPU resources and context listeners. The host owns the clock, input, canvas layout and teardown.

## Alternatives and consequences

Extending GameViewport risks breaking canvas context selection. A custom shader lost material detail, and Babylon used more CPU in the measured trials. The optional package adds its own build and version policy. Target desktop WebGL2 with Edge as the first verification browser. Other browser and device claims require tests. Keep models, animation loading and production distribution for subsequent decisions. No 2D migration or scene schema change. Roll back by removing the optional host integration.
