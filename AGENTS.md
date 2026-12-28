# Maverick Game Engine — agent entry point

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
Use `docs/engineering/ROLES.md` for responsibility boundaries and `docs/engineering/SKILLS.md` for skill selection. Delegate only when supported; otherwise perform roles sequentially. Parallel writers must use isolated worktrees or equivalent. Preserve unrelated user edits. Record handovers in the task record, not only in chat.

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

## Agent collaboration

When subagents are available, delegate independent tasks according to the engineering roles and workflow.

When subagents are unavailable, fulfill the necessary responsibilities sequentially.

Do not assume that provider-specific agents, tools, or capabilities are available.

Maintain sufficient repository-based development state for another AI agent to resume work without access to previous conversations.
