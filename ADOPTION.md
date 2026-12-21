# Adoption notes — review before copying

> Historical setup proposal. For current repository rules start with [AGENTS.md](AGENTS.md). For application integration use the [AI guide](docs/AI-GUIDE.md).

This is a proposed overlay for Maverick master, not a clone or a tested patch. Existing skills could not be enumerated through public browsing; compare each target with the live repository. Never blindly overwrite a skill or delete existing guidance. AGENTS.md is a proposed replacement retaining the observed entry point's intent. Keep any newer or more specific existing rules. All docs/engineering paths are proposed additions; merge if already present. Do not commit this adoption note unless useful.

1. Create a review branch, inspect git status, and compare the proposed files with existing files. Consolidate overlapping skills and preserve valid existing content. Do not change runtime code.
2. Copy new files and merge AGENTS.md. Keep docs/rules and ADRs. Add provider adapters only where needed after checking actual installed client versions.
3. In docs/PROJECT.md, reconcile the stale test-state line and npm test command description against package.json and actual test runs. Suggested text: `The test command compiles the test suite using tsconfig.test.json and runs Node's test runner; coverage is available via npm run test:coverage. Record actual results separately.` Do not imply all tests pass until run. Review README links and existing roadmap for related stale statements.
4. Validate skill metadata and all paths; run the relevant repository checks and report actual results. Verify discovery in each client using docs/engineering/TOOLS.md. No provider-specific config, CI changes, dependencies, credentials or MCP installs are included by design.

Sources inspected: https://github.com/Morville-Studios/maverick (master), its AGENTS.md, package.json, docs/PROJECT.md and docs/rules/COMMON_RULES.md; https://agentskills.io/specification. Existing source files were not fully audited, so skills instruct the implementing agent to verify runtime contracts.
