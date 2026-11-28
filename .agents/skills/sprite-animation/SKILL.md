---
name: sprite-animation
description: Implement sprite sheets, frame playback, animation timing and directional sprites.
---

# Sprite Animation

## Procedure

Inspect SpriteManager and drawing callers. Specify frame bounds, anchors, units and loop policy. Keep animation time independent of render rate. Handle unloaded images, invalid frames and large deltas. Test frame transitions, looping and draw rectangles with local fixtures.

## Definition of done

Frame and timing tests plus visual smoke for changed drawing.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
