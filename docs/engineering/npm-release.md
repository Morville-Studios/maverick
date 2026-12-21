# Maverick npm release guide

[MAV-118](tasks/MAV-118.md) supersedes the original release procedure. The candidate pair adds sprite physics and optional room, cast and character simulation APIs. Existing synchronous games and viewport calls remain supported.

| Package | Candidate | npm tag | Public API |
| --- | --- | --- | --- |
| [@morvillestudios/maverick](https://www.npmjs.com/package/@morvillestudios/maverick) | 0.10.0 | latest | ESM and CommonJS, root, /dist and /physics, bundled declarations, zero runtime dependencies |
| [@morvillestudios/maverick-render3d](https://www.npmjs.com/package/@morvillestudios/maverick-render3d) | 0.1.0-alpha.10 | next | ESM with declarations, Three.js 0.180.0, root, /production, /cinematic and /xr |

Both use the repository MIT license. The renderer declares Three.js as a dependency. Retain applicable notices when bundling. Neither archive includes the IDE, demos, character assets, private test fixtures or the scaffolding CLI.

## Prepare and inspect

From a clean checkout of the intended commit, run the following with a supported Node version, npm and Chrome available. On Windows the probe defaults to Edge. Set `CHROME_BIN` to override the browser.

```sh
npm ci
npm ci --prefix examples/kungfu --ignore-scripts
npm ci --prefix packages/render3d --ignore-scripts
npm run typecheck
npm test
npm test --prefix packages/render3d
npm run test:consumer --prefix packages/render3d
npm run audit:licenses
node tools/qa/sync-project-wizard-template.mjs --check
npm run verify:npm
```

The last command builds both packages, checks recovery, previews and packs each archive, and checks the registry before running npm publish in dry-run mode for unpublished versions. Already published versions must match the archive integrity. Ordinary CI uses `npm run verify:npm -- --local-only` to test packages independently of release eligibility. It checks file lists, licenses, package identities, SHA-512 values and dependency graphs. The installed physics entry checks raw sprite and rig data, including hash and binding failures. Two isolated wizard projects exercise types, imports and Vite builds. The WebGL2 probe loads a generated animated skin, checks its joint position, seven camera passes, split-screen pixels, suspended rendering and XR input lifecycle. Review `.artifacts/npm/release.json` and both tarballs. A local working tree can contain changes beyond its recorded HEAD. Use the workflow artifacts for a release.

## Migrate a game or host

Replace imports of `maverick` and `maverick/dist` with the corresponding scoped paths. Replace `@maverick/render3d` with `@morvillestudios/maverick-render3d`. Remove the old dependency keys, local vendor archives from the dependency list, path aliases and development checkout overrides. Update generated registration code and editor helpers with the project. Keep project filenames such as `maverick.project.json`. The unscoped registry name belongs to a different project.

Before publication, install the appropriate downloaded archives from a directory containing both files. Omit the renderer for 2D. Keep this temporary file-based installation out of the final consumer lockfile.

```sh
npm install -D ./morvillestudios-maverick-0.10.0.tgz ./morvillestudios-maverick-render3d-0.1.0-alpha.10.tgz
```

After publication, Avatarium and later Cinemo should use these exact pins for bundled builds. A standalone renderer host can install just the renderer. Use production dependencies for packages loaded at runtime.

```sh
npm install --save-dev --save-exact @morvillestudios/maverick@0.10.0 @morvillestudios/maverick-render3d@0.1.0-alpha.10
```

Commit the consumer manifest and regenerated lockfile together after verifying the integration. For a coordinated baseline change, update the release sequence, manifests, locks, CLI and wizard pins together. Regenerate manifests with `node tools/qa/sync-project-wizard-template.mjs --write`.

## Automatic publication

Each [master push](../../.github/workflows/publish-npm.yml) queues the entire CI and release sequence. Pull requests run CI only. GitHub's maximum concurrency queue holds up to 100 pending runs. The npm-production environment restricts deployments to master with no reviewer. Keep both npm trusted publishers bound to Morville-Studios/maverick, publish-npm.yml and npm-production. Only the publish job receives OIDC permission.

[Run 10](https://github.com/Morville-Studios/maverick/actions/runs/50709677427) published 0.9.0 and 0.1.0-alpha.9. Run 11 uses the table above. Each subsequent workflow run advances the engine patch and renderer alpha counter together. Reruns preserve that number. Failed runs can leave gaps. Preserve this workflow identity and baseline until a coordinated version change. Versions, package locks and wizard pins are stamped in the temporary runner checkout. Use the actual versions from the run's release.json for consumers. The workflow never writes a release commit.

After CI passes the prepare job tests the stamped pair, installs the verified archives into the spatial and management examples, builds the games and uploads `npm-<run-id>` for 14 days. The publication job verifies the manifest and both tarball hashes before uploading either. A fresh run fails if either version already exists. Recovery permits matching bytes. The post-upload check waits for both public tags and matching integrity, installs both exact versions with a fresh cache, and checks the installed files and public entries. Record the actual run and registry evidence before declaring the release verified.

## Recovery and host acceptance

npm publishes one package at a time. Signed uploads can take several minutes to appear. The workflow waits up to 15 minutes for matching install metadata before testing the exact versions. If it times out, check both versions and their SHA-512 values before considering a retry. The wait itself never repeats a publish command. If interrupted, retain the original workflow artifact. Compare each `npm view <name>@<version> dist.integrity` with the manifest. Correct the cause and rerun the failed publish job against the same artifacts while available. Matching versions are skipped. Conflicting bytes stop both uploads. Never overwrite or unpublish a version to retry. If the original pair cannot be recovered, choose fresh versions and repeat preparation. Keep VR gated until both packages and host acceptance pass.

From a clean Avatarium checkout with no sibling Maverick repository or `MAVERICK_ROOT`, install the exact pins above. Confirm the host builds through the package imports. Copy only the approved `release.json` and [consumer checker](../../tools/qa/check-npm-consumer.mjs) from the same revision to the host root for verification. Run `npm ci` and `node check-npm-consumer.mjs`. The checker validates both pins, registry URLs, installed paths, integrity and imports. Start Avatarium, render an existing actor and play a motion. Record the host revision, commands, load evidence, workflow URL, source SHA, registry URLs, tags and integrity values in MAV-132. Repeat with Cinemo and its cinematic browser checks.
