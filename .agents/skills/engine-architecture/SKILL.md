---
name: engine-architecture
description: Implement changes to Game, GameElement, managers, lifecycle and engine state.
---

# Engine Architecture

## Procedure

Inspect src/Game.ts, src/GameElement.ts, src/GameElementManager.ts and relevant tests. Identify ownership, update/draw ordering and identity rules. Check mount, unmount, repeated mount and error cleanup. Avoid unnecessary public API expansion. Verify state behavior independent of UI framework.

## Definition of done

Regression coverage for lifecycle, ordering and cleanup; public docs updated.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
