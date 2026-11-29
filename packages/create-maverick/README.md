# create-maverick

The `create-maverick` command scaffolds a managed Maverick browser game. The generated project keeps code, data, and media for each resource type under `src/content/<type>/`, with `maverick.project.json` as its resource index.

From the generated project, run `npm install`, `npm run dev`, `npm run check:project`, or `npm run build`. The build is intended to emit `dist/index.html` with game code and assets. The current implementation is incomplete and must be verified before release.

`maverick-project` provides the checker, generated registration, revision, recovery, operation-bundle, and migration commands. See the generated project README and [ADR-0009](../../docs/adr/0009-managed-project-format.md) for the accepted contract.
