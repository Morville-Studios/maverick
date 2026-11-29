# Task ledger

Use existing issue tracking if it already provides durable IDs and equivalent state; otherwise copy the task template into this folder as `MAV-<id>.md`. Do not maintain two competing status sources. Record approved spec and dependencies before scheduling. The lead owns status changes. Do not create fake tasks or mark work complete without evidence. See ../WORKFLOW.md.

The current Circus delegation order and worker boundaries are in [the 2026-11-29 handoff sheet](../HANDOFF-CIRCUS-2026-11-29.md).

## Current records

- [MAV-019: Repair Circus showcase integration](MAV-019.md) — verified locally; browser title screen smoke checked.
- [MAV-020: Redraw Circus sprites from staged pixel-art references](MAV-020.md) — verified locally; image geometry and title/Stage 1/4/5 browser captures passed.
- [MAV-021: Clarify and animate the Circus audience](MAV-021.md) — in review; two-frame animation and image geometry passed, final browser capture pending manual review.
- [MAV-022: Improve Stage 4 springboard visibility](MAV-022.md) — in review; quality gates passed, final Stage 4 visual check pending.
- [MAV-023: Hold the Stage 1 lion still when idle](MAV-023.md) — in review; animation regression passed, browser visual check pending.
- [MAV-024: Show the focused canvas text caret](MAV-024.md) — in review; engine regression and bundle parity passed, browser visual check pending.
- [MAV-025: Document Circus-driven engine and project workflow gaps](MAV-025.md) — verified documentation; proposed OOP scaffold/checker and engine-gap acceptance criteria await architecture review.
- [MAV-026: Circus browser baseline and bundle parity](MAV-026.md) — ready; QA/tooling handoff.
- [MAV-027: Draft managed project format ADR](MAV-027.md) — in review; proposed ADR-0009 awaits owner decision before dependent implementation.
- [MAV-034: Establish the Circus performance baseline](MAV-034.md) — ready; performance handoff.
- [MAV-028: Managed project index, starter, and checker](MAV-028.md) — proposed; depends on accepted ADR.
- [MAV-029: Editor-managed scenes and game objects](MAV-029.md) — proposed; depends on project service.
- [MAV-035: Editor-managed sprite sheets, animations, and audio](MAV-035.md) — proposed; depends on scene/object editor integration.
- [MAV-030: Migrate Circus to canonical OOP layout](MAV-030.md) — proposed; depends on baseline and authoring tools.
- [MAV-031: Test Maverick kinematics against Circus](MAV-031.md) — proposed; depends on Circus migration.
- [MAV-032: Test engine sprite animation on Circus obstacles](MAV-032.md) — proposed; depends on Circus migration.
- [MAV-033: Improve Circus loading and natural feature showcase](MAV-033.md) — proposed; depends on Circus migration and performance baseline.

- [MAV-001: Engine audit remediation backlog](MAV-001.md) — proposed, numbered defects and separate risks and planned work from the 2026-11-28 technical audit.
- [MAV-002: Reproduce lifecycle and scheduler ownership defects](MAV-002.md) — ready; regression-first QA task.
- [MAV-003: Enforce deterministic lifecycle and run-scoped scheduling](MAV-003.md) — proposed; depends on MAV-002 reproduction evidence.
- [MAV-004: Review, document, and verify lifecycle corrections](MAV-004.md) — proposed; depends on MAV-003 implementation.
