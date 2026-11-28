---
name: asset-management
description: Modify sprite, font or media registration, loading, readiness and error handling.
---

# Asset Management

## Procedure

Inspect SpriteManager, GameFontManager and callers. Define ownership, duplicate IDs, readiness and load failures. Handle late completion after disposal; avoid remote test fixtures. Ensure assets are licensed for redistribution. Test successful and failed loads with controlled fixtures.

## Definition of done

Readiness/error tests, cleanup and documented contract.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
