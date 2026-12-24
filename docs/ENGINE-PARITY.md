# Permanent engine comparison checklist

[0.18.0 work and thresholds](SPEC-018.md) · [Roadmap](ROADMAP.md) · [Evidence ledger](engineering/tasks/MAV-150.md) · [0.17.0 local results](engineering/EXPANDED-017.md)

Use this register before proposing a feature, estimating a milestone or answering whether Maverick matches another engine. It tracks the agreed game-development workloads for PC and mobile. It makes no claim about every feature of every competitor. The 0.17.0 acceptance record stands. **No head-to-head result is established yet.** The earlier [comparison](ENGINE-COMPARISON-017.md) used manuals and local tests.

## Permanent rules

1. Search this register, [public APIs](FEATURES.md) and existing tests first. Reuse the ID and implementation when the same outcome already exists. Each distinct outcome gets a permanent ID. Never recycle one.
2. Before implementation record the use case, owner, version, fixture, exact conditions, numerical limits or binary assertions, verification procedure and rollback. Freeze accepted targets. New thresholds in [SPEC-018](SPEC-018.md) are proposals until approved.
3. Only the owner can change an agreed target, remove scope or accept an exception. Append the old and new values, reason, date and approval link. Keep prior results visible. Higher ambitions get new IDs. Never lower fidelity or change hardware to turn a failure into a pass.
4. Track Maverick behavior and each competitor result independently. A verified local implementation stays verified for its tested scope. A later regression opens a defect against that ID and preserves the earlier pass. A higher target or missing comparison does not erase delivered work.
5. Verify the installed package in a clean consumer. Link the exact archive, command, fixture, raw results and reviewed report. Claims require evidence. A public symbol, manual, screenshot or demo alone cannot close a row.
6. Keep every verified case in the regression suite. Run portable checks on every candidate and hardware-dependent comparisons on a matched machine. Record skips, missing timers and invalid runs explicitly. A missing measurement never counts as zero or as a pass.
7. At every milestone review, carry every unresolved, failed, partial or unverified item into the next roadmap by ID with its owner and next test. A missed release gate stays visible on that release. Moving work or granting an exception never turns it green.
8. Report exact counts and named exceptions separately for local behavior, comparisons and physical testing. Claim parity only for the specific passed engine, version, workload and profile. Never infer an overall ranking from a count. Once accepted, stop requesting the same feature unless evidence shows a regression.

## Reading the register

**Verified** means a named local test passed. **Partial** means a related implementation exists with a documented limit. **Missing** means the specified workflow or output is absent. **Unverified** means evidence is missing. No assumption of a defect follows. In the three comparison columns **?** means unmeasured, **Pass** or **Fail** requires the [matched protocol](SPEC-018.md#comparison-protocol), and **Internal** identifies Maverick process checks. Record a documented unsupported reference separately. It cannot count as a win. Each cell can be changed independently with a linked result.

## Preserve these passes

Each line is a standing regression obligation for 0.18.0. The comparison task applies to the observable behavior even when the Maverick requirement already passed. The linked 0.17 evidence defines the unchanged acceptance scope.

| ID | Verified local outcome | Unity | Unreal | Godot |
|---|---|---|---|---|
| P01 | [2D, isometric, mixed rendering, input, UI, saves, accessibility and audio](engineering/RUNTIME-017.md) | ? | ? | ? |
| P02 | [Sweeps, contacts, constraints, stack stability and worker replay](benchmarks/continuous-017.md) | ? | ? | ? |
| P03 | [Ground movement, navigation, NPC steering and behavior](NAVIGATION-017.md) | ? | ? | ? |
| P04 | [Animation blending, joint masks, events and root motion](MOTION-017.md) | ? | ? | ? |
| P05 | [Camera preparation, reflections, materials and lighting](benchmarks/light-graph-017.md) | ? | ? | ? |
| P06 | [Streaming, terrain, world coordinates and saved state](WORLD-017.md) | ? | ? | ? |
| P07 | [1080p, 12 detailed GLBs plus 200 tiered rigs, 16.67 ms p95 limit, 13.00 ms measured](benchmarks/expanded-017.md) | ? | ? | ? |
| P08 | [Two independent clients and an authority, packet impairments and reconnect](REPLICATION-017.md) | ? | ? | ? |
| P09 | [PC asset startup, mobile emulation, offline reload and resume](GAME-DELIVERY-017.md) | ? | ? | ? |
| P10 | [GPU preview, CPU fallback, tracing and resource detection](GPU-017.md) | ? | ? | ? |
| P11 | [Playable mission, structured data, loading, replay and rollback](engineering/EXPANDED-017.md) | ? | ? | ? |
| P12 | [Unified npm package, headless generation, public imports and isolation](engineering/EXPANDED-017.md) | Internal | Internal | Internal |

## Open work assigned to 0.18.0

The IDs link to the measurable targets. These are additional tests or improvements. No 0.18 implementation has started.

| ID | Local state and evidence | Unity | Unreal | Godot |
|---|---|---|---|---|
| [P13](SPEC-018.md#measurement-and-release) | Missing matched [competitor runs](ENGINE-COMPARISON-017.md) | ? | ? | ? |
| [P14](SPEC-018.md#measurement-and-release) | Missing automatic [performance regression checks](../.github/workflows/ci.yml) | Internal | Internal | Internal |
| [P15](SPEC-018.md#measurement-and-release) | Partial [allocation and memory attribution](GPU-017.md) | ? | ? | ? |
| [P16](SPEC-018.md#rendering-and-scale) | Partial [200 full-detail GLBs](benchmarks/expanded-017.md), 76.70–133.10 ms p95 | ? | ? | ? |
| [P17](SPEC-018.md#rendering-and-scale) | Partial [repeated skinned batching, pose uploads and draw ordering](REPEATED-ACTORS-017.md) | ? | ? | ? |
| [P18](SPEC-018.md#rendering-and-scale) | Partial [indirect lighting and occlusion](benchmarks/light-graph-017.md) | ? | ? | ? |
| [P19](SPEC-018.md#rendering-and-scale) | Partial [single probe and group selection](RENDER-017.md) | ? | ? | ? |
| [P20](SPEC-018.md#rendering-and-scale) | Unverified [production-scale cluster streaming](WORLD-017.md) | ? | ? | ? |
| [P21](SPEC-018.md#rendering-and-scale) | Partial [deformed normals, picking and motion vectors](benchmarks/light-graph-017.md) | ? | ? | ? |
| [P22](SPEC-018.md#rendering-and-scale) | Partial [cross-surface decals](ENGINE-COMPARISON-017.md) | ? | ? | ? |
| [P23](SPEC-018.md#rendering-and-scale) | Partial [nearest pose sampling and two live crowd passes](GPU-017.md) | ? | ? | ? |
| [P24](SPEC-018.md#rendering-and-scale) | Partial [GPU execution for five particle presets](GPU-017.md) | ? | ? | ? |
| [P25](SPEC-018.md#rendering-and-scale) | Unverified [production visual quality across authored styles](MAVERICK-017.md) | ? | ? | ? |
| [P26](SPEC-018.md#worlds-simulation-and-recovery) | Partial [rotating platform carry](ENGINE-COMPARISON-017.md) | ? | ? | ? |
| [P27](SPEC-018.md#worlds-simulation-and-recovery) | Partial [dead-end steering and replanning](NAVIGATION-017.md) | ? | ? | ? |
| [P28](SPEC-018.md#worlds-simulation-and-recovery) | Unverified [large resident worlds and sustained traversal](WORLD-017.md) | ? | ? | ? |
| [P29](SPEC-018.md#worlds-simulation-and-recovery) | Partial [external asset resolution and Basis textures](MAVERICK-017.md) | ? | ? | ? |
| [P30](SPEC-018.md#worlds-simulation-and-recovery) | Partial [recovery after native draw exceptions](RENDER-017.md) | ? | ? | ? |
| [P31](SPEC-018.md#worlds-simulation-and-recovery) | Partial [slow-peer isolation and fresh-client recovery](REPLICATION-017.md) | ? | ? | ? |
| [P32](SPEC-018.md#worlds-simulation-and-recovery) | Unverified [multiplayer load and duration](REPLICATION-017.md) | ? | ? | ? |
| [P33](SPEC-018.md#worlds-simulation-and-recovery) | Unverified [long-session physics and replay under load](benchmarks/continuous-017.md) | ? | ? | ? |
| [P34](SPEC-018.md#production-workflow) | Unverified [large-game iteration, diagnostics and maintenance](engineering/RUNTIME-017.md) | ? | ? | ? |
| [P35](SPEC-018.md#production-workflow) | Unverified [distribution, upgrades and platform reliability](GAME-DELIVERY-017.md) | ? | ? | ? |
| [P36](SPEC-018.md#production-workflow) | Unverified [extension compatibility and documentation coverage](FEATURES.md) | ? | ? | ? |
| [P37](SPEC-018.md#production-workflow) | Unverified [physical and operator checks](EXTERNAL-TESTING.md) | ? | ? | ? |

## Reference manuals

Use the same documentation families as the [original comparison](ENGINE-COMPARISON-017.md). Record the actual executable version separately. Manuals identify scenarios, never measured results.

| Reference | Scenario anchors |
|---|---|
| [Unity 6.0](https://docs.unity3d.com/6000.0/Documentation/Manual/UnityManual.html) | [Profiler](https://docs.unity3d.com/6000.0/Documentation/Manual/Profiler.html), [continuous collisions](https://docs.unity3d.com/6000.0/Documentation/Manual/ContinuousCollisionDetection.html) |
| [Unreal Engine 5.9](https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-documentation) | [Lumen](https://dev.epicgames.com/documentation/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine), [Nanite](https://dev.epicgames.com/documentation/en-us/unreal-engine/nanite-virtualized-geometry-in-unreal-engine) |
| [Godot 4.5](https://docs.godotengine.org/en/4.5/) | [Decals](https://docs.godotengine.org/en/4.5/classes/class_decal.html), [character bodies](https://docs.godotengine.org/en/4.5/classes/class_characterbody3d.html), [rendering](https://docs.godotengine.org/en/4.5/tutorials/rendering/index.html) |
