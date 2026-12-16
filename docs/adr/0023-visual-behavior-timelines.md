# ADR-0023: Fixed-step visual behavior timelines

Status: Accepted for additive implementation under the owner's direction to finish Maverick's IDE creator features (2026-12-16).

## Decision

An opt-in schema-v6 `maverick-behavior-v1` resource may contain `timelines`. Each timeline has a stable ID, positive duration, loop flag, numeric object tracks and timed signal cues. Track targets are named scene objects or `self` on an object attachment. Supported numeric properties are local `x`, `y`, `alpha`, `rotation` and `scale`. Each track has ordered `(time, value)` keyframes; the first starts at zero and the last lies within the timeline duration. Cues queue stable signal IDs for the next fixed step. Rules use `play-timeline` and `stop-timeline` actions. Existing `AnimationTimeline` samples values and cues inside `VisualBehaviorRunner.tick`; there is no additional clock.

The scene host maps a sampled value to the object's existing transform fields. The project checker verifies timeline object references for each scene or object attachment before a checked write. Runtime validation rejects malformed data and unknown timeline actions. Scene exit, runner removal and preview stop clear active timelines. Existing behavior programs without `timelines` work unchanged.

## Consequences

Timeline cues invoke existing visual signal rules for sound, sprite, scene and state work, keeping game rules in authored behavior data. Code-first games may use `AnimationTimeline` directly or create a runner with a typed host. Behavior Studio edits timeline data with its existing undo/redo and checked save workflow. This adds optional fields and actions to the v1 behavior format without changing the project index version or generated registration ownership.
