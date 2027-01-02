# Maverick SDLC audit

## Windows migration review · 2 January 2027

Engine scope, c5e2795 → 7280afd, 362 changed files including newly tracked sources and generated site bundles. Ownership and reuse 0 (engine-only changes), maintenance 1 (Windows counters in gpu14-memory.mjs and private fixtures), reading cost 1 (510-line brush.test.mjs, review fixture boundaries on resumption), verification 2 (known frame, memory and exact-image regressions). [Disposition and receipts](../engineering/tasks/MAV-166.md#ultron-freeze). No workflow or dependency change for migration.

The first Husky attempt correctly refused whitespace in generated shader literals. Three mixed line endings were normalized before that attempt. Encoded the 35 affected lines across nine bundles with equivalent JS whitespace escapes. TypeScript parser compared the resulting template values to the originals. No source artwork changed. Eight hook checks then passed. Keep future regenerated shader text equivalent and recheck staged whitespace. CI runs portable checks on pull requests and via the master release workflow. A checkpoint branch alone does not exercise hosted CI.

## 2027-01-02 · 2.0.0 buf15

The [candidate record](../engineering/tasks/MAV-166.md#buf15--2-january-2027) identifies the tested archive. The installed package passed the size checks at 930,430 archive bytes and 3,530,339 installed bytes. Blank and Room startup measured 613,844 and 729,555 compressed bytes. Clean consumer, portable tests, local browsers, four game smokes and the code-only portal rebuild passed. These results cover package operation. They do not qualify all rendering costs or authorize publication.

The [game measurements](../benchmarks/gpu14.md#buf15--2-january-2027), [shadow pixels](../benchmarks/transitions13.md#pixel-review--2-january-2027) and [stereo checks](../engineering/tasks/M14-07.md) remain release blockers. A traced stereo test previously used the selected transfer method for both sides of its initial comparison. The corrected test always takes the first image from direct readback. Untraced failures are unaffected. Partner approvals, headset measurements and post-publication checks remain separate.

## 2026-12-31 · M14 consumer and GPU cutover checkpoint

Base c5e2795 plus local changes, Windows, Node 22.12, npm 10.9. No staged changes at entry. Scope includes the engine, standalone exports, package guides, gate scripts and hosted workflow call chains. Partner checkouts are read-only. See [consumer ledger](../engineering/tasks/M14-consumers.md) for fixed inputs, acceptance and rollback. Scores apply to this checkpoint only.

| Area and owner | Score | Evidence and disposition |
| --- | --- | --- |
| Rendering and migration · engine | 2 blocking | M14-GPU-01 and SC-MAV-PRISM-01. Partial game comparisons cannot qualify the release. Require matched mixed-game images, resource lifetime and timing plus the entire [migration ledger](../engineering/tasks/M14-GPU-01.md). Corrected the conflicting legacy adapter instruction. An older Office measurement could resolve a self-reference from the workspace. Exclude it. The corrected isolated builder enforces a manifest and rejects outside modules. |
| Reuse · engine | 1 attention | M14-UI-01 shares text wrapping through layoutScreenText. M14-AUDIO-01 uses SoundMixer, M14-LIFE-01 the existing game lifecycle and M14-DIAG-01 the existing profiler. Require browser and packed checks before adoption. |
| Packaging · engine | 1 attention | Isolate temporary TypeScript consumers from ambient repository types. Assert that all three migration guides ship and compile their public imports. Require a clean package build and the frozen size checks. |
| Local and hosted checks · tooling | 0 clear | Husky at .husky/_ runs check:commit. Hosted CI and publish checks stay portable. The initial shell sandbox prevented one hook test. The separate local hook and release checks passed 7/7 including rejection of a deliberate failure in a disposable repository. No bypass. |
| Dependency scope · engine | 0 clear | Root npm audit reported zero advisories on this lock. Dependency license check passed. No new runtime package. |

Keep prior release evidence intact. Repeat the relevant browser checks on the exact archive after any renderer or build change. Ownership and architecture scores do not grant visual approval.

## 2026-12-30 · 1.3.0 working tree

At entry b7092e2b5a1c5ebcb4b8c4b0956655f42e4770fe on Windows, Node 22.12.0 and npm 10.9.0. No staged changes. Reviewed the inventory of 184 changed tracked paths and 145 untracked entries, release scripts, workflow, runtime and QA diffs, imports and affected callers. Independent reviews covered XR, sessions and CI. Preserve unrelated changes, the [existing acceptance matrix](../SPEC-1.3.0.md) and [consumer checkpoint](../engineering/tasks/CONSUMER-CHECKPOINT.md).

### Findings in remediation order

All findings have high confidence. Runtime fixes belong to Maverick Engine. QA and CI belong to engine tooling. Each row names its regression check. No partner changes.

| ID | Severity and effort | Evidence and impact | Remediation and acceptance |
| --- | --- | --- | --- |
| SDLC-023 | High, small | xr/input.js begin and cancel allowed squeeze hit testing while disabled and repeated a held menu press or turn on return. | Gate squeeze before invoking game code. Keep physical latches until neutral or disconnect. xr-input.test.mjs must suppress overlay events and accept a fresh deflection. Headset review remains separate. |
| SDLC-024 | High, small | render3d/server.mjs serve could combine an installed renderer with checkout engine, Three.js or legacy character modules. | Resolve consumer routes from the installed path. Require the consumer sentinel files and a 404 on an absent addon in installed-routes13.test.mjs. Keep an explicit dependency directory for controlled comparisons. |
| SDLC-025 | Medium, small | tutorial-smoke.mjs accepted an absent page via the Vite fallback. CI omitted three relevant QA suites. | Serve multiple pages without SPA fallback. Require a missing page to return 404 and all seven real pages to load. Add route, tutorial and cleanup tests after build on Node 22. |
| SDLC-026 | Medium, small | settings-matrix13 returned before server shutdown. A throwing socket close in with-test-browser could strand the child. | Reuse bounded closeServer in five callers. Reject timeouts through normal cleanup. Verify child exit, profile removal and server closure on success, assertion error, socket failure and timeout. |
| SDLC-027 | High, medium | R13-02 packed video11 failed at 0.5 s. Chromium reported ready while the first draw still showed frame 0 twice in 192 seeks. | [Paused presentation](../benchmarks/repeat13.md#paused-video-presentation). Require frame 12, cancellation during the wait, independent snapshots and exact replacement after a queued seek. |
| SDLC-028 | Medium, small | Viewport loading, cast validation and duplicated camera presentation setup increased maintenance cost. | Extract prepare-glb.ts and actor-validation.ts, preserve exports and share presentFrame in cinematic/views.js. Verify installed loading, camera preparation, delivery, API imports and starter builds. |

### Scope and residual risk

[Architecture scale](../adr/0043-product-ownership.md) after cleanup. Ownership and reuse 0. Maintenance 1. Reading cost 1. Verification 2 for unresolved release gates. No duplicate runtime was added. The initial 86 changed runtime and QA source files had no matching nine-line windows above 140 trimmed characters. Semantic review found the duplicated presentation lifecycle despite that result. The scanner counted 562 → 503 split lines in index.ts and 504 → 463 in actors.ts. The 338-line viewport factory still groups shared mutable renderer state. Its public types and lifecycle remain under review. Preserve the direct validation imports for streaming and room playback. Clock and resolution diagnostics no longer open an unused baseline. AGENTS.md now gives delegation and handover instructions in one section, reducing the file by 281 characters without removing approval or ownership requirements.

The audit inventory included 65 present tutorial outputs, 10,286,006 bytes before bundle synchronization. Excluded generated bundles, binary data and vendor code from source duplication checks. The changed-path scan found no new model, artwork, audio or font files. Use the existing tutorial build and sync:circus-bundle for generated JS. Preserve the [dependency and license record](DEPENDENCY-LICENSE-REVIEW.md). The root lock diff changes the package version only. A local scan of changed authored text found no matching common private key or token patterns, and local Markdown file links resolved. No external advisory scan, license recertification, remote CI, publishing or hardware acceptance was performed. No security certification is implied.

### Verification · 30 December

SDLC-023 through SDLC-028 are **verified locally** for the engineering checks above. The first focused run failed the new XR, consumer route and missing page cases. After correction all three passed. The first packed video11 failure and the before/after numbered-frame results remain linked under SDLC-027. The timer branch was exercised with controlled scheduling. No real hidden-tab, headset or artistic acceptance is inferred.

- npm run typecheck and npm test including npm run build passed. Root, headless and project tests 353. node packages/render3d/test/run-unit.mjs passed 560. node --test tools/qa/*.test.mjs passed 78. npm --prefix examples/spatial run test:town:unit passed 27. Total 1,018. The bundle guard initially rejected stale JS. Ran npm run sync:circus-bundle and verified npm run check:circus-bundle again after the last build.
- npm pack --ignore-scripts followed by an isolated offline npm ci installed 1.3.0 SHA-256 40fafc542d79ac8a1dc65e46d79f001adb4cba36a2a079855a022404ea9d6c6a, 874,387 bytes packed and 3,315,432 installed. All 454 dist files matched. Of these only render3d/game-video.js changed since the failed 9cb837c1 probe. Checked 312 expected functions, prepareGLB and 11 guide imports. The checkout and isolated 1.1.0, 1.2.1 and candidate installs used byte-identical Three.js 0.180.0 module, core, GLTFLoader, BufferGeometryUtils and SkeletonUtils files.
- With MAVERICK_RENDERER_DIST set to the installed dist/render3d, run node packages/render3d/test/browser.mjs separately with --actors --actor-worker=baseline, --delivery and --render-suite=video19. These passed. node tools/qa/browser-matrix12.mjs --installed13 <consumer> passed M1–M7, negative controls, 600 steps and 20 restarts. node tools/qa/tutorial-smoke.mjs passed seven pages. All [13 isolated starters](../engineering/tasks/MAV-164-starters.md), 39 size limits, 13 launches and both initialization checks passed. No matching owned browser processes or new Edge test profiles remained. Git working-tree and cached whitespace checks passed.
- Local logs use .artifacts/r13/audit13-* for the initial reproduction and audit14-* for the corrected **1.3.0** package. These are local run labels. The audit does not clear the [ordinary RTX discrepancies](../benchmarks/transitions13.md), [six-actor timing](../benchmarks/parts13.md), hardware, visual or publication gates. Earlier measurements retain their original digests.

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

Superseded for local checkouts by SDLC-029 on 30 December. The owner now requires automatic setup. Announce installation, reject custom hook paths, fail on errors and leave package consumers alone.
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

## Run 2026-12-27 · 1.1.0 pre-release review

Windows, Node 22.12.0 and npm 10.9.0. Base `eee2b5a9c3096b5ea22eda53c30fb8a8a4be5619`. Reviewed 249 staged files (+45,017/−32,029), six additional working edits (+30/−1) and the untracked 1.2.0 plan and MAV-158 before writing this record. The 1.2.0 work stays on hold. Relative paths below start at the repository root. No change to previous decisions or approvals.

### Changes since 1.0.0 and ADR-0043 scores

- Ownership 0 for the reviewed paths. Follow `src/GameShell.ts` → `src/DeviceScoreMenu.ts` → the host runner → `packages/render3d/src/device-benchmark.ts`, `device-workload.ts` and `device-score.ts`. The host supplies the game requirements. Engine code measures, validates and reports. Abort and timeout paths remove listeners and release the workload. The player gets a generic failure message. The UI discards the cause, so host diagnostics must capture it before rethrowing. No model authoring or film production dependencies found here.
- Maintenance 1. CI and the local Town script enumerate different test groups by hand. See SDLC-019. Retain public production exports, dynamically selected backends, compatibility readers and XR entry points. No confirmed dead API from this sample. Whole-program reachability unknown.
- Reading cost 1. Counted 296 authored JS/TS files under src and packages/render3d/src excluding declarations. Seven exceed 500 newline-separated rows, including Game.ts (848). Of 49 staged source files only actors.ts (501) crosses that threshold. TypeScript syntax tree spans for createSceneViewport (280), mountGameShell (278) and createCameraBank (248) warrant targeted review when next edited. Keep public entry points stable. Size alone does not justify a release refactor.
- Verification 2 for complete visual acceptance. See SDLC-020. Physical qualification unknown. [SDLC-018](#teaching-and-demonstration-review) remains deferred. No timing target changed.

### Findings and recommended order

| ID | Severity, confidence and state | Evidence, impact, proposed action and completion check |
| --- | --- | --- |
| SDLC-019 | Medium, high, Open | `.github/workflows/ci.yml` lines 32 and 101 and `examples/spatial/package.json` test:town omit `town/quality.test.js`. A failure to wait for both headset views on entry or re-entry could pass release CI. Use one Town unit test command after candidate installation in CI and locally. Verify both run the named test and fail if either viewport is accepted early. Small. |
| SDLC-020 | High, high, Open | [SPEC-1.1.0](../SPEC-1.1.0.md#v11-01--hair-rendering) has 15 unticked acceptance rows. Some have partial evidence in [MAV-155](../engineering/tasks/MAV-155.md). These are not 15 missing implementations. Reconcile each row to a specific fixture, result or blocker before declaring acceptance. [AV11-03](../benchmarks/avatarium11.md#av11-03--inspect-small-webgpu-features-separately) reports four fixed crops over 2/255 (worst 2.656), despite all 12 tracked readings passing. Keep both measurements and isolate the surrounding surface before changing shading. Require the pinned asset inputs, ten visual decisions and separate hardware and timing results or explicit deferrals. See [the export request](../benchmarks/avatarium-celia-review.md). Large, depends on inputs and owner review. |
| SDLC-021 | Medium, high, Open | `docs/AI-GUIDE.md:199` links to BROWSER-ASSET-DELIVERY.md and `README.md:148` links to docs/tutorial/index.html. Neither target ships in the tarball. Installed readers lose the asset guide and tutorial. Use durable public URLs or ship the guide and adjust the package allowlist. Check relative links against extracted files in CI. Small. |
| SDLC-022 | Low, high, Open | Staged whitespace check reports CRLF and generated bundle noise. With CR at EOL allowed and docs/tutorial excluded, `docs/CHARACTER-PREPARATION.md:65` still has a blank line at EOF. Trim that line, rerun the scoped diff check and report generated output separately. Avoid formatting bundled shaders. Small. |

### Evidence and limits

Tested the working files in an ignored copy, with local build tooling. No artwork generated or replaced. No live registry, cloud environment, remote CI, device, full browser suite, sibling project or publication run. Earlier visual and performance evidence above is historical.

- `npm run typecheck`, `npm run build`, `npm run typecheck --prefix packages/render3d` and `npm test --prefix packages/render3d` passed (466 renderer tests). The initial `npm run check:circus-bundle` differed only in three generated dependency path comments when resolving Three.js from the parent. With Three.js 0.180.0 local to the copy, the normal rebuild and unchanged check passed.
- `npm test` built and passed 246 core tests, then stopped on missing Kung Fu esbuild in the copy. Supplied its existing esbuild and platform package. Replayed the remaining commands separately with `node tools/qa/run-node-tests.mjs examples/controller/*.test.mjs examples/circus/test/*.test.mjs examples/kungfu/test/*.test.mjs` (42 passed) and `node tools/qa/run-node-tests.mjs packages/create-maverick/test/*.test.cjs` (40 passed). The original combined command was not rerun.
- `node --test tools/qa/npm-release.test.mjs tools/qa/release-baseline.test.mjs tools/qa/demo-guides.test.mjs examples/spatial/town/quality.test.js` passed 30. The isolated copy used `npm pack --ignore-scripts --offline --json`. Archive 849,745 bytes, SHA-256 `bb2b6b96df8c5fc7bf03b46916de2c986d74c997033e78c6b51674fa695b7c68`. Only README.md differed across 388 entries compared with the previous local candidate. The archive includes unstaged README edits. Reproduce the final digest from the actual release revision.
- An empty consumer lacked cached Three.js metadata. Used `npm install --offline --ignore-scripts --install-links` with the archive and the local Three.js 0.180.0 package. Checked 14 export keys and 280 functions via requiredAPIs in tools/qa/check-npm-consumer.mjs. Registry integrity testing requires publication. A relative file scan found zero missing targets among 921 references in changed repository Markdown. It excludes anchors and remote availability. See SDLC-021 for the installed package.
- `node tools/qa/dependency-licenses.mjs` found no missing metadata across six locks. Root and renderer resolved entries carried registry URLs and integrity values. Only optional fsevents in the root lock declared an install script. No root install hook. Offline npm audit cannot establish current advisory status. Leave live checks to CI. Reviewed the master push → reusable CI → prepare → publish chain, manifest digest, exact-package retry and disabled install scripts in tools/qa/npm-release.mjs. The baseline changes from 1.0.0 to 1.1.0 on the first version-changing master commit. Environment approval settings, trusted publishing and registry availability are unverified.
- Tracked tutorial tree 184,570,745 bytes. Selected media extensions total 215,924,232 bytes across 197 files, overlapping the tutorial. Excluded both from source counts. Preserve demo attribution, Avatarium tier manifests and existing asset terms. Dependency metadata does not establish asset rights. Check built tutorial parity through the existing bundle command. `git diff --check` passed before this record. `git diff --cached --check` did not. See SDLC-022.

### Decision log

Audit only. Recommended first batch is SDLC-019, SDLC-021, SDLC-022 and evidence reconciliation for SDLC-020. Preserve unverified rows and the owner's performance deferral. No product changes approved in this review.

2026-12-27 follow-up. Owner approved SDLC-019 through SDLC-022. Preserve all assets. Hardware and performance testing remain deferred.

### 1.1.0 correction and retest

| ID | State | Evidence |
| --- | --- | --- |
| SDLC-019 | Verified locally | CI after candidate installation and local test:town share test:town:unit. The existing Node runner discovers every Town unit file. Expanded quality.test.js to check both dimensions on both eyes and successful re-entry. In an isolated copy, bypassing either eye's guard independently failed the named regression. Restoring the original implementation passed all 21 tests. |
| SDLC-020 | Implemented, full visual acceptance open | [All 15 rows reconciled](../benchmarks/portrait11.md#acceptance-review). V11-07b verified against saved data. Fourteen rows still have partial, external or deferred conditions. The four [fixed-region differences](../benchmarks/avatarium11.md#fixed-and-moving-regions) remain visible in the record. The available motion report contains region averages without the paired pixel and surface data needed to isolate the cause. Keep verification at 2 for full visual acceptance. |
| SDLC-021 | Verified locally | README and AI guide now link to the repository. npm-candidates.mjs checks installed Markdown against the archive inventory. Both original missing targets fail the new negative test. All three shipped Markdown files passed. Remote availability was not tested. |
| SDLC-022 | Verified in working tree | Removed the extra blank line in CHARACTER-PREPARATION.md. Both `git diff --check` and `git -c core.whitespace=cr-at-eol diff HEAD --check -- . ':!docs/tutorial'` passed. Generated tutorial bundles were left unchanged. The earlier staged snapshot predates these corrections. |

The isolated Windows retest passed 919 tests on Node 22.12.0. Root `npm test` ran the normal build and 328 checks. Renderer tests passed 466, physics contract 45, Town 21, release and guide checks including gameplay and spatial audit 47, ledger and crowd validation 12. Root and renderer typechecks, `npm run check:circus-bundle`, `node tools/qa/sync-headless.mjs --check` and the offline physics consumer passed. Only the isolated test copy was built. No game assets, captures or reference data were regenerated.

The corrected archive contained 388 files and 849,756 bytes, SHA-256 `667af5b509df0871e6ec411f01bc910141c4dc8be7a605b4eb55945424669fbd`. An offline install with local Three.js 0.180.0 passed the 280 API checks, ESM imports, CommonJS root, dist and physics imports, and strict NodeNext declaration probes. The nested test directory initially inherited unrelated parent Three.js ambient declarations without GPUTexture. Restricting type roots to the consumer's own node_modules/@types passed without skipping library checks. No new browser captures, performance runs, hardware tests, registry operations or hosted CI runs. This digest describes the tested working files, including the README edits.

## Final 1.1.0 engineering checks

SDLC-020 follow-up. All eight [Maverick engineering checks](../engineering/tasks/MAV-155.md#final-engineering-retest) passed. Six complete acceptance rows closed. Eight [conditions](../benchmarks/portrait11.md#acceptance-review) retain input, visual, device or measurement requirements. No change to thresholds.

The isolated build passed both typechecks and 921 Node tests (328 root, 468 renderer, 45 physics contract, 21 Town, 59 tooling and spatial checks). Headless sync, tutorial bundle parity and the offline physics consumer passed. The tutorial engine JavaScript was synchronized for CI. No artwork, models, captures or reference data were regenerated.

The installed 1.1.0 archive contained 390 files and 850,994 bytes, SHA-256 245bedfcfc481a7f13d4dd9f6834bb4794ab766df82818958526934d5f579e3c. The clean consumer passed 280 API checks, ESM, CommonJS and strict NodeNext declaration checks with Three.js 0.180.0. Six in-memory browser suites passed. The WebGPU adapter uses a Three.js internal winding hook. Repeat the edge and orientation checks on Three.js upgrades. Physical testing, performance qualification and owner approval are separate.

## 2026-12-30 · Local gates and hosted runners

Entry b7092e2, 0 staged, 194 tracked changes and 178 untracked paths. Windows, Node 22.12.0, npm 10.9.0. Authority is the mandatory local verification instruction in AGENTS.md. Engine tooling owns both findings. High severity, high confidence, in progress.

- SDLC-029. The local .githooks/pre-commit path runs typecheck, test and build, with a second build through pretest. No Husky or staged lint. Keep all three checks, move the full set to pre-push and run lint, type and focused units before commit. Verify a new local install and a deliberately rejected Git hook without committing. [Husky installation](https://typicode.github.io/husky/get-started.html), [usage](https://typicode.github.io/husky/how-to.html), [releases](https://github.com/typicode/husky/releases) and npm metadata identify husky 9.1.7, MIT, Node ≥18, no runtime dependencies. Pin development use only. The original native hook lacks automatic install, and another manager would violate the explicit Husky requirement. Check lockfile integrity, local hooksPath and pack isolation. Keep setup:hooks as the repair command. No registry consumer should install Git hooks.
- SDLC-030. ci.yml directly launches the tutorial and browser matrices. Both workflows indirectly reach npm-candidates.mjs via verify:npm or --verified, then render(), checkStartupGraph/play and checkHeadlessGame/play. Preserve archive integrity, consumer import/type/build and release ordering on hosted runners. Preserve full local qualification including both browser matrices, startup limits, generated games and physics samples. Test the portable path without browser access and the local path with a packed install. Hardware confirmation stays distinct from software smoke evidence.

### Verification record

**SDLC-029 verified locally.** The development lockfile matches the npm integrity for husky 9.1.7. Root npm audit reported zero vulnerabilities. [Local setup](../engineering/npm-release.md#prepare-and-inspect) sets core.hooksPath to .husky/_ and refuses to overwrite unrelated hooks. A fresh temporary Git repository with source, hooks, manifest, lockfile and TS configuration installed 69 packages through npm ci. Git hook run pre-commit passed in 18.3 seconds cold and 4.8 seconds warm. Adding an invalid number assignment under src produced TS2322 and exit 2. Removing the probe restored a pass in 5.6 seconds. An initial harness expected exactly exit 1. Corrected the assertion to require the actual type error and nonzero exit. No commit or push was made. The [portable gate tests](../../tools/qa/local-gates.test.mjs) verify custom hook protection, pre-commit rejection, pre-push dispatch and the workflow split. Git for Windows required its normal shell outside the restricted test sandbox.

**SDLC-030 implemented.** Hosted root tests retain engine and demo units. Full starter tests stay in npm test. Renderer and physics-contract unit checks, public declaration compilation, guide examples, dependency and package checks remain portable. Release prep retains the npm dry run. Both hosted archive construction and minimum-Node reuse select portable checks. Local qualification retains the installed runtime checks, both startup profiles, full generated starter, tutorial smoke, installed archive and standalone browser matrices. Do not infer native GPU performance from the software browser controls.

The first Windows wrapper invocation dropped the local-only and portable flags. npm performed one dry run, then the invalid browser sentinel rejected rendering. No upload occurred. Use npm.cmd when passing flags from PowerShell. The new local command invokes the candidate script directly with local-only. Browser consumers and candidate scratch directories have explicit cleanup on failure. The portable check passed with an invalid browser path. Release and device acceptance remain separate.

**SDLC-030 verified locally.** Dirty b7092e2, Windows, Node 22.12.0, 1.3.0 archive SHA-256 `f8a89e35a1d44284bafb49026fc91a3c1b22ca34f8e8552ed7d48d2b05217f32`, 885,516 bytes. npm test passed 272 engine, 43 demo and 40 starter checks. Tutorial bundle matched. npm run qualify:local passed 16 release tests, 45 installed runtime tests, both consumers, generated starter and the tutorial. Installed Chromium 161.0.8219.4 passed M1–M7 and deliberate mismatch controls. Chromium, Firefox 162.0.1 and WebKit 27.2 passed the local matrix including 600 steps, 20 restarts, player input, recovery, loading and Office. The same archive passed --verified --portable with CHROME_BIN set to an invalid path on Node 22. No test-owned browser remained and the package scratch directory was gone. Neither a hosted run nor a new Node 20 run is claimed. Requalify on changed bytes. Release performance, visual and hardware checks remain independent.

**SDLC-031 · 30 December 2026 · consumer brief.** Windows, Node 22.12.0, npm 10.9.0, b7092e2 plus working tree. At entry 31 deletions, 168 modifications, 188 untracked entries and no staged edits. Focused follow-up to SDLC-029/030. Confirmed .husky/_ active, pre-commit and pre-push invoke the existing checks. Both hosted workflows use portable candidate checks while qualify:local retains browser verification. No hook, dependency or hosted workflow change in this follow-up.

Generated AGENTS.md pointed at the installed AI guide but did not require the new consumer capability brief. The template now directs readers to the installed heading before planning and requests evidence of owner, reuse and gaps. The packed consumer check enforces both ends of that link. No duplicated producer manual. Ownership/reuse, maintenance, reading cost and verification score 2/2 each for this instruction change. Actual product adoption remains separate.

npm run verify:npm -- --local-only --portable rebuilt the same f8a89e35 archive above and passed all 16 release tests. Sandbox npm failed ENOTFOUND during installation. With npm_config_offline=true and npm_execpath set to the installed npm CLI, node tools/qa/npm-candidates.mjs --local-only --portable passed both fresh sprite and rig consumers using the local cache. Installed size 3,354,647 bytes, archive 885,516. Six tests passed via node --test tools/qa/ownership.test.mjs tools/qa/release-baseline.test.mjs. No visual or publishing claim.
