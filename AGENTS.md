# Maverick Game Engine — agent entry point

- **Consumer capability preflight:** Read the [Morville consumer capability brief](https://github.com/Morville-Studios/maverick/blob/master/docs/AI-GUIDE.md#morville-consumer-capability-brief) in Maverick's local or installed AI guide before planning any shared feature. Inspect actual installed APIs and delivered Avatarium manifest/sidecars or Cinemo outputs, record owner, reuse and only the real gap; no duplicated production implementation. Producer documentation is authoritative; keep the packaged brief current and pass it to new consumer projects.

For skin, hair or reverse seek changes, review the [Cinemo skin comparison](docs/ROADMAP.md#cinemo-skin-response) and [coverage report](docs/ROADMAP.md#cinemo-hair-coverage-investigation) and record matched evidence before closing it.

## Mandatory technology due diligence before recommendations

All agents, including architects, planners, implementers and reviewers, must research and compare technology choices before recommending, approving, designing or implementing a new capability, dependency, upgrade, replacement or workaround. Do not treat the first package, familiar implementation, registry result or historical recommendation as the answer.

1. Inspect the actual installed versions, lockfiles, public APIs, existing project capabilities, upstream dependencies and product ownership first. Establish whether the requirement is already solved by the project, its supported dependencies, an upstream fix or an established implementation. Do not rebuild a solved problem.
2. Consult current primary maintainer sources: official documentation, package registry, repository releases/changelog, migration guides, lifecycle/support status, security advisories and relevant issue reports. Confirm the current supported stable release LINE and actual package names, including renamed, split, deprecated or successor packages. A registry's latest tag is only latest for that package; it is not proof that no newer architecture exists.
3. Compare serious alternatives: reuse existing functionality; upgrade or adopt an upstream-supported dependency; use another maintained technology; or implement in-house. Evaluate each against the actual requirements, quality/correctness, security, maintenance cost, licensing, runtime/platform and consumer compatibility, measured performance, packaging and migration/rollback cost. Prefer proven solutions and current supported stable versions for new integrations, not novelty or version numbers alone. Existing pins must not be upgraded automatically. If proposing an older line, explain the concrete verified blocker and the conditions for reconsidering it.
4. For a suspected dependency limitation, check whether upstream already fixed it or provides a supported path before starting custom patches. Reproduce the issue against the installed version and, where authorized, a bounded candidate version; compare like-for-like. Preserve shared product boundaries and avoid consumer-side forks or duplicate engine fixes. Do not claim superiority, compatibility or security without evidence; distinguish documentation, observed tests and unknowns.
5. Before seeking owner approval, record the dated evidence (official source links, exact package and versions, installed baseline, alternatives considered, specific trade-offs, recommendation and bounded verification/rollback plan) in the relevant task, ADR or research record. If primary evidence cannot be obtained, explicitly say what is unverified and do not present a speculative recommendation as a completed review. Reviewers must flag missing due diligence as a blocking decision-quality issue. After authorized implementation, measure against the unchanged baseline, test actual consumers, preserve successful behavior and document the verdict.

This is a mandatory decision gate, not permission to install, upgrade, rewrite, change scope, publish or consume paid services without the existing owner approvals. Apply the research before recommending work, not after implementation has already consumed time.


Maverick is an AI-first engine. Keep game creation, validation, testing and builds possible using the [headless project workflow](docs/MAVERICK-016.md). [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) consumes the published engine. Keep the Studios, visual wizard, editor service and human debugging interface in that product. Never make engine or game code, CI or package preparation depend on the IDE.

Maverick owns generic runtime physics, animation playback, material rendering and scene performance. Avatarium creates models and animations, constructs and fits garments, corrects garment collisions, defines cloth behavior and bakes animations. Cinemo directs shots and produces films. Follow the [ownership decision and architecture review scale](docs/adr/0043-product-ownership.md) for every task.


## Mandatory blocker triage and persistent execution

**Execution authority within an explicitly approved goal.** The owner expects the agent to exercise professional judgment rather than request approval for every routine decision. An authorized goal includes the necessary in-scope research, reversible implementation, correction, testing, locally measurable efficiency improvements that preserve quality and compatibility, documentation and independent verification. Use necessary in-session verification agents when available within the existing allotted usage and authorized scope; no repeated owner confirmation is needed merely to perform a required verification step. Choose the lowest-cost sufficient method but never omit required quality checks solely for convenience. Give informational progress reports, not permission questions for ordinary work. Preserve approval gates for new spending or credits, separate paid tasks, scope expansion, major dependency/architecture changes, breaking compatibility, irreversible actions, external communications, commits/pushes and publication where required. A goal is not an unlimited financial authorization or permission to resume a paused goal. If a real approval gate arises, park only that affected item and continue independent work.


Treat a goal as a portfolio of tasks and dependencies, not a single all-or-nothing approval. An open question, failed test or acceptance check blocks only the specific work that actually depends on it. All agents must apply this workflow throughout an authorized goal:

1. Verify before escalating. Read the relevant task record, prior decisions, permitted external assets, installed packages and public APIs. Reproduce the alleged missing capability or failure when feasible. Never describe an uninspected asset, untested API, assumption or unknown as unavailable. A specific permission denial is not authorization to bypass it; identify precisely what cannot be accessed.
2. Classify each issue as self-resolvable, nonblocking, a task-specific blocker, or a verified whole-goal blocker. Record the evidence, affected task IDs, exact missing input or decision, owner, safe fallback and work that can continue. Distinguish implementation, technical verification, independent review and owner/creative acceptance; missing final acceptance does not block preparing the implementation or other independent checks.
3. Resolve self-answerable questions independently from authoritative sources. Park nonblocking questions in the task tracker and continue immediately with all independent, reversible work within the approved scope. Where useful, prepare disposable fixtures or conditional alternatives, label limitations honestly, and preserve the acceptance gates. Do not repeat a question already answered or demand authorization already granted.
4. Keep a pending-decision list and revisit parked work at meaningful checkpoints or when the missing input arrives. Ask focused, batched questions only when the answers materially affect a decision. An approval request may be needed for a restricted action; do not perform it without approval, but continue the unrelated authorized work instead of ending the run. Never weaken or mark an unmet criterion complete.
5. A whole-goal stop is permitted only for explicit owner pause/cancellation, a demonstrated resource/platform/usage blocker, a safety or scope boundary affecting every remaining feasible action, verified completion, or after checking and exhausting all independent authorized work. Before reporting "blocked", enumerate the remaining items, show evidence why each cannot proceed, and state the smallest genuine decision or prerequisite needed to resume. Otherwise continue rather than return a final status. Reviewers must reject unsupported blockers and premature goal termination.

Preserve scope, dependency order for genuinely dependent tasks, accepted quality gates, user data and approval requirements. This rule authorizes neither additional expenditure, dependency changes, publication, new goal scope nor work that the owner explicitly paused.

## Cross-project handoff

Avatarium defines the garment outline, fit, skin weights, material roles and motion. It tests the garment on its model, corrects clipping and bakes animation where needed. Export versioned assets with stable rig, clip and material identifiers. Use the published @morvillestudios/maverick package for preview and playback in both Avatarium and Cinemo. Maverick renders the supplied geometry, materials and animation and owns generic physics and scene performance. Cinemo chooses shots, timing and edits and produces the film.

Check the installed API and existing integrations before implementing anything. Keep one writer per motion channel. Disable live updates on a baked channel. Preserve working imports and assets. Never copy engine source, add a parallel renderer or require a sibling checkout.

If the sleeve clips in the source motion, Avatarium fixes the fit or bake. If a validated export plays differently or renders slowly, send Maverick the smallest authorized fixture, asset and package versions, clip time, expected and actual frames, camera, resolution and device timings. If the cue is late in a shot, Cinemo checks the timeline. Compare the same asset and settings before retiring a workaround. Record the owning project, public API, evidence and rollback path in the handoff.

## First step for every Maverick task

For roadmap, capability, release and comparison work, apply the [permanent checklist rules](docs/ENGINE-PARITY.md). Preserve accepted goals and evidence. Carry unresolved IDs forward. Require owner approval to change an agreed target.

Before planning or writing code, identify what Maverick already provides. Apply this even when the prompt only describes a game outcome. Use the [game decision guide](docs/AI-GUIDE.md#choose-a-feature-for-your-game) to explain why the selected feature fits and how to test it. Follow the [reuse checklist](docs/AI-GUIDE.md#first-step-for-every-task). Match each requirement to verified public APIs and existing integrations. Do not reimplement rendering, model handling, physics or other engine behavior in game, demo, editor or host code. Keep application rules and content in the application. If reusable support is missing, document the gap and address it in the engine through its public package within the authorized scope. Review the diff for duplication and test the actual engine path.

## Using the engine in an app

Start with the [AI integration guide](docs/AI-GUIDE.md) and [working examples](docs/USAGE.md). In a consumer use the installed @morvillestudios/maverick package and its documented subpaths. A game owns one Three.js view. The default Game and synchronous viewports require WebGL2. Eligible scenes can use Auto or explicit WebGPU through createGraphicsSession3D. XR and camera banks use WebGL2. See [backend selection](docs/MAVERICK-019.md#select-graphics-and-preserve-the-game). Keep the host's own timeline and authoring tools in the host.

## Orientation
Read `docs/PROJECT.md` and `docs/rules/COMMON_RULES.md`. For current behavior read `docs/FEATURES.md`; for proposed work read `docs/ROADMAP.md` and relevant specifications. Inspect source and tests before making claims. Read the appropriate existing role guide in `docs/rules/`: ARCHITECT, ENGINE, QA or TOOLING. Load only relevant skills from `.agents/skills/` (manually read SKILL.md if automatic discovery is unavailable).

## Product boundary
Maverick is a web-first TypeScript engine for 2D, isometric 2.5D and 3D games, independent of UI frameworks. Three.js is the unified default renderer for all three through @morvillestudios/maverick. Preserve legacy drawing settings through Three.js adapters. Follow [ADR-0041](docs/adr/0041-unified-renderer.md). Keep planned features distinct from verified APIs. Keep game rules outside rendering and framework adapters where the architecture permits.

## Development process
For architecture and optimization work follow [the efficiency review and before/after benchmark rules](docs/adr/0069-runtime-efficiency.md). Proactively identify opportunities and trade-offs. Preserve a measured, reproducible TypeScript baseline before any migration. Planning alone never authorizes implementation.

Follow `docs/engineering/WORKFLOW.md`. For substantial features, agree on acceptance criteria and record tasks before implementation. For small fixes, use a concise task record or existing issue. Follow accepted ADRs; document changes to public programming model, compatibility or architecture in `docs/adr/` before major implementation. Stop and request direction when requirements conflict or approval is required.

## Verification
Use `npm ci` when dependencies need installation; run `npm run typecheck`, `npm test` and `npm run build` for code changes before integration. Use browser smoke checks for browser behavior and packed consumer checks for package changes. Report actual results; never claim unrun checks passed. Update the feature inventory, public examples and migration notes where appropriate.

## Collaboration
Use `docs/engineering/ROLES.md` for responsibility boundaries and `docs/engineering/SKILLS.md` for skill selection. Delegate independent tasks according to the engineering roles when subagents are available. Otherwise perform roles sequentially. Never assume provider-specific capabilities. Parallel writers must use isolated worktrees or equivalent. Preserve unrelated user edits. Record handovers and enough state in the task record for another agent to resume without chat history.

## Authority and safety

Keep public documentation, comments, examples, release notes and published artifacts focused on Maverick’s own behavior and test results. Keep internal studies, sources and methods out of public files. Omit third-party game titles unless the owner has approved the specific demo and its credits. Preserve required attribution and open acceptance checks. Named game engines may appear in the engine checklist.

Follow owner-approved scope and existing rules. Obtain approval for breaking APIs, major architectural or dependency changes, publishing, destructive Git operations, production changes and paid external services. Do not expose credentials or bypass permissions. Do not install unreviewed tools. No push, release or deployment without explicit owner direction.

## Engineering workflow

All agents must follow the provider-independent engineering framework:

- Development lifecycle: `docs/engineering/WORKFLOW.md`
- Agent responsibilities: `docs/engineering/ROLES.md`
- Available skills: `docs/engineering/SKILLS.md`
- Tools and provider compatibility: `docs/engineering/TOOLS.md`
- Specification template: `docs/engineering/templates/SPEC.md`
- Implementation task template: `docs/engineering/templates/TASK.md`
- Persistent task tracking: `docs/engineering/tasks/README.md`

## Agent Skills

The canonical Agent Skills directory is `.agents/skills/`.

Before planning or implementing a task:

1. Identify applicable skills using the skill inventory.
2. Load the relevant SKILL.md files.
3. Follow their procedures and validation requirements.
4. Record verification results and unresolved blockers.

If automatic skill discovery is unavailable, read the relevant skill files directly.

## Mandatory test-browser and temporary resource lifecycle

- Every automated test, benchmark or review must own and track the browser instances, contexts, tabs, child processes, temporary profiles and test servers it starts. Use an isolated test profile/context where feasible; do not attach cleanup to a user's regular browser session.
- Close test-owned contexts, browsers and servers immediately after their last needed verification, including success, assertion failure, timeout and cancellation. Use structured cleanup (such as try/finally and bounded child-process shutdown) rather than relying on normal exit. Reuse a single compatible test browser/context when safe; avoid accumulating redundant instances across iterations.
- Before reporting a test batch or goal checkpoint complete, verify that its owned browser process tree and temporary resources have exited or been explicitly handed off for a still-active authorized test. Investigate and correct leaks in the responsible test harness; add a bounded regression for cleanup on both successful and failed runs. Record any intentional retained resource, owner and release condition.
- Never indiscriminately terminate Chrome, Edge, Firefox, Node, Codex or other processes by executable name. Only close resources proven to belong to this task and no longer needed; preserve active parallel tests, personal windows, signed-in profiles and approved QA evidence. If ownership is uncertain, report the specific process and leave it alone. Do not change OS/GPU settings as a substitute for cleanup.

## Mandatory cross-product ownership and feedback (owner decision 2026-12-30)

- Maverick Engine is the independent web-first runtime and public TypeScript/JavaScript API. It owns generic animation sampling, blending, IK/constraint enforcement, root motion, contact, rendering, physics, navigation and performance. It must support games authored directly by AI without the IDE, MCP, authoring apps or AI runtime dependencies. Use the Maverick IDE generated project structure, public imports, pinned npm dependency, build/test/debug/export conventions and standalone project contracts as a reference, not a dependency on the IDE. No product-specific anatomy, scene direction, character generation or embedded editor/server in the runtime.
- Avatarium owns editable shared anatomy, morphology, rig authoring, skin weights, local neutral axes, signed anatomical joint ranges and semantic motion vocabulary, facial deformation, reusable motion clips, clothing/groom/contact authoring and versioned GLB exports. Declare and validate rig/clip/morph ownership and constraints; provide bone/pivot/axis inspection. Apply anatomical intent consistently to native editing, imports and exports. Supply the rig metadata and source evidence to Maverick; do not implement a duplicate runtime.
- Maverick consumes supplied constraints generically, evaluates blend and IK with one writer per channel, enforces joint ranges across the sampled motion path (not only endpoints), and preserves intentional authored/baked channels. A 360-degree wrist twist is not a valid human pose; distinguish forearm pronation/supination from wrist bending, and permit non-human rigs to supply their own rules. Verify mirrored local axes and signed rotations, valid motion, conflicts, contact, interpolation, seek/reopen and exported playback; never hard-code human anatomy into the generic engine.
- Cinemo owns casting, actor identity, scene intent, blocking, timing, dialogue/singing, gestures, masks/weights, camera and film delivery. It chooses and combines approved Avatarium motions and drives Maverick runtime APIs from saved editable timelines. It must use semantic rig metadata, check conflicting layers and final movement, and report model/rig defects to Avatarium and runtime defects to Maverick. Do not silently substitute actors or duplicate anatomy, skinning, physics or renderer.
- Maverick IDE owns human-facing game project creation, editing, testing, debugging and packaging, with optional AI authoring APIs/skills. It primarily coordinates with Maverick Engine; consume approved Avatarium assets and completed Cinemo clips when the game needs them. The engine-only AI workflow must remain fully supported and portable; no runtime dependency on the IDE. A game may use Avatarium for actors and Cinemo for cinematic assets without shipping their editors.

### Consumer coordination gate

At each milestone and release, read current cross-project request/handoff records. Maverick explicitly covers all three consumers (Avatarium, Cinemo, Maverick IDE), evaluates their use cases and records an owner/disposition per request, matched fixture, installed versions and compatibility or rollback evidence. Do not assume a feature helps a consumer based only on an engine unit test. Avatarium, Cinemo and IDE check the latest **published** Maverick release and API at each milestone; qualify it in an isolated matched comparison, record the pin and upgrade outcome or concrete incompatibility; keep the last working pinned dependency and fallback until the normal approval and adoption gates pass. Never silently upgrade, copy another checkout's source, or make sibling repos build dependencies. Cinemo also records the exact Avatarium asset revision and rig contract used; Avatarium reads Cinemo use cases and learns from consumer evidence; IDE reports engine needs and integration results, and asset-specific issues when relevant.

Record feedback in each repo's existing versioned handoff/request/roadmap documents: stable ID, originating product and version, affected API/asset/rig/clip, minimal licensed fixture and exact reproduction, expected vs actual, visual and numerical result, owning product, severity, workaround, proposed improvement, acceptance and rollback. Assign it once and cross-reference rather than open duplicate implementations; producer acknowledges, links disposition and documents a retest of the actual installed release; consumer records adoption and retires workarounds only with proof. Partner checkouts are read-only unless separately authorized; no automatic cross-repo edits, publication, dependency changes or external messages. Checked-in interface and feedback docs are the coordination contract. Park nonblocking questions and continue independently authorized work.

At next milestone, verify one representative cross-product motion scenario: a shared actor walks, independently waves with one arm, carries/holds with the other, turns, speaks and changes expression; correct local axes, anatomical limits, foot contacts, masks, conflicting writers, smooth start/stop, and natural continuous motion are separately reviewed. Avatarium native view, installed Maverick playback, IDE/engine-only test and saved/reopened Cinemo timeline/final export each use the approved versioned assets and equivalent settings. Preserve quality, compare before/after and distinguish technical pass from artist approval. Reuse existing fixtures and gates; do not interrupt active goals or silently expand their frozen acceptance matrix.


## Mandatory physical plausibility and visual acceptance (owner decision 2026-12-30)

- Every change affecting visual or simulated behavior must be evaluated against the intended real-world behavior or explicit authored fictional/stylized rules. Do not equate successful builds, numeric agreement, screenshot generation, or a non-crashing animation with physical or artistic correctness. Inspect actual playback at normal speed, slow/stepped frames, and appropriate views; use a matched known-good reference when one exists. A visible defect is a failed relevant quality gate even when automated checks pass. If playback cannot be inspected, mark visual verification pending, never passed.
- Preserve the complete approved source motion and its provenance before modifying it: all joint tracks and rest axes, timing/interpolation, root/pelvis travel and stage transform, contacts, footwear, morphs and relevant layer masks/weights. Distinguish in-place clips from world-travelling playback; don't invent, replace or discard source leg motion to make an import work. Compare original and reconstructed motion at matched timestamps and transforms. Identify the first divergent channel or coordinate/clock conversion, and change only the responsible layer.
- For human locomotion, quantify planted heel and forefoot displacement and ground clearance in world/stage coordinates over declared stance intervals, including between keys, turns, starts, stops and blended layers. Preserve intentional swing, roll, pivots and authored motion; verify support, balance, cadence, root/pelvis progression, limb limits, collision and deformation. A planted foot must not visibly slide, hover or penetrate. Freeze a bounded fixture, contact intervals and justified tolerances before repair; include a deliberately slipping negative control that fails. In-place pose agreement alone cannot prove grounded travelling motion.
- Apply equivalent intent-based checks for the affected behavior (e.g., cloth drape and collision, lips and speech, grips and prop contact, gravity, lighting or physics). Report source, preview and actual exported/consumer playback separately. Inspect outputs before presenting them for owner review. Do not use cosmetic concealment or unsupported assumptions to pass a defect.
- Log each discovered anomaly in the existing issue/handoff record with stable ID or existing linked ID, version/fixture, timestamp or frame, expected versus observed behavior, visual and quantitative evidence, owning product, severity, next step and acceptance test. If ownership is uncertain, record the uncertainty and isolate the first mismatch. Do not call the issue resolved until a matched reproduction passes; preserve existing evidence/approved assets. Stay within the active goal: fix in-scope defects and continue independent work, park unrelated discoveries for the owning milestone. Artistic judgment remains separate from technical acceptance.
- Avatarium owns authored anatomy, rig/clip/contacts and exports; Maverick owns general simulation/constraint/mixing/playback correctness; Cinemo owns directing, stage path, layers and final film; IDE owns editor/test/replay experience and reports the actual installed runtime behavior. All four share findings through existing handoffs; avoid duplicated fixes and do not introduce new dependencies or cross-repo edits without approval.


## Local-first, reproducible computation (owner decision 2026-12-30)

AI directs, manages, improves and validates; versioned local software executes. Prefer established mathematical algorithms, geometry, computer vision, solvers, rules and deterministic asset pipelines over ad hoc model judgments. Make calculations, rendering, conversions, fitting, animation, simulation and builds callable by humans or AI without implicit cloud inference. Preserve reusable knowledge as source, machine-readable parameters, fixtures and versioned data, with short documentation explaining the why, constraints, inputs/outputs and tests. Pin inputs/versions/seeds; measure numerical/visual tolerances, not assumed cross-device bitwise equality.

Avatarium should progressively implement local reference landmark/contour detection (eyes, mouth, jaw, pose), calibrated mapping and anatomy-aware constraints; mark uncertain observations and never invent hidden anatomy or pass unverified fits. Maverick runs portable game/simulation math; Cinemo replays stored direction, timing, animation, voice/audio and rendering; IDE exposes the same local creation, debug and export workflows. AI can choose tools, parameters, creative intent and propose source improvements, but routine computation and regeneration must not depend on the current AI model's memory or hidden calls. Explicit optional AI-authored content or approved pinned local perception models are separate, versioned inputs; disclose limits, provide review and preserve the no-cloud replay path. Do not rewrite working systems or remove authorized capabilities just to enforce this direction. Prioritize proven local alternatives and current milestones; log remaining inference dependencies as scoped improvements.


## Mandatory local verification and hosted CI

Apply the shared `ai-sdlc-audit` skill at the next safe checkpoint. Node projects must use an installed Husky pre-commit gate (equivalent native hook for non-Node projects) running fast, fail-closed lint/type/unit checks. Preserve existing gates when migrating; verify fresh setup and failing-check rejection. Run GPU/WebGL/WebGPU, rendering, visual/playback/physics qualification, device and heavy performance/integration suites locally on controlled hardware, with revision-specific evidence before release. GitHub-hosted CI is limited to lightweight portable build/unit/type/lint, security and package checks. Audit actual workflow call chains; split mixed checks without losing local coverage. Do not use hosted software GPUs to qualify visuals, bypass hooks, or claim unrun tests passed. Keep the existing active goal and release gates; remediate missing hooks and inappropriate hosted jobs within the approved SDLC scope.
