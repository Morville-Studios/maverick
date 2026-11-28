# Maverick Game Engine — agent entry point

## Orientation
Read `docs/PROJECT.md` and `docs/rules/COMMON_RULES.md`. For current behavior read `docs/FEATURES.md`; for proposed work read `docs/ROADMAP.md` and relevant specifications. Inspect source and tests before making claims. Read the appropriate existing role guide in `docs/rules/`: ARCHITECT, ENGINE, QA or TOOLING. Load only relevant skills from `.agents/skills/` (manually read SKILL.md if automatic discovery is unavailable).

## Product boundary
Maverick is a web-first TypeScript 2D and isometric 2.5D game engine, independent of UI frameworks. Do not expand into 3D, native platforms or Unity/Godot feature parity without approval. Keep planned features distinct from verified APIs. Keep game rules outside rendering and framework adapters where the architecture permits.

## Development process
Follow `docs/engineering/WORKFLOW.md`. For substantial features, agree on acceptance criteria and record tasks before implementation. For small fixes, use a concise task record or existing issue. Follow accepted ADRs; document changes to public programming model, compatibility or architecture in `docs/adr/` before major implementation. Stop and request direction when requirements conflict or approval is required.

## Verification
Use `npm ci` when dependencies need installation; run `npm run typecheck`, `npm test` and `npm run build` for code changes before integration. Use browser smoke checks for browser behavior and packed consumer checks for package changes. Report actual results; never claim unrun checks passed. Update the feature inventory, public examples and migration notes where appropriate.

## Collaboration
Use `docs/engineering/ROLES.md` for responsibility boundaries and `docs/engineering/SKILLS.md` for skill selection. Delegate only when supported; otherwise perform roles sequentially. Parallel writers must use isolated worktrees or equivalent. Preserve unrelated user edits. Record handovers in the task record, not only in chat.

## Authority and safety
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