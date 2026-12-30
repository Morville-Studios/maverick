---
name: canvas-rendering
description: Implement unified Three.js rendering, viewport, camera, drawing, scaling and browser visual behavior.
---

# Canvas Rendering

## Procedure

Read docs/USAGE.md and ADR-0041. Inspect src/GameViewport.ts and callers. Share one Three.js view across 2D, isometric and 3D drawing. Use the viewport drawing methods for overlays. Keep the visible WebGL2 context under renderer ownership. Identify logical coordinates, CSS size, backing buffer and DPR. Avoid leaking canvas transform, alpha or clipping state across elements. Test rendering order, resize and input alignment. Use browser smoke with a local example; measure any claimed improvement.

## Cinematic effects and materials

Use the [matched controls](../../../docs/CONCERT-RUNTIME.md) before assigning a cause. Freeze view, pose, exposure and sample time. Isolate emission with black bases, a changing screen and a cold cel frame. Test screen removal and reattachment. Separate authored color from illumination. Compare particles alone, beam alone, both, and a moving blocker. Check the actual shadow volume before raising resolution. Replay moving coverage and specular highlights independently at delivery size.

Use the [1.3.0 handoff](../../../docs/HANDOFF-130.md) for camera screens, shadow reach and lit fog. Bind a feed once per panel and share one pose and clock. Compare raw, isolated blur, soft particles and local density against the same foreground. Keep opted-out scenes free of extra passes.

## Definition of done

Reproducible visual scenario, no unexpected state leakage, typecheck and tests.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
