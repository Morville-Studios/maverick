# ADR-0020: Additive directional clips and frame event windows

- **Status:** Accepted for this additive implementation under the owner's instruction to finish Maverick IDE feature gaps.
- **Date:** 2026-12-13
- **Related:** MAV-073, MAV-090, ADR-0017, managed spritesheet and clip v1 resources.

## Context

Managed sheet v1 has stable frame IDs, crop/pivot and regions. Managed clip v1 has one ordered frame list and FPS. The runtime and Sprite Studio cannot author directional animation sets or timed cues, and region collision policy is element-wide. Game creators need these alongside TypeScript hooks without invalidating existing projects.

## Decision

1. Keep the existing v1 resource formats and default `frames` playback. A clip may add `directions`, a map from lowercase direction IDs to ordered frame IDs. The default direction uses `frames`. A caller explicitly selects another direction; changing direction resets to its first frame. Existing clips behave identically.
2. A clip may add `events`, each with stable lowercase `id`, integer `startFrame` and `endFrame` (inclusive). Indices apply to the currently selected frame list. An event becomes active throughout its window; its cue fires once on entering `startFrame` and on each later loop entry. A restarted clip fires a start-frame cue again. Runtime callbacks receive data only; game code or visual hosts choose what the cue does. The fixed-step player owns timing and has no additional clock.
3. A frame region may add unsigned 32-bit `layer` and `mask`. They override the owning element's layer/mask for frame-region overlap queries. Omitted values preserve current element-level behavior. Physical body boxes remain governed by the owning element's `CollisionSets`; the region override applies to managed frame-contact queries.
4. The checker rejects malformed fields, unknown frames, invalid event windows and unsafe bitmasks before applying a transaction. Sprite Studio edits the same JSON that generated registration imports. No arbitrary expression or handler code is embedded in resource data.

## Consequences and migration

The change is additive. Existing v1 resources need no migration and continue to use their original frames and element collision policy. Code that wants directional playback or event callbacks opts in. The bounded event window model supports cues and contacts; a more general multi-track object timeline remains separate work.
