# Task ledger

Use existing issue tracking if it already provides durable IDs and equivalent state; otherwise copy the task template into this folder as `MAV-<id>.md`. Do not maintain two competing status sources. Record approved spec and dependencies before scheduling. The lead owns status changes. Do not create fake tasks or mark work complete without evidence. See ../WORKFLOW.md.

## Current records

- [MAV-019: Repair Circus showcase integration](MAV-019.md) — verified locally; browser title screen smoke checked.
- [MAV-020: Redraw Circus sprites from staged pixel-art references](MAV-020.md) — verified locally; image geometry and title/Stage 1/4/5 browser captures passed.
- [MAV-021: Clarify and animate the Circus audience](MAV-021.md) — in review; two-frame animation and image geometry passed, final browser capture pending manual review.
- [MAV-022: Improve Stage 4 springboard visibility](MAV-022.md) — in review; quality gates passed, final Stage 4 visual check pending.
- [MAV-023: Hold the Stage 1 lion still when idle](MAV-023.md) — in review; animation regression passed, browser visual check pending.
- [MAV-024: Show the focused canvas text caret](MAV-024.md) — in review; engine regression and bundle parity passed, browser visual check pending.

- [MAV-001: Engine audit remediation backlog](MAV-001.md) — proposed, numbered defects and separate risks and planned work from the 2026-11-28 technical audit.
- [MAV-002: Reproduce lifecycle and scheduler ownership defects](MAV-002.md) — ready; regression-first QA task.
- [MAV-003: Enforce deterministic lifecycle and run-scoped scheduling](MAV-003.md) — proposed; depends on MAV-002 reproduction evidence.
- [MAV-004: Review, document, and verify lifecycle corrections](MAV-004.md) — proposed; depends on MAV-003 implementation.
