---
name: scene-management
description: Design or modify scene transitions, game swaps, element ownership and resource disposal.
---

# Scene Management

## Procedure

Verify whether scene APIs exist; treat new scene facilities as proposals until approved. Specify enter/exit, ordering, transition failure and ownership. Avoid duplicate listeners, timers and assets across swaps. Test repeated transitions and interrupted loading.

## Definition of done

Defined lifecycle, transition tests and cleanup evidence.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
