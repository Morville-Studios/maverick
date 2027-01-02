# Maverick npm release guide

The [2.0.0 milestone](tasks/MAV-166.md) retains the M14 planning IDs. See the [migration guide](../HANDOFF-200.md) before upgrading a game. A master push triggers automated publication after CI. Keep unreleased work off master until ready. Ship reusable runtime features in one MIT-licensed package. The root declares Three.js 0.180.0. Keep applicable license notices when bundling. The private compiler workspace under packages/render3d supplies the implementation. Only the engine is published. The archive excludes demos, character models, authoring tools and test data.

The source version for this release is 2.0.0. CI checks that both standalone examples, install commands and tutorial pages use that baseline before assigning a patch. The next first-parent master commit on this baseline becomes 2.0.1. The prepare job updates current install pins and labels in the packaged guides, then records the tested version, filename, size and integrity in the run summary. The publish job verifies the archive against the same commit. Change the baseline explicitly for a new minor or major release.

| Entry under @morvillestudios/maverick | Modules | Purpose |
| --- | --- | --- |
| Root and /dist | ESM and CommonJS | Games, unified rendering, sprites, TileMap.fromTiled, isometric worlds, UI and sound |
| /strict-build | ESM and CommonJS | Node build plugin for the [strict GPU path](../HANDOFF-gpu.md#strict-gpu-games) |
| /analysis | ESM and CommonJS | Game benchmarking, requirements, scene analysis and report comparison |
| /compatibility | ESM and CommonJS | Device compatibility scoring and game preset selection |
| /screen | ESM and CommonJS | Screen-only Three.js surface and isometric coordinates |
| /runtime-physics | ESM and CommonJS | Character, contact and secondary physics without Three.js |
| /physics | ESM and CommonJS | Asset validation and schemas |
| /render3d | ESM and CommonJS | Standalone viewports, characters, GLB loading and scene drawing |
| /production | ESM and CommonJS | Room simulation, assets, terrain, character physics, joint and contact diagnostics, particles, crowds, GameVideo, StaticLightmap3D, VisibilityCells3D and OcclusionQueries3D |
| /cinematic | ESM and CommonJS | Camera controls, stereo capture and ink illustration |
| /xr | ESM and CommonJS | Headsets and hand input |
| /pose | ESM and CommonJS | Bind and sample existing skeletal clips |
| /cast | ESM and CommonJS | Inspect GLB assets and manage cast entries |
| /crowd | ESM and CommonJS | Plan crowd movement and coordinate agents |
| /color | ESM and CommonJS | Color transforms, lookup tables and scopes |
| /tween | ESM and CommonJS | Timed value changes and easing |

Use the [application guide](../USAGE.md) for working examples and [migration steps](../USAGE.md#migration). See the [AI checklist](../AI-GUIDE.md) for automated changes.

After verifying the unified release on npm, the owner can [deprecate the old package](https://docs.npmjs.com/cli/v11/commands/npm-deprecate/) with a migration notice. Preserve old versions for existing projects. The release workflow only publishes Maverick.

## Prepare and inspect

In a local source checkout, npm install and npm ci set the repository's Git hooks path to `.husky/_`. An unrelated custom path stops setup for reconciliation. Use `npm run setup:hooks` to reinstall. The pre-commit hook checks staged whitespace, typechecks the renderer and engine incrementally and runs focused unit tests. The types and tests use the working tree. Run `npm run preflight:commit` for the isolated index check. The pre-push hook runs full typechecking, the build through `npm test`, all root tests and tutorial bundle parity. Never bypass a failed hook.

### Local browser qualification

Install Playwright 1.66.1 outside the package. For example, in PowerShell from the repository root, after the project dependencies are installed, run

```powershell
npm install --prefix .artifacts/browser-qa --no-save playwright@1.66.1
$env:NODE_PATH = (Resolve-Path .artifacts/browser-qa/node_modules).Path
node .artifacts/browser-qa/node_modules/playwright/cli.js install chromium firefox webkit
npm run qualify:local
```

The local command runs the full offline-publication package checks, then tutorial navigation, installed Chromium and the Chromium, Firefox and WebKit matrix. It can fetch dependencies. Retain the source revision, candidate integrity, dirty-tree status, Node/browser versions, GPU and driver, enabled features, exact commands and results in the release ledger. Repeat on the actual release candidate if the source or archive changes. Record unavailable backends separately. Software smoke checks cannot approve hardware rendering, playback, physics, visual quality, performance or headset use. Run those checks locally under the [release criteria](../SPEC-1.4.0.md) before release.

Hosted workflows use `npm run test:portable` for build and unit checks and pass `--portable` to the archive checker in CI, release preparation and minimum-Node verification. This keeps archive validation, ESM, CJS, declarations and representative build checks on hosted runners. Full generated project tests remain in `npm test`. The portable archive check omits browser launches, runtime qualification and startup measurements. A green hosted job cannot establish these local results.

### Full local verification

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
node tools/qa/sync-headless.mjs --check
npm run verify:npm
```

The final command builds and packs Maverick, checks the file list, types, licenses, dependencies and integrity, then tests independent projects. It checks publication eligibility on npm with a dry run. Use `npm run verify:npm -- --local-only` to omit the publication check. In Windows PowerShell use `npm.cmd run verify:npm -- --local-only` to preserve the option. Exercise 2D and 3D physics, generated games, Vite bundles and WebGL2. Inspect installed packages and emitted code for unexpected editor dependencies. [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) owns editor journeys and export pilots. Its installation is independent of engine release preparation. Set CHROME_BIN if Chromium is outside its default location. The test enables the built-in WebSocket client on Node 20. Review the archive and `.artifacts/npm/release.json`. A local manifest can include uncommitted changes. Publish only the tested workflow artifact.

## Migrate a game or host

Replace the former standalone renderer import with `@morvillestudios/maverick/render3d`. Move each former /production, /cinematic and /xr import under `@morvillestudios/maverick`. Remove the old renderer dependency, copied engines, source aliases and sibling checkout overrides. Update generated code and editor helpers too. Keep project data and filenames unchanged. Older projects may remain pinned until migrated.

For mixed scenes let Game mount the shared viewport. Load assets through game.Viewport.Three and submit game.Viewport.draw3D(frame) before drawing UI. Remove legacy createNative2D wiring when using the default game viewport. Standalone applications can keep their own clock and call mountViewport or createViewport from /render3d.

Before publication install the workflow archive for local testing in a clean consumer. Keep the temporary file pin out of the final lockfile.

```sh
npm install --no-save ./morvillestudios-maverick-2.0.0.tgz
```

After publication install the exact registry version from the approved release manifest. For a bundled build use the following command for the baseline.

```sh
npm install --save-dev --save-exact @morvillestudios/maverick@2.0.0
```

Commit the consumer manifest and regenerated lockfile together after verifying the integration. For a coordinated baseline change, update the manifests, locks, and CLI pin together. Regenerate the headless validator with `node tools/qa/sync-headless.mjs --write`.

## Automatic publication

Each [master push](../../.github/workflows/publish-npm.yml) queues the entire CI and release sequence. Pull requests run CI only. GitHub's maximum concurrency queue holds up to 100 pending runs. Configure npm-production to restrict deployments to master with no reviewers. Local checks cannot verify hosted settings. Keep the engine npm trusted publisher bound to Morville-Studios/maverick, publish-npm.yml and npm-production. Only the publish job receives OIDC permission.

[Run 11](https://github.com/Morville-Studios/maverick/actions/runs/50743017228) published the historical 0.10.0 engine and separate renderer. The independent IDE consumes a published engine and is outside the engine release workflow. The commit that changes the root version to 2.0.0 publishes 2.0.0 when pushed as the master tip. Each subsequent first-parent commit adds one patch until the next version change. All versioning jobs use full Git history so reruns select the same version. Pushing multiple commits together publishes only the tip and may leave gaps. The runner stamps the manifest, lock, packaged guide labels and scaffold in its checkout without committing.

After CI passes, the prepare job checks the stamped package and builds demos using the archive. It uploads the archive and release.json for 14 days. The minimum-node job checks the manifest digest and runs the exact archive on Node 20.19.0 without repacking. The publication job verifies manifest and archive hashes, publishes to latest, waits for matching registry metadata and installs the exact version with a fresh cache. If the npm CLI reports ETARGET for that exact release while metadata is still propagating, verification rechecks the tag and integrity and retries installation with another empty cache within the same 15-minute window. It never repeats the upload. Dependency failures and integrity mismatches stop verification. Both local archive checks and registry checks use [the same required API list](../../tools/qa/check-npm-consumer.mjs) for all 17 public imports. Retain workflow and registry evidence before declaring success.

## Rebuild and review the playable gallery

After generating the candidate, run these from the repository root. The gallery shares one compressed original Celia model. Town also serves its own device export directory under town/tiers. Keep the manifest and its eight referenced files together. The lesson build shares runtime chunks among Beacon Reach, Dawn Relay and Maverick Market. Keep the earlier examples independent of those chunks.

```sh
npm --prefix examples/spatial run install:candidates
node examples/controller/build.mjs
node examples/spatial/audit.mjs --build-audit
node examples/spatial/browser.mjs --exports
node examples/spatial/gallery.mjs --sync-portal
node examples/spatial/browser.mjs --portal --lessons
node --test tools/qa/demo-guides.test.mjs
node examples/spatial/browser.mjs --portal --stereo
node examples/spatial/browser.mjs --portal --detail
node examples/spatial/browser.mjs --portal --stereo --town-trials
node examples/spatial/browser.mjs --portal --stereo --town-trials --original
node tools/qa/browser-scenery11.mjs
```

Use a browser with working graphics. Add --previews to the lessons run to refresh the four gameplay thumbnails. Review changes to generated files and keep only assets referenced by the new exports. Each demo needs player instructions, a link to a relevant wiki topic and the source location for each technique. The [lesson inventory](../TRAINING.md) provides a starting point for teaching and filming.

## Package acceptance

Compare the candidate with the [1.1.0 distribution measurements](../benchmarks/distribution12.md#approved-limits). The archive and installed package may each grow by at most 10%. Blank and Room may each transfer up to 5% more through first play under ordinary and restricted hosting.

Before publication, the isolated install checks the packaged README, AI guide and Device Score guide against the candidate version and export map. After publication, CI checks the same guides in a fresh registry installation before reporting success. A missing guide, stale install example or broken local link fails verification. A local candidate pass leaves registry verification pending.

## Recovery and host acceptance

A fresh push fails on a version collision. For an interrupted publication, compare the registry integrity from `npm view @morvillestudios/maverick@2.0.0 dist.integrity` with the manifest, substituting the run's actual version. Rerun the failed publish job with the original artifacts. A matching version can be verified again. Conflicting bytes block publication. Never overwrite or unpublish an existing release to retry.

Keep consumer projects on their published stable dependencies until approval and publication. Verify the candidate with Maverick’s clean package consumers. Avatarium, Cinemo and Maverick IDE own [adoption and product checks](../MAVERICK-016.md) after release.
