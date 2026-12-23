# SPEC-016 · Engine and IDE separation

**0.16.0 · Verified locally.** The owner approved the direction in “Maverick Architecture — Revised 0.16.0 and 0.17.0 Roadmap”. The owner approved execution in the separate maverick-ide repository. See the [verification record](engineering/SEPARATION-016.md). [MAV-148](engineering/tasks/MAV-148.md) records the sequence. [Roadmap](ROADMAP.md) · [Next milestone](SPEC-017.md)

## Outcome and boundaries

An AI agent or developer can create, configure, validate, test, build and run a browser game using structured files, public TypeScript APIs and lightweight command-line tools. A human can independently install Maverick IDE and refine that same game. A missing IDE must have no effect on engine installation, startup, tests or release preparation.

- **Maverick** owns reusable runtime systems, contracts and the published `@morvillestudios/maverick` package. Games select only the required modules. Preserve the [unified renderer](adr/0041-unified-renderer.md).
- **Maverick IDE → Maverick** is the only product dependency between them. The IDE consumes the published engine. Transfer the existing Studios and human-facing game tools intact. No reverse imports, shared checkout, copied engine or second renderer.
- **Avatarium → Maverick** and **Cinemo → Maverick** remain independent. Avatarium authors models, animations and garments. Cinemo directs, edits and produces films. Preserve [ownership](adr/0043-product-ownership.md) and [garment boundaries](adr/0054-garment-ownership.md). Neither installs the IDE.

Exclude advanced runtime features, new IDE features, a repeat of the 0.15 optimization work and downstream upgrades. Existing bugs discovered during separation get separate records unless they prevent parity. Freeze these acceptance criteria upon approval. Document any later scope change and obtain owner approval before applying it.

## Initial evidence and proposed allocation

This map identifies known dependencies at revision `2a3bd5b`. Complete the file-level inventory before any transfer. Record path, owner, callers, package or bundle reachability, contract version, tests, licenses, destination and rollback for each entry.

| Surface | Current evidence | Proposed disposition |
|---|---|---|
| Runtime | [Manifest](../package.json) has 14 import paths, Three.js as its runtime dependency and a packaged AI guide. [Features](FEATURES.md) records existing capabilities. | Keep src, renderer, physics contracts, public declarations, game UI and runtime debugging hooks. Audit emitted files and guide content independently of source locations. |
| Embedded controls | [Production exports](../packages/render3d/src/production.ts) expose [mountParticleEditor3D](../packages/render3d/src/particle-editor.ts). | Preserve its standalone public behavior as a host control only if it needs no IDE code. Move Studio integration to the IDE. If any public function requires IDE internals, stop that transfer for a compatibility decision. No silent stub, removal or automatic IDE download. |
| Studios and templates | [Starter](../packages/create-maverick/bin/create-maverick.js) rewrites editor HTML and advertises bundled Studios. tools/editor, tutorial and example copies need comparison. | Transfer editor UI, local editing service, visual wizard, inspector panels, debug interface and editor-only dependencies. Reconcile divergent copies before selecting a canonical source. |
| Headless tools and schemas | [Project operations](../packages/create-maverick/lib/project.cjs) validate revisions, checked writes, upgrades and recovery. The original wizard script generated offline physics validation. [Headless sync](../tools/qa/sync-headless.mjs) now owns that step. | Keep schema readers, generation, validation and checked file operations available without an editor. Isolate validator generation. One versioned contract owner, with compatibility fixtures consumed by both products. No new package assumed. |
| Demos, docs and tests | [Existing IDE pilots](engineering/IDE-DELIVERY.md), game examples, browser exports, CLI templates, AI guide and visual tutorials serve different audiences. | Keep games, runtime tests and API tutorials with Maverick. Transfer IDE journeys, authoring guides and editor fixtures. Retain links and provenance. Verify published examples contain no editor payload. |
| Delivery | [CI](../.github/workflows/ci.yml), [publication](../.github/workflows/publish-npm.yml), [version stamping](../tools/qa/npm-version.mjs) and [archive verification](../tools/qa/npm-candidates.mjs) rely on editor journeys, wizard data or pilots. | Use headless fixtures and scaffold stamping for engine CI. Transfer visual checks and Management, Circus and Kung Fu editing pilots to IDE CI. Preserve automatic master publication after successful engine CI and archive verification. |

## Independent repository

The approved repository is `maverick-ide`. The extraction keeps the Studio URLs to preserve relative imports.

| Path | Responsibility |
|---|---|
| tools/editor | Browser shell, Studios, visual wizard, game inspection, play and debug UI |
| server.mjs and tools/editor/ide-service.cjs | Local editing, checked operations through the shared contract, preview and export orchestration |
| fixtures, tools/editor/test and tools/qa | Licensed existing projects, save/reopen, debugging, parity, compatibility and export tests |
| docs and licenses | Authoring guides, migration map, origin revisions, attribution and third-party notices |
| Root manifest, lockfile and CI | Independent install, pinned engine dependency, compatibility tests and IDE delivery |

Preserve relevant history through a path-filtered export from a disposable clone after authorization. Map original paths and commits to destinations. Preserve complete source references for mixed files. Compare file hashes, binary assets, notices and licenses before accepting transfer. Never rewrite the original repository history. Keep the old editor operational throughout validation.

## Compatibility and commands

Keep existing import paths, types, runtime defaults, saved identifiers, relative asset references, project formats and recovery behavior. Test every supported schema and upgrade path. Avoid forced resaves. Reject unsupported contracts with an actionable error before writing files.

| Existing use | Proposed migration |
|---|---|
| create-maverick and its existing project options | Preserve the CLI entry and game options. Generate a headless game by default. Replace assumptions about bundled editor HTML and local Studio URLs with instructions to open the folder in the independent IDE. Inventory visual-only flags and document their exact equivalents before cutover. |
| npm run generate:project, check:project, diagnose:project | Keep script names and noninteractive behavior. Verify success, diagnostic paths and failure exit codes. |
| npm run revision:project, apply:project, recover:project, upgrade:project | Preserve checked writes, conflict detection and recovery. Compare results on copies of legacy projects. |
| npm run dev, build, preview | Retain game development and output without any IDE process. Provide an automated test invocation for the starter and document it. |
| Existing projects containing local Studios | Leave their files intact. Offer a reversible open-in-IDE workflow with backup and a manifest of changes. Document the final IDE installation and launch commands before retiring old paths. |

The [migration table](MAVERICK-016.md) preserves game commands. Document every changed invocation, flag, output and fallback in a before/after table before removal. Keep alternative designs such as a bundled optional IDE or a shared source checkout out of scope because they violate repository independence.

## Acceptance checklist

Each item needs a named fixture, revision, commands, exit results and evidence. An unavailable test stays open.

- [x] **AC1 · Inventory.** Review the complete dependency map, including generated copies, documentation, schemas, demos, test data, build and release hooks. Assign every shared contract a single owner.
- [x] **AC2 · Preservation.** Compare the extraction to baseline paths, history, licenses and asset checksums. Reconcile every difference. Reproduce existing Studio workflows before disabling any original path.
- [x] **AC3 · Public compatibility.** Compare declarations and exercise all 14 current imports in isolated TypeScript, ESM and CommonJS consumers. Run representative Avatarium and Cinemo runtime calls using the candidate archive. Require no IDE, demo or sibling repository imports.
- [x] **AC4 · Clean engine.** Inspect npm pack --dry-run --json and the actual tarball. Install in an empty directory, inspect npm ls --all, lockfile, module graph, production bundles, browser requests and startup traces. Require zero IDE files, dependencies, initialization, downloads or editor service requests. Exercise a negative control that detects a deliberately added test-only IDE import.
- [x] **AC5 · AI workflow.** From documented commands alone, generate a game, edit structured data, detect and correct an invalid reference, run tests, build, serve and play without the IDE. Verify legacy load, save, upgrade and recovery on copies. No editor-generated bootstrap dependency.
- [x] **AC6 · Game parity.** Compare the same input and authored settings in Circus or Kung Fu, Management, Office and Town Square. Check rendering, collisions, controls, saves, loading, mixed UI and XR entry/exit against the baseline. Separate simulated stereo from physical headset evidence.
- [x] **AC7 · Independent IDE.** In a second clean directory install only IDE dependencies and the exact candidate archive as the engine. Open an existing game, edit, save, reopen, play, pause, inspect state, step, resume and export. Serve the export without the IDE. Verify expected edits and preserved assets. Run all transferred Studio checks and three packed pilots. Record the archive integrity.
- [x] **AC8 · Cutover.** Require AC1–AC7 evidence before removing originals. Demonstrate engine CI, package preparation and independent IDE CI with no sibling checkout. Run typecheck, tests, build, renderer and physics checks, local archive verification and browser exports again after separation. Confirm the automatic release path without publishing. Rehearse rollback and deliver the migration guide.

## Risks and rollback

| Risk | Control and stop condition |
|---|---|
| A shared validator or debug hook moves with the UI | Trace imports in both directions and run clean builds. Block cutover on a missing headless capability. |
| Old projects lose assets or editor history | Work on copies, compare hashes and reopen exports. Restore the untouched project on any unexplained change. |
| Editor code returns through a template or transitive install | Check scaffolds and installed graphs independently. Fail on IDE payload or an unexpected request. |
| A release requires a wizard or a second checkout | Test baseline and patch version preparation in isolation. Keep existing CI gates until replacement evidence exists. |
| IDE and engine drift | Record engine version, contract range and tested archive integrity. Keep the last working pair available and reject incompatible writes. |

On failed parity, keep the original editor and release path active. After cutover, restore the recorded baseline and matching lockfiles through a reviewed revert, then rerun the failing fixture. Changes outside the approved scope still require owner approval. External device and operator checks remain in [external testing](EXTERNAL-TESTING.md).
