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

## Run 2026-12-21 — ownership and context cost

Revision 5cee30a on Windows, Node 22.12.0 and npm 10.9.0. At entry 68 tracked working changes and 17 untracked files from the demo audit, no staged changes. Scoped review of product boundaries, runtime duplication and authored source sizes. Prior IDs remain separate. No new dependency, security or performance certification. Measured non-test implementation files excluding declarations, generated manifests, distributions and vendors. The bundled Cannon file in Avatarium is third-party. Large data files need a provenance check before counting them as authored logic.

- SDLC-007 · High impact, high confidence, Approved. Neither modeler (Avatarium) nor Cinemo has root AGENTS.md. Current docs/ROADMAP.md describes ownership incompletely. Record the owner's three-way split at each entry point and check references and audit instructions across all three.
- SDLC-008 · Medium impact, high confidence, Open. SoundMixer.playMusic leaves activeMusicGain referenced on natural end. crossfade handles it correctly. Share source registration and cleanup, verify end and replacement order. Game.ts repeats key release handling around lines 902 and 923. GameViewport and WebGL2Renderer duplicate post-process defaults and clamps. Require focused audio, input and graphics coverage.
- SDLC-009 · Medium impact, high confidence, Open. src/UI.ts (1158 newline-separated rows) mixes widgets, focus management and dialogue. src/Game.ts (1137) embeds DOM input wiring. CollisionSystem.ts (736) mixes geometry, movement and spatial indexing. Split cohesive responsibilities, preserve all imports and test the packed library. Review tools/editor/editor.js (1410) and packages/create-maverick/lib/project.cjs (1454) separately for generated copy and deployment constraints.
- SDLC-010 · Low impact, high confidence, Open. Both TypeScript projects pass unused-local checks. Five intentionally empty Game input hooks have unused parameters. Keep public hooks. Inspect indirect references before removing candidates. Verify with noUnusedLocals and noUnusedParameters and the regression suite.

Decision log. Owner requests ownership documentation across three projects and Maverick maintenance. Prioritize shared fixes and focused module extraction with no breaking API or dependency change.

Owner approved duplicate fixes and cohesive extraction. SDLC-008 also covers inconsistent validation of arrays and nonobjects in Scene.addVisualPhysics and SceneSerializer. Verify both reject invalid inputs. Use the [architecture scale](../adr/0043-product-ownership.md#architecture-review-for-every-change) for subsequent audits.

### Follow-up and decision log

Owner selected duplicate fixes and focused file splits. See [MAV-143](../engineering/tasks/MAV-143.md) for checks. The decision applies to runtime and tools in Maverick and to documentation in Avatarium and Cinemo.

| Area | Before → after | Evidence and remaining cost |
| --- | --- | --- |
| Ownership (SDLC-007, Verified) | 1 → 0 | Checked README and default instruction entry points in all three working folders. The shared audit skill points to each project's ownership rules. Assistants must load these instructions. |
| Maintenance (SDLC-008, Verified) | 2 → 0 for reported defects | One visual physics rule for the runtime, scene importer and offline checker. Music playback and crossfade share end handling. CanvasInput owns key releases. PostProcess owns defaults. Regression, archive and browser tests passed. |
| Reading cost (SDLC-009, Verified for selected splits) | 1 → 1 | Game.ts went from 1137 to 793 rows, CollisionSystem.ts from 736 to 517, UI.ts from 1158 to a seven-row export list with six focused modules. Project CLI went from 1454 to 752. Editor went from 1410 to 1319 with the Play inspector extracted. See the [source map](../PROJECT.md). Review the remaining editor coordination and validateIndex when those workflows change. |
| Reachability (SDLC-010, Verified for scanned paths) | 1 → 0 | Both TypeScript projects passed unused locals and parameters checks. Retained public event hooks and marked ignored parameters. A single-occurrence declaration scan across runtime, editor, generator and example code found no confirmed orphan. This heuristic cannot prove reachability of every dynamic or public entry. |
| Verification | Unknown → 0 for selected checks | Local Windows and headless Edge results only. Physical device, external app acceptance, other browsers and security scanning remain outside this maintenance run. |

Generated gallery bundles, wizard manifests, compiled checker and scaffold files are distribution outputs. Update through their builders, keep runtime source in Maverick and avoid editing generated artifacts by hand.

### MAV-144 editor follow-up

SDLC-009 reading cost moved from 1 to 0 for the two flagged files. The scene editor entry went from 1,319 lines to 246. The four controller modules range from 231 to 342 lines. Each binding function groups handlers for one part of the editor and keeps their local state private. The project CLI went from 752 lines to 364. The index check now delegates paths, scenes, behavior and media validation. See the [source map](../PROJECT.md) and [verification record](../engineering/tasks/MAV-144.md).

The generator is the source for offline project tools. The standalone examples and wizard carry generated copies so a project can run before installing dependencies. The wizard sync check compares these files against the generator. Management keeps its own Play adapter for its existing debugger.

## Run 2026-12-25 · 0.19.0 shipment review

Baseline 1f3f10a on Windows, Node 22.12.0, npm 10.9.0, Git 2.47.1. At intake 111 modifications, 19 deletions, 98 untracked inputs and no staged files. Review includes the ten-engine extension after the earlier shipment audit. The owner explicitly requested fixes to all findings before committing. Address runtime correctness, public guidance, cleanup and package verification in that order. Preserve previous findings and consumer boundaries.

Reviewed status and both diffs, runtime entry points, asynchronous recovery, disposal, map input, imports, public guides and the CI → prepare → publish path. Among 61 changed runtime and declaration files (481,686 bytes), SoundMixer.ts was longest at 713 lines. Excluded from source metrics were 45 tutorial files (8,366,343 bytes including generated Three.js assets) and 12 benchmark records and images (2,481,563 bytes). Use the tutorial sync and spatial export inventory to regenerate bundles and retain dependency notices. The silent frames019.webm test fixture contains two synthetic colors and stays outside npm. No IDE, asset authoring or film production dependency.

| ID | Severity and confidence | State | Finding, correction and check |
|---|---|---|---|
| SDLC-011 | High, high | Verified | src/TileLayout2D.ts cell can stop advancing on infinite or very large coordinates. Reject unsafe indices before the bounded neighbor search. Check both projected axes and actual imported maps. |
| SDLC-012 | Medium, high | Verified | packages/render3d/src/graphics-session.ts change exposes recovery state through the switch result. Return a defensive snapshot including features. Mutate the result and verify recovery still selects the requested backend. |
| SDLC-002 | Medium, high | Verified | README and project guidance overstate WebGL2 requirements. Earlier timing reports describe superseded archives as current. Correct and validate links and installed examples. |
| SDLC-010 | Low, high | Verified | Renderer unused checks identified Vec3 in pose-evaluation.ts and identity in solid-geometry.ts. Remove unused imports and rerun both strict scans. |

### Decision and verification

All four findings above passed local verification. The tile regression rejects nonfinite and unsafe coordinates on either axis and rechecks a valid lookup. The installed browser test modifies returned preferences and feature flags before recovery and checks that the session retained its own state. Both TypeScript projects passed with noUnusedLocals and noUnusedParameters.

- npm run typecheck, npm test with build, bundle sync and parity, headless sync and license checks passed. The root suites passed 321 tests, renderer 425, physics contract 45, release and ledger group 26 and spatial and gameplay group 32.
- Both component consumers and the clean npm candidate installation passed. The installed integration check compiled 21 examples. The management build, five exports, 18 website script hashes and frozen G051 fixture verification passed. The [final evidence](../benchmarks/evidence-019.md#final-sdlc-audit) distinguishes browser checks on these bytes from previous performance runs.
- The exported portal and simulated stereo run passed, including Town desktop interaction and recovery from missing XR frames. The website smoke test passed. Relative links were checked across 401 Markdown files, resolving the scaffold guide against the installed package. Both Git whitespace checks and the final ledger, comparison and tutorial bundle checks passed.
- No new runtime dependencies. The earlier lockfile advisory results remain scoped to their original run. The targeted conflict and credential scan found no matches across 1,652 source and documentation files. The workflow grants OIDC to the publish job after CI and preparation. Confirm hosted environment and trust settings separately if changed.
- ADR-0043 review on the 0 to 2 scale. Ownership 0, duplication and dead code 0 in the reviewed fixes, reading cost 1 for SoundMixer.ts, local verification 0. No unrelated mixer rewrite. Physical hardware, matched competitor timings and visual sign-off are outside these local checks.

Include the new source files, fixtures, documentation and regenerated website assets with the tracked changes. Preserve the root version change in the master tip for 0.19.0. No commit, push or publication was performed.

## 1.0.0 promotion · 2026-12-25

Scope approved by the owner. Promote the audited SPEC-019 runtime without changing APIs, fidelity or acceptance thresholds. Preserve the measurements above under their original version. Review changes against 1f3f10a. No staged files, new dependencies or consumer repository changes.

| ID | Severity and confidence | State | Finding, correction and check |
|---|---|---|---|
| SDLC-013 | High, high | Verified | The CLI, mission, management example and public guides must agree on the release baseline. Management still requested 0.12.0. Aligned the two examples, root package and lock, generator, instructions and tutorial. CI now runs tools/qa/release-baseline.test.mjs before stamping. Both checks and the simulated 0.18 to 1.0 version reset passed. |
| SDLC-014 | Medium, high | Verified | tools/qa/performance019.mjs rejected an installed version other than 0.19.0. Read the candidate version from the package manifest. The 0.18.1 and 1.0.0 isolated installs ran together. The comparison correctly reported a timing failure, tracked separately below. |

The release workflow still requires the master push, full first-parent history and passing CI. The prepare summary now checks the assigned version and reports the exact archive name, size and SHA-512. Executed the summary locally against the tested manifest. The hosted environment, npm trust, actual publication and registry propagation cannot be established by the local run.

The five dependency audits returned zero reported vulnerabilities. All 351 files installed from the candidate matched the working build. The final archive differs from the audited 0.19.0 archive in package.json, README.md, docs/AI-GUIDE.md and dist/render3d/passes.js. The additional runtime correction below preserves all declarations. ADR-0043 ownership, duplication, reading cost and local verification for these changes each score 0. Retain the earlier SoundMixer review separately.

### Teaching and demonstration review

| ID | Severity and confidence | State | Correction and verification |
|---|---|---|---|
| SDLC-015 | High, high | Verified | Beacon Reach showed that WebGPU inverted the content of screens on 3D surfaces. packages/render3d/src/passes.ts reverses only the affected offscreen projection. The asymmetric parity fixture checks the image and picking against WebGL2. The final installed package passed both paths. |
| SDLC-016 | Medium, high | Verified | examples/spatial/build.mjs rewrote the first Office source link instead of the script URL. Restrict the replacement to the script attribute. All eleven hosted guides and the gallery checks passed after rebuilding. |
| SDLC-017 | Medium, high | Verified | The two-file README game and installed AI guide now provide an ordinary TypeScript path from an empty directory. Strict type checking, Vite production build, browser drawing and the Hit action passed with the 1.0.0 archive. |

The four new gallery entries use the engine's existing public controls, views, physics, navigation or map operations. The optional camera reference stays on the local device. Game code, model files, test media and Cinemo production tools stay outside the package. The [release evidence](../benchmarks/evidence-019.md#stable-release-candidate) records the remaining external checks.

**SDLC-018 · High severity, high confidence · Deferred by owner.** The moving tabletop interval check in packages/render3d/test/render-table-bounce.mjs exceeded the p95 budget in the final comparison and isolated runs. The prior development archive missed in the paired run as well. Root cause unknown. Keep 16.67/25 ms and original rendering settings. See the [comparison evidence](../benchmarks/evidence-019.md#stable-release-candidate). The owner parked timing and quality testing while multiple processes are running. Retain the miss for the next quiet-machine test. Camera Study completed playback on Performance and Low in an isolated browser. This functional check does not clear the 1080p target.
