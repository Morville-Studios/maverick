# ADR-0018: Project-local IDE save and build service

- **Status:** Accepted for implementation under the owner's instruction to finish Maverick's remaining IDE features, 2026-12-11.
- **Related:** [IDE spec](../SPEC-MAVERICK-IDE.md), [ADR-0009](0009-managed-project-format.md), [MAV-077](../engineering/tasks/MAV-077.md).

## Context

The browser editors can read a user-granted project folder and export checked operation bundles. Developers must currently download a bundle, run `apply:project` in a terminal, then reopen the folder. Browser File System Access writes alone cannot provide the Node project checker's atomic journal, recovery and generated-registration validation.

## Decision

New managed projects include a development-only Vite plugin exposing a small same-origin IDE service. It is served only by `npm run dev`; built `dist/` contains no endpoint. The service resolves its project root from Vite's configured root and calls the existing `tools/project.cjs` transaction/checker functions. It accepts a checked operation bundle, enforces the indexed project ID and revision, and delegates all filesystem changes to `applyOperation`. It also runs check, TypeScript and build commands from the project root with bounded output and time. The editor displays path-tagged failures and reopens the project after a successful apply.

POST requests require the exact server origin, a custom IDE header, JSON content type and a bounded body. The service accepts no path, command or executable from the request. It never exposes a general file-write or shell endpoint. The service is unavailable outside local development; existing projects lacking the plugin retain checked bundle export until they explicitly add this tool-owned config.

## Consequences

This creates a direct in-workspace save/build path while retaining operation bundles for portability and recovery. The service is a developer tool, not a production runtime API. Browser preview and built games continue to use the same generated project code. Project service tests must exercise stale revisions, invalid bundles, origin rejection, build diagnostics and no partial writes.
