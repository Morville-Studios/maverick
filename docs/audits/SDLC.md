# Maverick SDLC audit

## Run 2026-12-19

Revision `a4ca470f101213333e5e9df55690079d0d4c845e`; Windows, Node 22.12.0, npm 10.9.0. Scope is the Maverick checkout including its existing staged and unstaged changes. Staged work includes the 3D package, office demo, portal setup and live-renderer changes. Unstaged work includes documentation and actor regression changes. No untracked files were reported. Ekonomiya was excluded. No product files were changed by this audit.

Method: inspected manifests, workflow, current scope and roadmap, representative editor and 3D navigation code and tests, and both Git diffs. This is a targeted audit, not an exhaustive security assessment. Generated bundles, binaries and dependencies were not source-measured. The office preview image is tracked; generated character GLBs are local fixtures and their provenance is documented in `tools/benchmarks/3d-0/README.md`. External advisory scanning, dependency licenses, outbound behavior, native folder-picker, physical gamepad and cross-browser coverage were not verified. No live targets were probed and no code was uploaded.

Checks: `npm run typecheck` passed; `node --test packages/render3d/test/*.test.mjs examples/office3d/simulation.test.mjs` passed 23 tests against existing built output; `git diff --check` passed. `git diff --cached --check` failed on trailing whitespace in `docs/adr/0030-live-actors.md` and tasks MAV-108 and MAV-109. Root `npm test`, build, browser suites and scanners were not run in this audit because their preparation or outputs can write generated files or require downloads. Earlier runs are not treated as evidence for this audit.

## Findings

### SDLC-001 — 3D package absent from root CI
- Severity: high. Confidence: high. State: Verified. Effort: medium.
- Evidence: `.github/workflows/ci.yml` runs root checks and installs Kung Fu dependencies, but has no `packages/render3d` install, typecheck, unit, consumer or browser job. Root `package.json` test does not invoke that package.
- Impact: a 3D renderer, character or navigation regression can merge while root CI passes. Existing local tests do not replace automated clean-checkout coverage.
- Proposed fix: add a separately scoped 3D CI job with pinned dependencies and fixture-free tests; add a reproducible licensed-fixture strategy for actor and office browser checks, or report those checks explicitly as unavailable.
- Verify: introduce a temporary failing 3D test in a branch and confirm CI catches it; verify a clean Linux checkout runs the supported 3D gates.

### SDLC-002 — Stale scope and package metadata
- Severity: medium. Confidence: high. State: Verified. Effort: small.
- Evidence: `AGENTS.md` product boundary still says 2D/2.5D and prohibits expanding into 3D without approval; the owner has explicitly approved 3D and `docs/PROJECT.md` reflects that. `package.json` description and keywords identify only 2D. `docs/ROADMAP.md` retains older 2D-only mission text and 3D proposal wording.
- Impact: contributors, automated agents and package discovery can receive conflicting project direction.
- Proposed fix: reconcile active guidance and package metadata with the approved 2D, 2.5D and 3D scope, preserving historical release specifications as historical evidence.
- Verify: search active entry points for exclusive 2D claims and confirm descriptions distinguish experimental 3D support from planned tools.

### SDLC-003 — Code Studio hides directory and file errors
- Severity: medium. Confidence: high. State: Verified. Effort: small.
- Evidence: `tools/editor/code-project.mjs` `authoredPaths` catches all directory lookup errors and returns an empty list. `openCodeProject` catches all file lookup errors and silently omits non-indexed files.
- Impact: denied permissions or filesystem failures can look like an empty or incomplete project, making authored code difficult to find and diagnose.
- Proposed fix: treat only missing optional paths as absent; report permission, I/O and other errors with path and preserved cause. Keep the generated template copy synchronized.
- Verify: cover missing optional folders, denied access and failed enumeration with tests, and confirm the editor reports failures instead of silently omitting files.

### SDLC-004 — Navigation search has unmeasured worst-case cost
- Severity: medium. Confidence: high for implementation, medium for user impact. State: Verified. Effort: medium.
- Evidence: `packages/render3d/src/navigation.ts` allows up to 250,000 cells and scans the complete open set to choose each A* node. `NavigationAgent3D.step` can run repeated searches for occupied destinations.
- Impact: large maps or multiple blocked agents may stall a fixed update. No representative timing is established by this audit.
- Proposed fix: establish measured frame budgets on representative maps and crowd sizes, then bound work or improve the search structure as measurements justify.
- Verify: publish repeatable p50/p95 update timings for reachable, unreachable and changing-obstacle scenarios, plus route correctness and bounded-work tests.

### SDLC-005 — Install hook silently changes Git configuration
- Severity: medium. Confidence: high. State: Verified. Effort: small.
- Evidence: `package.json` `prepare` executes `git config core.hooksPath .githooks` when `.git` exists and suppresses errors. `demo1` uses `npx http-server`, which can fetch a package if unavailable locally.
- Impact: installation can alter a contributor's checkout configuration without feedback; an optional demo command can introduce an unpinned network dependency.
- Proposed fix: make hook setup explicit and document its effect; use a pinned local tool or documented existing server for the demo. Preserve project hook policy.
- Verify: a clean install leaves Git configuration unchanged unless explicitly requested; demo startup works without an implicit download.

### SDLC-006 — Dependency and runtime coverage needs review
- Severity: medium. Confidence: high for coverage gap. State: Verified. Effort: small.
- Evidence: CI runs Node 20 and 22 while root development dependencies include Vite 8.4.4. Install behavior and the portal under both matrix versions were not tested. The renderer has a separate lockfile and dependency lifecycle. No trusted advisory scan was run in this audit.
- Impact: supported Node versions and security status cannot be inferred from the root matrix alone.
- Proposed fix: explicitly define supported Node versions per package, verify clean installs and portal startup for each, and add approved dependency advisory and license checks for all lockfiles.
- Verify: clean Node matrix passes actual supported commands and each lockfile receives a documented, reproducible advisory/license review.

## Recommended order and decision log

1. SDLC-001 and SDLC-006 together, to cover the new 3D package and dependency/runtime boundaries.
2. SDLC-003, to surface filesystem failures in the code workspace.
3. SDLC-002 and SDLC-005, then measurement-led SDLC-004.

2026-12-19: Initial audit recorded. All findings remain Open. Recommendations are not approvals. Existing staged and unstaged work is retained.

2026-12-20: Owner approved all six findings. Remediation is in progress. The root and Circus lockfiles originally reported two moderate and one critical advisory respectively. Kung Fu's original audit request returned an invalid package-tree error. Updated root, Circus and Kung Fu lockfiles reported zero advisories in npm's registry audit; renderer and 3D benchmark lockfiles also reported zero before changes. This is a point-in-time advisory result, not a security certification. The lockfile license report identifies `rollup-plugin-dts` as LGPL-3.0; legal compatibility was not evaluated.

The priority-queue navigation benchmark on this Windows Node 22.12.0 machine used 30 measured 64×64 searches after five warmups. The original implementation measured p50/p95 of 5.89/7.58 ms reachable, 2.01/2.88 ms unreachable and 5.01/6.16 ms with a changing obstacle. The revised search measured 2.18/4.35 ms, 1.40/2.52 ms and 2.38/2.97 ms respectively after adding segment collision checks. A later 12-agent run measured 20.53/22.52 ms for navigation agent updates and 19.98/22.19 ms for searches alone, above a 16.7 ms full-frame target and requiring further scheduling work for that workload. These are search timings, not complete frame timings or portable budgets. Reproduce with `node packages/render3d/test/navigation-benchmark.mjs` after building the renderer. Larger grids and full-game crowd budgets still require measurement.

2026-12-20 verification: Root tests and typecheck passed on Node 22; root tests passed on Node 20.19 on Windows. Renderer unit tests passed on both versions, and clean Node 20 renderer install and packed consumer passed. The Node 20 extended actor browser regression and the portal/office browser check passed. Circus and Kung Fu build on both Node versions. A clean Node 20 root and example dependency install passed; a normal Node 22 install preserved Git hooks configuration. Code Studio error tests and wizard parity passed. The 3D runner rejected an intentional failing sentinel in an isolated copy. The new CI jobs have not yet run on a clean Linux GitHub runner, so SDLC-001 and SDLC-006 remain Implemented. License metadata was inventoried, but license compatibility was not adjudicated. SDLC-004 has a verified incremental-search option with an explicit queue-entry budget. Synchronous NavigationAgent3D planning remains unbudgeted and must be scheduled explicitly for large crowds. The test-preparation output was moved out of Circus's managed content directory so the full test suite can be followed by a Circus build.

Final local verification: all five current lockfiles passed the exact CI advisory command with zero reported advisories; the benchmark package needed explicit name/version metadata to support lockfile-only audit. The license inventory reported no missing metadata in this environment. Node 20.19 and Node 22.12 root and renderer test suites passed on Windows; Node 20 actor browser regression passed with its experimental WebSocket flag, as did packed consumers and both example builds. The new Linux GitHub jobs remain unrun. An additional single 250,000-cell unreachable navigation search took 119 ms on this machine. That is one observation, not a p95 or a universal limit. Navigation remains synchronous and can exceed a frame budget for large searches or many simultaneous requests; SDLC-004 remains Implemented pending bounded scheduling. Existing staged whitespace findings remain untouched.

Follow-up navigation measurement: twelve incremental searches using 128 queue entries per search per update measured 1.22 ms p50 and 1.88 ms p95 per update across 30 runs on this Windows Node 22.12 machine, taking an average of 24 updates. These measurements cover search work only, not full game frames. Incremental search snapshots its inputs on the first step and must be restarted when obstacles change. Existing NavigationAgent3D remains synchronous. The maximum-grid guard and incremental equivalence and snapshot tests pass.

2026-12-20 bounded-planning and license follow-up: `NavigationAgent3D` now schedules primary, blocked-goal and detour searches with a per-agent node-operation budget (default 128) and reports `planning` until a route is ready. Tests cover cancellation, blocked goals, incremental fallback, controller collision and office simulation. The operation budget is not a wall-clock guarantee; obstacle setup, result handling and aggregate crowd cost remain workload dependent. On Windows Node 22.12, 30 measured 64-by-64 runs produced 1.20/1.82 ms p50/p95 for the first update of 12 planning agents and 1.50/2.80 ms for 12 incremental searches per update (25 updates on average). These are not complete-frame measurements. `rollup-plugin-dts` was replaced with MIT-licensed `dts-bundle-generator`; see [the dependency license review](DEPENDENCY-LICENSE-REVIEW.md) for scope and remaining distribution obligations. The old and new declaration bundles each expose 195 exported names.

2026-12-20 Linux verification: The CI commands ran in isolated Node 20.19.0 and 22.12.0 Bookworm containers against a copy of the current checkout: root install, typecheck, tests, build, all IDE journeys, Circus parity, packed runtime consumer, renderer clean install/typecheck/tests/packed consumer, dependency license inventory, five advisory scans and tutorial Chromium smoke all passed. The Node 20 run initially found a menu-journey filesystem adapter regression, and Chromium found the hosted Sprite and UI Studio runtime paths were invalid; both were corrected and rerun successfully. Chromium system packages were installed in the containers because these images do not include the GitHub runner browser dependencies. This verifies the job commands locally, not a hosted GitHub Actions run; actor and office browser fixtures remain outside the fixture-free 3D CI job as explicitly documented in that workflow.
