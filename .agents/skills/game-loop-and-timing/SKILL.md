---
name: game-loop-and-timing
description: Modify update scheduling, delta time, pause, resume and frame-rate behavior.
---

# Game Loop And Timing

## Procedure

Inspect src/Game.ts and timing tests. Current public docs use seconds for delta; verify implementation. Do not assume fixed step from target FPS. Specify clock, clamping, catch-up and pause semantics before changes. Use controllable clocks for tests; cover long frames, pause/resume and unmount. Avoid duplicate schedulers.

## Definition of done

Deterministic tests for timing policy and no leaked timers.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
