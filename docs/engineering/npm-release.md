# Maverick npm release guide

[MAV-112](tasks/MAV-112.md) prepares one tested pair per source revision. The owner authorizes publication separately. The follow-up increments the patch and alpha versions to validate both trusted publishers. Runtime APIs and dependencies are unchanged. The renderer keeps its experimental status.

| Package | Candidate | npm tag | Public API |
| --- | --- | --- | --- |
| [@morvillestudios/maverick](https://www.npmjs.com/package/@morvillestudios/maverick) | 0.8.2 | latest | ESM and CommonJS, root and /dist, bundled declarations, zero runtime dependencies |
| [@morvillestudios/maverick-render3d](https://www.npmjs.com/package/@morvillestudios/maverick-render3d) | 0.1.0-alpha.8 | next | ESM with declarations, Three.js 0.180.0, standalone or paired with the engine |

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

The last command builds both packages, checks recovery, previews and packs each archive, and checks the registry before running npm publish in dry-run mode for unpublished versions. Already published versions must match the archive integrity. Ordinary CI uses `npm run verify:npm -- --local-only` to test packages independently of release eligibility. It checks file lists, licenses, package identities, SHA-512 values and dependency graphs. Two isolated wizard projects exercise types, imports and Vite builds. The 3D probe checks a rendered WebGL2 pixel. Review `.artifacts/npm/release.json` and both tarballs. A local working tree can contain changes beyond its recorded HEAD. Use the workflow artifacts for a release.

## Migrate a game or host

Replace imports of `maverick` and `maverick/dist` with the corresponding scoped paths. Replace `@maverick/render3d` with `@morvillestudios/maverick-render3d`. Remove the old dependency keys, local vendor archives from the dependency list, path aliases and development checkout overrides. Update generated registration code and editor helpers with the project. Keep project filenames such as `maverick.project.json`. The unscoped registry name belongs to a different project.

Before publication, install the appropriate downloaded archives from a directory containing both files. Omit the renderer for 2D. Keep this temporary file-based installation out of the final consumer lockfile.

```sh
npm install -D ./morvillestudios-maverick-0.8.2.tgz ./morvillestudios-maverick-render3d-0.1.0-alpha.8.tgz
```

After publication, Avatarium and later Cinemo should use these exact pins for bundled builds. A standalone renderer host can install just the renderer. Use production dependencies for packages loaded at runtime.

```sh
npm install --save-dev --save-exact @morvillestudios/maverick@0.8.2 @morvillestudios/maverick-render3d@0.1.0-alpha.8
```

Commit the consumer manifest and regenerated lockfile together after verifying the integration. For subsequent releases, update package versions and locks, CLI and wizard pins, tests and documentation together. Regenerate manifests with `node tools/qa/sync-project-wizard-template.mjs --write`.

## Validate both trusted publishers through GitHub Actions

The owner published 0.8.1 and 0.1.0-alpha.7 manually. Use [Maverick npm pair](../../.github/workflows/publish-npm.yml) for the follow-up. A manual npm upload would consume the versions without validating the GitHub connections.

1. Check each package on npm. The GitHub Actions publisher should specify `Morville-Studios`, `maverick`, `publish-npm.yml`, `npm-production` and **Allow npm publish**. No long-lived token or separate dist-tag permission is needed. [npm requires a first successful trusted publication within two days](https://docs.npmjs.com/trusted-publishers/). Recreate an expired connection before approving deployment.
2. Push or merge the reviewed changes to `master`. The [Maverick npm pair workflow](https://github.com/Morville-Studios/maverick/actions/workflows/publish-npm.yml) automatically runs the full CI matrix and then prepares both packages. Pull requests run read-only CI. If both versions already exist, the push finishes without a deployment request. If either is new, an existing partner must match its published integrity or the release stops.
3. Open the new run and review the commit, both file lists and SHA-512 values in the prepare job. The artifact `npm-<commit>` lasts 14 days. Check for engine 0.8.2 on `latest` and renderer 0.1.0-alpha.8 on `next`. The renderer’s existing `latest` tag stays on its previous version. Click **Review deployments**, select **npm-production**, then click **Approve and deploy**. Approve only the latest reviewed master commit. Older runs stop if master has advanced.
4. Only the protected publish job receives OIDC permission. It checks the manifest and archive hashes, publishes the tested tarballs with provenance and verifies exact versions, integrity and imports from npm. Confirm both package settings show validated publishers and record the run URL. Skipping an already published version does not exercise its publisher.

## Manual recovery and final acceptance

For an optional check or retry, open **Maverick npm pair** in Actions, click **Run workflow**, choose `master`, select **verify** for a check or **publish-both** for a protected release, then click **Run workflow** in the dropdown. Manual checks enforce registry integrity even when both versions exist.

npm publishes one package at a time. Signed uploads can take several minutes to appear. The workflow waits up to 15 minutes for matching install metadata before testing the exact versions. If it times out, check both versions and their SHA-512 values before considering a retry. The wait itself never repeats a publish command. If interrupted, retain the original workflow artifact. Compare each `npm view <name>@<version> dist.integrity` with the manifest. Correct the cause and rerun the failed publish job against the same artifacts while available. Matching versions are skipped. Conflicting bytes stop both uploads. Never overwrite or unpublish a version to retry. If the original pair cannot be recovered, choose fresh versions and repeat preparation. Keep VR gated until both packages and host acceptance pass.

From a clean Avatarium checkout with no sibling Maverick repository or `MAVERICK_ROOT`, install the exact pins above. Confirm the host builds through the package imports. Copy only the approved `release.json` and [consumer checker](../../tools/qa/check-npm-consumer.mjs) from the same revision to the host root for verification. Run `npm ci` and `node check-npm-consumer.mjs`. The checker validates both pins, registry URLs, installed paths, integrity and imports. Start Avatarium, render an existing actor and play a motion. Record the host revision, commands, load evidence, workflow URL, source SHA, registry URLs, tags and integrity values in MAV-112. Repeat with Cinemo when its integration begins.
