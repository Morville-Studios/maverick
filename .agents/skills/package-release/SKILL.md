---
name: package-release
description: Validate Rollup builds, package exports, declarations, versioning and release readiness.
---

# Package Release

## Procedure

Read package.json, rollup.config.mjs and tooling guide. Run typecheck, tests and build. Inspect npm pack --dry-run; pack and install in a temporary consumer, test maverick and maverick/dist imports for ESM/CJS and types. Avoid constructing browser-only Game in Node. Identify SemVer and migration implications. Do not publish without approval.

## Definition of done

Pack/consumer evidence, version recommendation and release blockers.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
