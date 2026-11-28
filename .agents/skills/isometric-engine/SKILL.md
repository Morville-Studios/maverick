---
name: isometric-engine
description: Design or modify isometric 2.5D grid projection, tile picking, depth ordering and collision footprints.
---

# Isometric Engine

## Procedure

Confirm existing projection and conventions before changing them. For an approved 2:1 diamond, use tile width W and height H=W/2; x=(i-j)*W/2, y=(i+j)*H/2, plus origin. Invert using i=x/W+y/H, j=y/H-x/W after subtracting origin. Define edge ownership and negative coordinate rounding. Keep artwork bounds separate from logical footprint; use explicit anchors and stable depth ordering. Do not claim these features exist without source evidence. Test round trips, shared edges, multi-tile footprints, picking and draw order.

## Definition of done

Projection and inverse tests, documented anchors and browser smoke if implemented.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
