# ADR-0025: Visual scene exit rules

Status: Accepted for additive implementation within the owner-approved dual behavior creator scope (2026-12-16).

## Decision

The v1 visual behavior event catalog adds `exit`. When an active runner leaves a scene, is removed with its object, or stops with editor Play, it evaluates `exit` rules synchronously once with a zero-second delta before clearing queued work, contacts, timers and timelines. Conditions may inspect current variables; actions may save state or perform other normal effects. An `exit` rule cannot switch scenes, since the scene manager is already completing a transition. Failure cleanup after a rule exception skips exit effects and still clears all work. A disposed or inactive runner never repeats the event.

## Consequences

Creators can persist or clean up declared state at scene exit through Behavior Studio. Code-owned scenes retain their existing `onExit` hook. This changes no project index version and starts no new scheduler. Older behavior programs have no exit rule and behave as before.
