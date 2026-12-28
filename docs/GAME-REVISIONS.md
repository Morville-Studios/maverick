# Recover interrupted downloads and update a game offline

Use [hosted delivery](BROWSER-ASSET-DELIVERY.md) for ordinary website refreshes. For a game with a stable launcher that must survive an interrupted multi-file update, install the complete startup through `GameAssetDelivery`. The launcher must be independently available. Maverick does not install a service worker, navigate the page or execute downloaded scripts.

## Prepare a release

Publish each startup file before updating `version.json`. Include a unique `version`, your `gameId`, a nonempty `compatibility` string and a `startup` array containing `{url, sha256}` entries. List `index.html` and every dependency needed for the first playable scene, up to 128 distinct relative paths. Use lowercase SHA-256 hex. Keep public files cacheable. A startup response with `Cache-Control: no-store` cannot be installed. Deliver later scenes separately on demand.

Keep the same compatibility marker only while both builds can read the player's saves. Use a new version for every change. Validate the actual save schema with your save policy before confirming a checkpoint. A compatibility string cannot prove a game-specific migration or authenticate an untrusted server. Keep the manifest on a trusted HTTPS origin.

## Load, install and roll back

```ts
import { GameAssetDelivery } from '@morvillestudios/maverick'

const delivery = new GameAssetDelivery({
  gameId: 'island', currentVersion: '1', versionUrl: './version.json', requireManifest: true
})
const compatibility = 'island-saves-v1'
const change = {
  compatibility,
  checkpoint: async (target: string) => saveProgressFor(target)
}

// At launch, prefer the complete prior installation, even while offline.
const startup = await delivery.currentRevision(compatibility)
  ?? await delivery.installRevision(change)
if (startup) launchGame(startup.files, startup.version)

// Run only when the player requests an update or rollback.
const update = () => delivery.installRevision(change)
const rollback = () => delivery.rollbackRevision(change)
```

The game supplies `saveProgressFor` and `launchGame`. Return true only when leaving the session is safe. Use one returned file map for the entire launch. Resolve startup requests against its relative paths and stop if an entry is absent. Fetching a newer script by its original URL could mix versions. A declined checkpoint returns undefined. An unchanged installation needs no checkpoint. Release the delivery instance with `dispose()` at teardown.

Installation verifies the bytes before committing the current and previous startup together in IndexedDB. The caller receives an isolated copy. If the app exits while downloading, validating or activating, read the committed revision again. If the first launch fails, retry the complete new startup or explicitly roll back offline. Rollback swaps the current and previous versions and requires an approved checkpoint. Neither operation changes saves or preferences.

## Handle failures

A transfer runs once per request. Pass an `AbortSignal` as `change.signal` for cancellation. A 60-second deadline cancels the installation signal. Keep checkpoint callbacks bounded and responsive. Handle rejected promises, show the player a retry option and keep the prior installation available. Retry after reconnection. Verified unchanged files can be reused from the current revision or the per-game Cache Storage entry. Partial bytes are discarded. A competing activation rejects a stale commit. Re-read the current revision before deciding to retry.

Allow storage for two startup snapshots and optional cached downloads. Quota exhaustion or unavailable IndexedDB blocks installation. Browser data can be evicted. Keep a recovery download path and back up critical progress independently. Hosted cache repair clears only the transfer cache and leaves committed installations intact.

Run `node tools/qa/browser-game-shell.mjs` after building. The delivery checks exercise a controlled network, interrupted streams, corrupt responses, cache reuse, offline reopen, quota and commit failures, manifest mismatch, concurrent activation and rollback. Validate the deployed launcher, service worker and server headers separately.
