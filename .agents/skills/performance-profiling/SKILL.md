---
name: performance-profiling
description: Investigate frame time, memory, rendering throughput and performance regressions.
---

# Performance Profiling

## Procedure

Define representative scene, browser, hardware, workload and warm-up. Measure baseline before optimization; report frame-time distribution rather than FPS alone where possible. Profile update/draw separately and check allocations and repeated mount cleanup. Change one relevant factor at a time; repeat comparable runs.

## Definition of done

Before/after measurements, reproduction and trade-offs; no unsupported speed claims.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
