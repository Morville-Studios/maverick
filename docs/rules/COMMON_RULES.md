# Common rules for Maverick Game Engine agents and contributors

## Check Maverick first

For every request, apply the [reuse checklist](../AI-GUIDE.md#first-step-for-every-task) before design, implementation or review. Include the existing package API or verified gap in the task record. Reject duplicate engine implementations in applications, demos and templates.

## Orientation

Start at `AGENTS.md` and `docs/PROJECT.md`. Use `docs/FEATURES.md` for what exists and `docs/ROADMAP.md` for proposals. Inspect the affected code before changing it. Avoid loading unrelated reference material into every task.

## Behavior and documentation

- Describe current behavior from source and verification; describe future behavior as proposed until implemented.
- Keep `README.md` examples compilable with the exported package path. Update `docs/FEATURES.md` in the same change as public behavior changes.
- Write an ADR in `docs/adr/` for decisions that change runtime architecture, the public programming model, scene/project format, renderer, or compatibility policy. Record context, decision, alternatives, consequences, and migration path.
- Treat existing bugs as bugs, not as intentional contracts. If a fix breaks consumers, document the migration and follow the accepted compatibility policy.

## Implementation boundaries

- Keep simulation rules independent of UI frameworks and DOM lifecycle. Use the [shared renderer and public package](../AI-GUIDE.md).
- Define cleanup for every timer, browser event listener, audio object, and asset handle. Ensure repeated mounts, unmounts, and game swaps behave predictably.
- Define time units and coordinate spaces in API names or docs. Prefer seconds for simulation delta and logical canvas coordinates for gameplay input; test CSS scaling and device pixel ratio.
- Add focused tests for behavioral changes that can regress: timing, collision, element identity/lifecycle, asset readiness, input coordinates, and package consumption. Avoid tests that merely repeat implementation details.
- Keep sample assets local and licensed for redistribution. Do not make tests depend on remote media URLs.

## Work and verification

1. State the user visible behavior or defect and inspect affected code.
2. For a roadmap item, define acceptance criteria before implementation; resolve only the architecture decisions that the item needs.
3. Make the smallest coherent change, including docs and migration notes when needed.
4. Run relevant checks locally. For package changes, verify a packed consumer import and declarations. For browser behavior, use a browser smoke check.
5. Report changed files, observed results, and remaining risks. Do not claim a check passed if it was not run.

Keep local build outputs under ignored dist/ and .artifacts/ directories. Refresh the tracked tutorial browser bundle with `npm run build:circus`, then `npm run check:circus-bundle`. The development editor and Circus import the root build. Keep credentials out of source, docs, logs, and sample configuration. Git publishing and releases require the owner's explicit direction.
