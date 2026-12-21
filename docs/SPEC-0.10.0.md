# 0.10.0 – Creator and shared runtime delivery

> For current installation, rendering and compatibility see [Using Maverick](USAGE.md) and [ADR-0041](adr/0041-unified-renderer.md). Older baselines describe the project at the time of the specification.

Owner requests outstanding repository work from [the roadmap](ROADMAP.md). There was no preassigned 0.10.0 milestone. Preserve synchronous games, project schemas, Canvas defaults and existing host-owned viewports. Keep game rules outside rendering. The owner tracks physical hardware, Steam, Unity/Unreal and acceptance by separate products independently.

## Acceptance and sequence

1. Establish registry and source baselines, reset the automatic release counters for the new minor and next renderer alpha, and preserve prior project pins in existing games.
2. Exercise a connected management pilot, responsive keyboard and modal UI, deterministic 2D shape events, and the IDE edit/debug/export journey. Ship the P1 validator through the engine physics entry under [ADR-0040](adr/0040-public-physics.md).
3. Extend actor sampling, portable character bindings and sequences. Check explicit time, independent instances, invalid input rollback, seeking, event delivery, skip, material and pose restoration, camera independence and capture.
4. Under [ADR-0037](adr/0037-production-room.md), author and reopen a room with models, hierarchy, lights, camera, collision, navigation, animation and player/NPC behavior. Exercise Play/Stop and export in a clean consumer. Implement fixed-step character simulation under explicit authority and verify deterministic recovery and replay. Measure crowd budgets.
5. Rebuild and test both archives independently, record limitations and evidence. Publication stays with the owner-triggered master workflow.

## Risks and exclusions

Use existing dependencies. Keep expensive features opt-in. Never infer physical or external product acceptance from local emulation. Track missing in-repository gates explicitly in [MAV-119](engineering/tasks/MAV-119.md).
