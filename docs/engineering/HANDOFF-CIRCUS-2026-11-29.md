# Circus engine workflow handoff — 2026-11-29

Source of requirements: [SPEC-CIRCUS-ENGINE-WORKFLOW](../SPEC-CIRCUS-ENGINE-WORKFLOW.md). This is a dispatch sheet for AI/human developers; the linked task records own acceptance and verification details. The spec is proposed. The owner has requested task handoff, not blanket approval of new public APIs or a mandatory layout for runtime-only third-party consumers.

## Start now

| Task | Worker / owned result | Handoff boundary |
| --- | --- | --- |
| [MAV-026](tasks/MAV-026.md) | QA/tooling: browser Circus baseline and automatic engine-bundle parity | Own Circus tests, bundle script, package/CI integration. Preserve the already staged CI tarball fix. Do not change gameplay. |
| [MAV-027](tasks/MAV-027.md) | Architect: proposed ADR for canonical type roots, project index, editor/CLI write contract, migrations | ADR draft only. Return unresolved choices for owner review; do not mark it Accepted or implement tooling. |
| [MAV-034](tasks/MAV-034.md) | Performance: Stage 4/5 DPR, frame-time, memory, and startup baseline | Read-only gameplay inspection and a report. Coordinate any test harness file with MAV-026 before writing. |

These workstreams can proceed independently when each writer stays within its owned paths. If writers must touch the same path, serialize the edits or use isolated worktrees and integrate in dependency order. The lead owns task status changes and combined verification.

## Queued after dependencies

```text
MAV-027 (ADR accepted) ──> MAV-028 project service/starter/checker
MAV-028 ──> MAV-029 scene/object editor ──> MAV-035 media tools
MAV-026 + MAV-028 + MAV-029 + MAV-035 + MAV-034 ──> MAV-030 Circus migration
MAV-030 ──> MAV-031 movement pilot ──> MAV-032 animation pilot ──> MAV-033 loading/showcase
```

The last three tasks are serialized for overlapping Circus scene paths; the lead may split them into isolated worktrees after MAV-030 if ownership becomes disjoint. None may add a new public controller or sprite API solely because Circus contains manual code. First use the existing engine API and report the conversion cost.

## Required worker return

Each worker returns: task ID, base/current commit, changed paths, exact commands and exit codes, browser or benchmark artifact locations, known failures, compatibility impact, and next action. Record evidence in the task record through the lead. Preserve all unrelated staged/unstaged owner work. Do not push, publish, deploy, change dependencies without applicable review, or mark a proposed ADR accepted.

Current handoff base: `master` at `4eaf646991744967d8d0a59f8cfb4a60587b2780`; the working tree has owner-staged docs/CI/image changes, so workers must inspect `git status` before editing. The staged `.github/workflows/ci.yml` tarball fix is particularly relevant to MAV-026. A new worktree from `HEAD` alone does not contain staged working-tree changes; carry the relevant handoff documents into that worktree or wait for integration.
