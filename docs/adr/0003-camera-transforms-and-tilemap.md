# ADR-0003: Camera2D, Element Transforms, Sprite Animation, and TileMap

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

`0.4.0` Workstream A requires world-space camera control (`Camera2D`), element transform properties (`rotation`, `flipX`, `flipY`, `alpha`, and parent-relative world positioning), frame-based sprite animation (`AnimationPlayer`), and orthogonal/isometric tilemaps (`TileMap`) with chunk caching.

## Decision

1. **`Camera2D` (`src/Camera2D.ts`)**:
   - Represents a 2D camera centered at `(x, y)` in world space with `zoom` (default `1`), `rotation` (radians, default `0`), optional world `bounds`, `followTarget`, `followLerp`, and `shake(intensity, durationSeconds)`.
   - `GameViewport.beginCamera(camera)` / `endCamera()` pushes/pops the camera transform on top of the DPR transform, keeping UI or screen-space overlays outside `beginCamera`/`endCamera` unaffected.
2. **Element Transforms & Parent Hierarchy**:
   - `GameElementConfig` gains `rotation` (radians), `flipX`, `flipY`, and `alpha` (`0..1`).
   - `GameElementManager.getWorldPosition(element)` resolves `parent` chains iteratively with cycle detection (throwing on cycles).
   - `GameViewport.drawElement` applies `translate`, `rotate`, `scale(flipX ? -1 : 1, flipY ? -1 : 1)`, and `globalAlpha` inside `ctx.save()` / `ctx.restore()`.
3. **Sprite Animation (`src/SpriteAnimation.ts`)**:
   - `AnimationPlayer` manages named `AnimationClip` definitions (`frames: string[]`, `fps`, `loop`) and steps frame timing deterministically via `update(timeDelta)`.
4. **TileMap (`src/TileMap.ts`)**:
   - `TileMap` supports `'orthogonal'` and `'isometric'` orientations, named `TileLayer` grids, `setTile`/`getTile`, `worldToTile`/`tileToWorld`, and offscreen canvas chunk caching (default 16×16 tiles per chunk) when DOM canvas creation is available, falling back to direct tile drawing otherwise.

## Consequences

- Existing `Game` and `GameElement` subclasses remain 100% backward compatible.
- Worlds larger than the viewport can scroll, zoom, cull offscreen entities, and render large maps efficiently.
