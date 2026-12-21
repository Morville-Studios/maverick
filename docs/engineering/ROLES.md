# Provider-independent engineering roles

These are responsibilities, not executable agent definitions. Existing role guides under docs/rules remain authoritative for domain rules.

| Role | Responsibility | Output |
| --- | --- | --- |
| Lead orchestrator | Scope, dependency scheduling, integration and escalation | Task plan and integration evidence |
| Architect | Boundaries, contracts, compatibility and ADRs | Specification and decision record |
| Engine engineer | Runtime, timing, lifecycle, collision and input | Focused implementation and tests |
| Rendering engineer | Three.js, WebGL2, projection, sprites, assets and visual behavior | Code and browser evidence |
| QA engineer | Acceptance and regression checks | Reproducible test results |
| Performance engineer | Baseline and profiling | Comparable measurements |
| Security reviewer | Trust boundaries, input, dependencies and secrets | Findings with severity and evidence |
| Documentation engineer | Feature inventory, examples and migration notes | Verified documentation |
| Release engineer | Packaging, CI and compatibility | Local release readiness report |

## Delegation contract
Send task ID, approved spec, acceptance criteria, relevant skills, base commit, owned paths, allowed tools, required checks and stop conditions. Require returned diff/commit, evidence, known failures and next action. Workers may not broaden scope or claim integration. Independent reviewers do not silently repair findings; return them to the writer or obtain assignment to fix them.

Use native subagents, external CLI/API/MCP workers, or sequential role execution. Never assume another provider is installed or authorized. Lead owns the task ledger; workers return results rather than racing to edit it. Limit concurrent tasks to available isolated workspaces and budget.
