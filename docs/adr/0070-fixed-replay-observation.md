# ADR 0070 · Observe a fixed update and compare recorded state

2026-12-28 · Additive design under the owner's 1.2.0 approval, QA12-01–03.

Use the same update phases as Game.step and Game.stepOnce. A paused game may admit one explicit frame at its configured fixed interval without consuming the ordinary time accumulator. Return the tick, outcome, scene and last completed phase. A load, modal or pending recovery can block admission. Do not implicitly retry interrupted side effects. A scoped playback releases live input overrides on cancellation, completion, error or teardown.

FixedReplay remains the recording owner. Compare from tick zero with an independent expectation. A matching checkpoint describes a sampled tick. Sparse data cannot prove intermediate states. Export checked counts, gaps, final coverage and a bounded mismatch description without exposing arbitrary host state. Preserve firstDivergence, version 1 recordings and existing synchronous game APIs. Keep state declarations and random seeds in games and remote controls in the IDE. No dependencies or production command handlers.

Verify exact and sparse errors, malformed data, cancellation, deterministic fixed steps, device isolation, teardown and installed declarations. Hosts can opt out by using their prior controls and firstDivergence.
