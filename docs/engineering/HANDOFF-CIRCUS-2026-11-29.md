# Circus engine workflow handoff — 2026-11-29

Source of requirements: [SPEC-CIRCUS-ENGINE-WORKFLOW](../SPEC-CIRCUS-ENGINE-WORKFLOW.md) and accepted [ADR-0009](../adr/0009-managed-project-format.md). This is a dispatch sheet for AI/human developers; the linked task records own acceptance and verification details. The owner approved the managed-project format and Circus build target on 2026-11-29, not a new public runtime API or a mandatory layout for runtime-only third-party consumers.

## Immediate work and current status

| Task | Worker / owned result | Handoff boundary |
| --- | --- | --- |
| [MAV-026](tasks/MAV-026.md) | QA/tooling: browser Circus baseline and automatic engine-bundle parity | In progress. Bundle parity is locally verified; browser fixture awaits a working runner. Preserve the already staged CI tarball fix. Do not change gameplay. |
| [MAV-027](tasks/MAV-027.md) | Architect: managed project ADR | Verified. [ADR-0009](../adr/0009-managed-project-format.md) is Accepted, including `src/content/`, a v1 index, recovery, migration, and build-only `dist/`. |
| [MAV-034](tasks/MAV-034.md) | Performance: Stage 4/5 DPR, frame-time, memory, and startup baseline | Blocked locally. [Static facts and the browser blocker](../benchmarks/circus-baseline.md) are recorded; no measured efficiency claim exists. |
| [MAV-028](tasks/MAV-028.md) | Tooling: project service, starter, checker, migration, web build | In progress. Starter/checker tests pass locally; migration and packed-engine build verification remain. Keep future editor operation compatibility, without building an editor now. |

These workstreams can proceed independently when each writer stays within its owned paths. If writers must touch the same path, serialize the edits or use isolated worktrees and integrate in dependency order. The lead owns task status changes and combined verification.

## Queued after dependencies

```text
MAV-027 (ADR accepted) ──> MAV-028 project service/starter/checker/build
MAV-026 browser baseline + MAV-028 ──> MAV-030 Circus migration and dist build
MAV-030 ──> MAV-031 movement pilot ──> MAV-032 animation pilot ──> MAV-033 loading/showcase
Deferred: MAV-028 ──> MAV-029 scene/object editor ──> MAV-035 media tools
```

MAV-034 performance measurement runs independently of the structural Circus migration and remains required before renderer/loading optimization claims. MAV-029/035 are deferred by owner direction; they do not block a playable Circus distribution. The last three Circus feature tasks are serialized for overlapping scene paths; the lead may split them into isolated worktrees after MAV-030 if ownership becomes disjoint. None may add a new public controller or sprite API solely because Circus contains manual code. First use the existing engine API and report the conversion cost.

## Required worker return

Each worker returns: task ID, base/current commit, changed paths, exact commands and exit codes, browser or benchmark artifact locations, known failures, compatibility impact, and next action. Record evidence in the task record through the lead. Preserve all unrelated staged/unstaged owner work. Do not push, publish, deploy, or change dependencies without applicable review.

Current handoff base: `master` at `4eaf646991744967d8d0a59f8cfb4a60587b2780`; the working tree has owner-staged docs/CI/image changes, so workers must inspect `git status` before editing. The staged `.github/workflows/ci.yml` tarball fix is particularly relevant to MAV-026. A new worktree from `HEAD` alone does not contain staged working-tree changes; carry the relevant handoff documents into that worktree or wait for integration.
