# Maverick npm release guide

[MAV-112](tasks/MAV-112.md) prepares one tested pair per source revision. The owner authorizes publication separately. The first scoped versions advance the local patch and alpha numbers to distinguish the candidates from the earlier archives. The renderer keeps its experimental status.

| Package | Candidate | npm tag | Public API |
| --- | --- | --- | --- |
| [@morvillestudios/maverick](https://www.npmjs.com/package/@morvillestudios/maverick) | 0.8.1 | latest | ESM and CommonJS, root and /dist, bundled declarations, zero runtime dependencies |
| [@morvillestudios/maverick-render3d](https://www.npmjs.com/package/@morvillestudios/maverick-render3d) | 0.1.0-alpha.7 | next | ESM with declarations, Three.js 0.180.0, standalone or paired with the engine |

Both use the repository MIT license. The renderer declares Three.js as a dependency. Retain applicable notices when bundling. Neither archive includes the IDE, demos, character assets, the private physics contract or the scaffolding CLI.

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

The last command builds both packages, checks recovery, previews and packs each archive, and runs npm publish in dry-run mode. It checks file lists, licenses, package identities, SHA-512 values and dependency graphs. Two isolated wizard projects exercise types, imports and Vite builds. The 3D probe checks a rendered WebGL2 pixel. Review `.artifacts/npm/release.json` and both tarballs. A local working tree can contain changes beyond its recorded HEAD. Use the workflow artifacts for a release.

## Migrate a game or host

Replace imports of `maverick` and `maverick/dist` with the corresponding scoped paths. Replace `@maverick/render3d` with `@morvillestudios/maverick-render3d`. Remove the old dependency keys, local vendor archives from the dependency list, path aliases and development checkout overrides. Update generated registration code and editor helpers with the project. Keep project filenames such as `maverick.project.json`. The unscoped registry name belongs to a different project.

Before publication, install the appropriate downloaded archives from a directory containing both files. Omit the renderer for 2D. Keep this temporary file-based installation out of the final consumer lockfile.

```sh
npm install -D ./morvillestudios-maverick-0.8.1.tgz ./morvillestudios-maverick-render3d-0.1.0-alpha.7.tgz
```

After publication, Avatarium and later Cinemo should use these exact pins for bundled builds. A standalone renderer host can install just the renderer. Use production dependencies for packages loaded at runtime.

```sh
npm install --save-dev --save-exact @morvillestudios/maverick@0.8.1 @morvillestudios/maverick-render3d@0.1.0-alpha.7
```

Commit the consumer manifest and regenerated lockfile together after verifying the integration. For subsequent releases, update package versions and locks, CLI and wizard pins, tests and documentation together. Regenerate manifests with `node tools/qa/sync-project-wizard-template.mjs --write`.

## First publication and GitHub Actions

1. Confirm npm organization membership, permission to create public packages under `@morvillestudios`, access to both names and account 2FA. Verify the package names and repository ownership. A 404 alone does not establish rights.
2. Configure the GitHub environment `npm-production` with required reviewers and a deployment branch restriction to protected `master`. Disable self-approval where available. Confirm those protections before enabling publication. The workflow references the environment. Repository administrators manage its rules.
3. Run [Maverick npm pair](../../.github/workflows/publish-npm.yml) on master with the default **verify** choice. Both archives and the manifest are in the `npm-<commit>` artifact for 14 days. Review both before authorizing either. Ordinary CI has read-only repository access.
4. If npm package settings are unavailable before first publication, bootstrap the missing names interactively only after explicit authorization. Download and extract the approved artifact, compare its manifest and SHA-512 values with the successful verification run, then use a maintainer account with 2FA in the extracted directory. Skip any version already present with identical integrity. Stop on a mismatch. This manual bootstrap does not carry GitHub provenance.

   ```sh
   npm whoami --registry=https://registry.npmjs.org/
   npm publish ./morvillestudios-maverick-0.8.1.tgz --access public --tag latest --ignore-scripts --registry=https://registry.npmjs.org/
   npm publish ./morvillestudios-maverick-render3d-0.1.0-alpha.7.tgz --access public --tag next --ignore-scripts --registry=https://registry.npmjs.org/
   ```

5. For **each** package, configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) with GitHub Actions, organization `Morville-Studios`, repository `maverick`, workflow filename `publish-npm.yml`, environment `npm-production` and permission for direct npm publish. Use GitHub-hosted runners, Node 24 with npm 11.5.1 or newer. No long-lived npm token is required.
6. For an authorized release select **publish-both** on master. Inspect that run's tested artifacts before approving the environment. Only the publish job receives OIDC permission. It verifies the manifest digest, source SHA, identities, tags, versions and archive hashes before checking both registry records. It publishes the verified files without rebuilding, requests provenance on public GitHub repositories and installs both exact registry versions in isolation. After manual bootstrap, run from the same revision to verify existing identical versions. Avoid a rebuild with different inputs.

## Recovery and final acceptance

npm publishes one package at a time. If interrupted, retain the original workflow artifact. Compare each `npm view <name>@<version> dist.integrity` with the manifest. Correct the cause and rerun the failed publish job against the same artifacts while available. Matching versions are skipped. Conflicting bytes stop both uploads. Never overwrite or unpublish a version to retry. If the original pair cannot be recovered, choose fresh versions and repeat preparation. Keep VR gated until both packages and host acceptance pass.

From a clean Avatarium checkout with no sibling Maverick repository or `MAVERICK_ROOT`, install the exact pins above. Confirm the host builds through the package imports. Copy only the approved `release.json` and [consumer checker](../../tools/qa/check-npm-consumer.mjs) from the same revision to the host root for verification. Run `npm ci` and `node check-npm-consumer.mjs`. The checker validates both pins, registry URLs, installed paths, integrity and imports. Start Avatarium, render an existing actor and play a motion. Record the host revision, commands, load evidence, workflow URL, source SHA, registry URLs, tags and integrity values in MAV-112. Repeat with Cinemo when its integration begins.
