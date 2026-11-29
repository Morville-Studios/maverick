# MAV-028 continuation handoff

Status: **In progress; partial implementation restored, not integrated.** Read [MAV-028](tasks/MAV-028.md), accepted [ADR-0009](../adr/0009-managed-project-format.md), and the [Circus workflow spec](../SPEC-CIRCUS-ENGINE-WORKFLOW.md). This file is written for a developer AI continuing without the previous chat.

## Exact current state

- `packages/create-maverick/bin/create-maverick.js` generates a v1 `maverick.project.json`, type-first `src/content/` tree, `src/generated/registerProject.ts`, local project CLI, and Vite build script. Its generated source files are copied from `packages/create-maverick/template/`.
- `packages/create-maverick/lib/project.cjs` implements index checking, generated registration, revision checks, journaled operation bundles, recovery, and migration preview/apply. `bin/maverick-project.js` exposes it.
- `packages/create-maverick/test/project.test.cjs` has five focused tests. They passed on 2026-11-29 with `node --test packages/create-maverick/test/project.test.cjs` (exit 0). `node --check packages/create-maverick/bin/create-maverick.js` and `git diff --check` also passed (exit 0).
- The package files were restored after an accidental deletion. The generator was reconstructed using the saved generated fixture under `.artifacts/mav028-build-20261129/`; it is functionally checked by the tests but is not byte-for-byte the earlier draft. Preserve this work. Do not reset or delete it.
- A generated game's `npm run build`, packed-engine consumer, and browser behavior have **not** been verified. Circus has **not** been migrated and still has no local `package.json` or `dist/index.html` build.

## Next work, in order

1. Review and fix `project.cjs` before shipping it: validate `export` as a TypeScript identifier and escape generated module paths; reject symlinked parent directories on reads/writes; make generated scene registration distinguish its own instances from same-class user registrations and prevalidate the full set before mutation; reject old `src/scene/` and other legacy authoring roots in the strict checker. Add focused failure tests for these cases.
2. Confirm journal recovery is repeatable after a second interruption and does not follow a changed symlink or an invalid journal path. Keep the index revision check and index-last commit rule from ADR-0009. Record exact tests.
3. Generate a disposable project under ignored `.artifacts/` and verify `npm run check:project`. For build verification, pack the local engine with `npm pack` into `.artifacts/`, install that tarball into the disposable project, then run its typecheck/build. Do not assume `maverick` is available in the offline npm cache or registry. Verify `dist/index.html`, bundled JS, emitted media, and relative-base URLs. Run a browser smoke check only with a working runner; record an environment blocker otherwise.
4. Run root `npm run typecheck`, `npm test`, and `npm run build` after the implementation settles. Update `docs/FEATURES.md` only for verified delivered behavior. Record exact command exits and artifact paths in [MAV-028](tasks/MAV-028.md). Do not mark it Verified on the five focused tests alone.
5. After MAV-028 and the Circus browser baseline (MAV-026) are verified, hand [MAV-030](tasks/MAV-030.md) to a Circus writer. That task must add `examples/circus/package.json` with local `dev`, `build`, and `preview`, migrate authored resources into `src/content/<type>/`, replace source-root asset URLs with build-processed references, and prove `npm run build` from the Circus directory creates a playable `dist/index.html` and canvas. Preserve the current five-stage behavior. Editor tasks MAV-029/035 are deferred and do not block this.

## Boundaries

Own only `packages/create-maverick/` and MAV-028 evidence until review. Preserve all unrelated working-tree changes. Do not implement a visual editor, change public engine APIs, add a dependency without applicable review, or claim that Circus already builds from its directory. The project files and operation protocol must remain usable by future visual editors so creators will not have to edit registration code directly.
