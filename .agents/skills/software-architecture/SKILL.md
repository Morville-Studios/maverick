---
name: software-architecture
description: Evaluate runtime boundaries, public contracts, architecture decisions and compatibility before structural changes.
---

# Software Architecture

## Procedure

Read docs/PROJECT.md, docs/rules/ARCHITECT.md and relevant ADRs. Trace ownership through Game, managers and public exports. Compare alternatives including no change. Keep browser adapters separate from simulation where feasible; preserve framework independence. Record consequences, migration and tests in an ADR for major changes; seek approval before implementation.

## Definition of done

Decision evidence, compatibility analysis, ADR where needed and approval.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
