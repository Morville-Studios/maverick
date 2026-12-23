# Maverick 0.16.0 · Code-first projects and optional visual editing

Games, Avatarium, Cinemo and Maverick IDE consume the same [engine package](USAGE.md#choose-an-import). The engine and games work independently of the IDE. Use the [first game](../README.md#first-game) if you already have a TypeScript project. No generator is required for a normal npm install.

## Build a managed game from a terminal

Use Node.js 22.12 or later. From the Maverick checkout, after [installation](engineering/npm-release.md#prepare-and-inspect), generate a game in an empty folder outside the checkout. The generator is repository tooling. It does not ship in the engine archive.

```sh
node packages/create-maverick/bin/create-maverick.js ../first-game --template platformer
cd ../first-game
npm install
npm run check:project
npm test
npm run build
npm run dev
```

Use the [candidate installation steps](USAGE.md#before-publication) in a disposable game when 0.16.0 is unavailable on npm. Open the Vite game URL to play. Stop the server with Ctrl+C. Run `npm run preview` after building to inspect the deployable output in `dist/`.

Read the generated AGENTS.md and inspect `maverick.project.json`. Edit authored data in `src/content/` and game rules in `src/game/`. Preserve stable IDs. Run `npm run generate:project` after changing indexed data, then check, test and rebuild. Avoid editing generated registration directly. To diagnose a failure, run `npm run diagnose:project` and inspect the reported file and resource ID.

## Migration table

| Previous workflow | 0.16.0 workflow |
|---|---|
| Create a project in an embedded wizard | Use the [generator and existing options](../packages/create-maverick/README.md) or open the wizard in the separate IDE. The visual-game starter still uses behavior data. |
| Open the game URL | Run `npm run dev` from the game as before. New projects serve the game only. |
| Open Studios at a game-local editor URL | Start Maverick IDE separately with the path to the game. |
| Validate and build | Existing generation, check, diagnostic and build scripts remain game commands. New scaffolds also provide `npm test`. Older games keep their own scripts. |
| Apply an exported operation bundle | Review the changes, run `npm run revision:project`, then `npm run apply:project -- path/to/bundle.json`. Reopen after a successful write. If revisions conflict, reload and reapply the intended edits against current files. |
| Recover or upgrade an indexed game | Preserve `recover:project` for interrupted operations. Inspect `npm run upgrade:project -- preview` on a backup before any explicit schema upgrade. The IDE split alone requires no schema change. |
| Deploy a site | Serve the game build from `dist/`. For a guided web export use the independent IDE. |

## Open an existing game in Maverick IDE

Back up the project and verify its normal build first. Follow the [IDE installation guide](https://github.com/Morville-Studios/maverick-ide). From the independent IDE checkout, run the following with your own absolute game path.

```sh
npm start -- "/absolute/path/to/first-game"
```

Open the printed IDE address. Inspect the project, make a small edit, save, reopen, play and export. Check the resulting game independently. Keep prior embedded editor files and configuration in old projects until you have verified equivalence. Restore the backup and original lockfile together if necessary. Never point an engine dependency at the IDE checkout.

## Existing runtime consumers

Preserve game imports and [0.15.0 runtime options](MAVERICK-015.md). The standalone `mountParticleEditor3D` control remains available from `/production` for hosts. It uses the host element and callback, with no editor service. Use [archive checks](engineering/npm-release.md) in an isolated project for candidate verification. Avatarium and Cinemo retain their current stable pins until their owners choose to adopt a published version.
