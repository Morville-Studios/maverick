# ADR-0044 · Shared playback and rendering

Approved scope from [MAV-145](../engineering/tasks/MAV-145.md), 2026-12-21. Extend ADR-0043. Implementation starts from master 5cee30a with the 0.12.1 cleanup preserved.

## Context

Avatarium and Cinemo both evaluate some runtime behavior locally. The existing rig solver applies a common launch velocity and accepts checkpoints. The renderer already evaluates assets and camera panels. Reuse those paths and keep authored data in the consumer.

## Decision

- Extend the production entry with explicit impact and articulation options alongside the established launch behavior. Keep profile authority, existing fixed ticks and checkpoints. Build material response and mesh corrections on the current solvers. Preserve authored pins and welds. No second physics engine or required service.
- Inspect and cache exported assets with the existing parser and cast library. Read evaluated poses and corrected geometry into caller-owned buffers. Bind by stable identity. Keep defaults compatible. No model or film authoring.
- Support deterministic absolute-time samples for motion and cameras. Separate clocks and cue choices from sampling. Use existing camera bank, optics, screen renderer and capture. Make new lighting modes, calibrated controls and surface treatment opt-in. Keep previous screen composition available. Make borrowed frame lifetimes explicit.
- Keep one npm package. Permit narrower exports backed by shared source when they remove unrelated imports. No changes to existing entry point meaning. Keep approved tests in Maverick. Ship no host sources or fixtures.

## Consequences

Each host can migrate one behavior at a time and restore its previous selection. New options need package tests and migration notes. Before enabling a channel, compare with the reference, preserve prior strengths and report residual differences. Follow the separate [asset](../AVATARIUM-RUNTIME-PLAN.md) and [film](../CINEMO-RENDERING-PLAN.md) acceptance criteria. Report release and hardware checks separately.
