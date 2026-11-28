---
name: input-management
description: Modify mouse, pointer, keyboard or input coordinate mapping and listener lifecycle.
---

# Input Management

## Procedure

Inspect Game mount and existing input hooks. Map client coordinates through canvas bounding rectangle into logical space; account for CSS scaling and DPR without double scaling. Specify capture, cancellation and focus if relevant. Test repeated mounts, listener removal and resized canvas input.

## Definition of done

Mapping and lifecycle tests plus browser smoke.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
