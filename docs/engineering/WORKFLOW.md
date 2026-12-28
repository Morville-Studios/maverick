# Spec-driven development workflow

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the [ownership decision and architecture review scale](../adr/0043-product-ownership.md) for every task.

## Scope and authority
Owner-approved requirements and accepted ADRs govern intent. Source, tests and reproducible runs establish observed behavior. Roadmap items are proposals, not approval to implement. Resolve contradictions explicitly; never silently rewrite a requirement to match a defect.

## Lifecycle
For every optimization or technology migration apply [the permanent architecture review and matched benchmark rules](../adr/0069-runtime-efficiency.md). Capture the unchanged baseline before editing the measured path.

1. Orient: map requirements to existing Maverick capabilities using the [reuse checklist](../AI-GUIDE.md#first-step-for-every-task), read AGENTS.md and relevant documentation; inspect git status, source, tests and existing tasks.
2. Specify: describe observable behavior, exclusions, compatibility, edge cases and measurable acceptance criteria. Use templates/SPEC.md for substantial changes. Obtain approval for decisions outside existing scope.
3. Plan: create tasks using templates/TASK.md or existing issue tracking. Assign stable IDs, dependencies, owned paths and verification. Detect dependency cycles; split overlapping writers or serialize them.
4. Implement: start only ready tasks. Keep changes narrow; add regression tests and update relevant documentation. Do not modify unrelated files.
5. Verify: run the relevant checks and record command, exit status and evidence. Record environmental blockers separately from failures. Fix within scope; escalate repeated failures or specification conflicts.
6. Review: compare the diff against acceptance criteria, compatibility, failure handling and test quality. Use independent review when available; otherwise record self-review explicitly.
7. Integrate: resolve conflicts, rerun gates on the combined change, update the task record, feature inventory and migration notes. Owner controls publishing.

## State model
Proposed -> Ready -> In progress -> Review -> Verified -> Integrated. Blocked is a side state with reason, owner and next action. Failed review returns to In progress. A task is Ready only after dependencies and required approvals are satisfied. Verified requires recorded evidence, not a model's assertion. Integrated means changes actually incorporated into the target branch; never infer from a successful local build.

## Parallel work
Lead assigns one writer per path or isolates writers using worktrees. Record base commit and branch. Keep reviewer read-only by default. Integrate dependency order and rerun validation. If independent agents are unavailable, run sequentially.

## Quality gates

Apply the [permanent comparison rules](../ENGINE-PARITY.md#permanent-rules) at planning, review and release. Record the ID, target, evidence and verdict. Reconcile open IDs with the next roadmap before closing a milestone.
For runtime changes: typecheck, unit tests, build, relevant browser smoke. For package changes: additionally inspect `npm pack --dry-run`, pack locally, install into a temporary consumer and verify documented ESM/CJS and declaration entry points. For documentation-only changes: check links, examples and factual claims; run code checks if examples or executable files change. Do not invent a browser check if no browser is available. Record skipped checks and rationale.

## Handover
Record task ID, base/working commit, branch, changed paths, decisions, commands/results, unresolved risks and exact next action. A replacement agent must be able to resume from repository state without prior chat. Never record secrets or private model reasoning.
