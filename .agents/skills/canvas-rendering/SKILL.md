---
name: canvas-rendering
description: Implement unified Three.js rendering, viewport, camera, drawing, scaling and browser visual behavior.
---

# Canvas Rendering

## Procedure

Read docs/USAGE.md and ADR-0041. Inspect src/GameViewport.ts and callers. Share one Three.js view across 2D, isometric and 3D drawing. Use the viewport drawing methods for overlays. Keep the visible WebGL2 context under renderer ownership. Identify logical coordinates, CSS size, backing buffer and DPR. Avoid leaking canvas transform, alpha or clipping state across elements. Test rendering order, resize and input alignment. Use browser smoke with a local example; measure any claimed improvement.

## Definition of done

Reproducible visual scenario, no unexpected state leakage, typecheck and tests.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
