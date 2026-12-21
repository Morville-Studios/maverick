# Tools and provider compatibility

Use the root AGENTS.md as the canonical project instructions. CLAUDE.md, GEMINI.md and .github/copilot-instructions.md point to it in the repository and generated projects. Canonical skills: `.agents/skills/<name>/SKILL.md`. Skill format: https://agentskills.io/specification. Discovery and agent configuration are client-specific; verify your installed version before relying on them.

| Capability | Preferred tool | Notes |
| --- | --- | --- |
| Source and history | Git, local file tools | Inspect status and diff before edits |
| Install and checks | npm, TypeScript, Node test runner, Rollup | Use package.json and lockfile as authority |
| Browser smoke and profiling | Browser devtools or approved browser automation | Local example, explicit reproduction, console and timing evidence |
| Package validation | npm pack and isolated consumer | Test both documented entry points and declarations |
| External docs | Official documentation or approved MCP documentation tool | Match installed dependency version |
| GitHub | Git CLI, authorized GitHub tooling or MCP | Read by default; owner approves publication |

Codex: use AGENTS.md and the canonical skills directory where supported. Gemini CLI / Antigravity: verify skill discovery and configure project instruction discovery or read AGENTS.md explicitly. Claude Code: use a thin CLAUDE.md instruction pointing to AGENTS.md and load canonical skills manually or via supported discovery. If any client needs a different skill path, use its supported linking/import mechanism or manually read canonical files; do not fork their contents. Do not assume slash commands or subagent definitions are portable.

MCP is optional. Install only reviewed servers with least privilege, explicit credentials through environment or secret store, pinned versions where practical, and owner consent for write access or external costs. No MCP server is required for ordinary local development. Document server purpose, version, required permissions and setup in an approved local configuration; never commit secrets.

For each client, test a fresh session: ask it to identify AGENTS.md, locate a named skill, explain when it applies and perform a harmless read-only check. Record installed version and actual discovery behavior. If discovery fails, explicitly load the canonical file. Native agent definitions may later be added as thin client-specific adapters to ROLES.md; no provider is mandatory.
