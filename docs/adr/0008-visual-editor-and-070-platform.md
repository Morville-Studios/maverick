# ADR-0008: Standalone Visual Scene Editor (`tools/editor/`) and `0.7.0` Platform Capabilities

Status: Accepted (2026-11-28)

## Context
Maverick `0.6.0` provides a complete zero-dependency singleplayer runtime (WebGL2 sprite batching, 2D lighting, i18n, typewriter dialog, AABB `KinematicBody`, Tiled/LDtk importers, and `create-maverick`). To close the remaining gap with Godot 2D and Phaser, Maverick `0.7.0` needs a visual level/scene editor (`P2.3`), richer platformer physics (one-way platforms, slopes, circle colliders), WebGL2 post-processing, and automated Playwright browser E2E checks in CI.

## Decision
1. **Standalone static Visual Editor (`tools/editor/`):** Build the Scene & TileMap Editor as a zero-dependency static web application in `tools/editor/` (not bundled into `dist/`), preserving Maverick's ~230 KB runtime footprint. It consumes and emits `SceneSerializer` v1 JSON and `TileMap` JSON and embeds a live Maverick `<canvas>` Play/Stop preview.
2. **One-Way Platforms, Slopes & Circle Colliders:** Extend `CollisionSets` / `CollisionSystem` / `KinematicBody` with `oneWay` top-only platforms, slope separation, and circle-vs-AABB / circle-vs-circle overlap without breaking existing AABB consumers.
3. **WebGL2 Post-Processing:** Add an optional offscreen-framebuffer post-processing pass to `WebGL2Renderer` (vignette, bloom/glow, screen tint).
4. **Playwright E2E CI Gate:** Add headless Chromium E2E tests in `.github/workflows/ci.yml` covering `docs/tutorial/` and `tools/editor/` with zero console/page errors.

## Consequences
- `maverick` runtime package stays lean and dependency-free.
- `SceneSerializer` remains the single canonical level format shared between runtime code and the visual editor.
