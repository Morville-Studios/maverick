# Browser asset delivery, caching and safe game updates

Maverick 1.1.0 candidate · B11-01. The existing 1.0.0 loading and version APIs remain available.

## Generated and custom games

Run `npm run build` in a new create-maverick project. The postbuild step hashes the emitted files, stamps index.html and writes version.json with the project ID, build identity and SHA-256 hashes of startup files. Serve the built directory over HTTPS or localhost. Game assets shows the current build and check time and offers **Repair / Refresh Game Assets**. A development server has no deployed build. Change the checkpoint confirmation in src/delivery.ts when adding saves or multiplayer. Remove the delivery script tag for a game with custom controls.

Deploy immutable hashed assets first with `Cache-Control: public, max-age=31536000, immutable`. Retain previous assets while old clients run. Publish the shell and version.json together with `Cache-Control: no-cache`. Revalidate mutable public files. Preserve the original bytes through the CDN. Keep each game’s project ID unique on the origin.

```ts
import { GameAssetDelivery } from '@morvillestudios/maverick'

const delivery = new GameAssetDelivery({
  gameId: 'island', currentVersion: buildId, requireManifest: true,
  pollIntervalMs: 60000, onUpdateAvailable: showUpdate, onError: showRetry
})
delivery.start()
// After the player explicitly requests repair, checkpoint returns true only at a safe exit.
await delivery.apply({ repair: true, checkpoint })
// At teardown
delivery.dispose()
```

Use `apply({checkpoint})` for an ordinary update. A consumed version pointer must match the project. With requireManifest, startup includes index.html and relative startup paths plus sha256. A failed verification or checkpoint leaves the current session in place. A refresh request does not prove the CDN served the new shell. Compare the build again at next launch. No automatic reload occurs. Projects using only a plain version pointer can omit requireManifest and own verification.

For public immutable downloads needing optional offline replay, pass the loading task signal into `delivery.readAsset({url, sha256}, signal)`. This verifies bytes and shares simultaneous transfers. Cache Storage is best effort and respects no-store. Repair deletes only `delivery.cacheName` and refreshes the verified startup files. The game owns service worker coordination and must request each changed immutable URL. Offline shell installation, private user data and pinned offline packs are separate concerns. Browser caching does not guarantee permanent offline access.

Reproduce the browser check with `node tools/qa/browser-delivery11.mjs path/to/generated-game/dist` after building Maverick and a generated game. The fixture checks 100 stage declarations, two initial data requests, one B request, zero extra A requests and one changed revision. It tests verified offline bytes, then opens the built starter, triggers repair, observes a second navigation and checks the save, sound preference and neighboring cache. This checks the independent generator used by hosts. IDE adoption and production CDN headers still belong to those deployments.

## 1. Load only what the player needs

A game with 100 stages must not download all stage assets on first launch. The browser should initially load the shell, minimal shared resources and the first usable scene. Each scene declares its needed assets in a managed loading batch, then prepares, commits and displays once ready. Use existing `Game.onPreload`, `Scene.onPreload`, `Game.launch(initialSceneId, options)`, `game.Scenes.loadTo`, `LoadingBatch`, `LoadingSession` and existing 3D/asynchronous preparation paths. Do not replace those with a separate fetch/cache engine. Shared declarations are for genuinely shared assets, not a global manifest of every stage. Dynamic scene/region asset dependencies are allowed if declared explicitly. Prefetch only when justified by the next likely transition and within network/memory budgets; never download all future stages as an unbounded background operation. Cancel stale work, unload unused resident resources and retain shared dependencies. Separate network fetch/bytes, decompression, CPU decode and GPU residency. Cache hits and resident GPU resources are different measures.

`LoadingBatch.image/audio/json/font/task` declare assets; use `manifest` for image/audio batches with optional version. Models, associated textures, animations and shaders use the existing renderer asset/prepare path, with public APIs, not private engine code. See [managed loading](SPEC-LOADING.md), [optional content packs and browser asset tests](ENGINE-PARITY.md), and the installed package declarations. For a basic game, declare only its initial assets; for another stage, call the existing managed scene transition. Do not add network requests to frame updates/rendering on the basis that the runtime is browser-based.

## 2. Cache unchanged content; invalidate only changed content

Use immutable, content-hashed asset URLs/build manifests for each independently versioned image, texture, model, sound, map, font, animation and script. Same content and variant = same URL identity; unchanged content reuses browser cache (subject to browser/HTTP cache policy). Changed bytes = new hash/URL; only changed assets and their dependency closure need new downloads. Deduplicate simultaneous requests for identical versioned resources, and use stable logical asset IDs separately from physical URLs. Shared assets retain their existing URL across different stages and compatible game releases. Deploy immutable assets first, then atomically publish the manifest/app version pointer. Keep old referenced assets available through the transition; never mix incompatible old/new game code, manifests and assets. Versioned optional packs validate compatibility before replacement.

Existing 1.0 APIs: `appendCacheBust` in src/CacheBust.ts, `AssetManifestLoader` in src/PersistenceAndAssets.ts and `LoadingBatch.manifest` can add a version query token for image/audio; existing SpriteManager and SoundMixer support cache bust controls. Use an actual asset/content version, not a new random/timestamp for every art fetch; a single global build token would unnecessarily invalidate all URLs when only one file changed. Prefer hashed filenames where the hosting/CDN configuration does not honor query-string cache keys. Verify cache headers and immutable versioned URLs in the actual deployed application. No unconditional `no-store` for all art. Standard HTTP caching works without a service worker; optional offline/PWA caching needs an explicit policy and should not be forced on every game.

## 3. Detect a new deployed build, and offer Repair / Refresh Game Assets

Existing `VersionChecker` in src/PersistenceAndAssets.ts fetches `version.json` with a timestamp query and no-store/no-cache, compares the deployed version with the running version, exposes an update signal and optional polling. Provide a lightweight uncached deployment pointer, e.g. `{"version":"build-identity"}`, aligned with release/build manifest. Check on launch and periodically or when returning to focus, using a bounded interval and network/error handling; when a new version is ready, tell the user and allow safe update after saving/checkpointing or exiting a multiplayer/critical session. For mandatory compatibility updates, show the reason and apply at the safe boundary. Do not silently reload mid-battle or erase progress. Add a visible **Repair / Refresh Game Assets** action in game settings or startup troubleshooting; show version and last check, retry stale caches even when current and deployed version IDs match.

```ts
import { VersionChecker } from '@morvillestudios/maverick'
const checker = new VersionChecker({
  currentVersion: BUILD_VERSION, // generated from the deployed game version
  versionUrl: './version.json',
  pollIntervalMs: 60_000
})
// Alternatively pass onUpdateAvailable in the constructor; offer an update at a safe save boundary.
checker.start(true)
// Dispose at game/application teardown.
```

Prefer the documented constructor callback `onUpdateAvailable` instead of guessing method names; keep a single checker. `VersionChecker.reloadApp(clearCacheStorage = true)` invokes cache storage deletion and reload. **Important limit:** the current true/default implementation clears every Cache Storage key in the current origin, not just one game; it does not clear all browser HTTP cache, purge the CDN, automatically update a service worker or delete localStorage/SaveManager entries. Do not use it indiscriminately on origins serving multiple games. In a shared origin, remove only verified cache names owned by this game, coordinate any game-owned service worker/manifest, then call `VersionChecker.reloadApp(false)`; when project-specific cache cleanup is not implemented, use the no-cache-pointer/versioned asset-busting path and explicitly document its limitation rather than destroy other app caches. Never clear saves, account storage, settings or unrelated IndexedDB. Use GameAssetDelivery.apply for game-scoped repair with explicit confirmation and a checkpoint.

Official HTTP cache behavior depends on the hosting headers and browser. An update is successful only when actual current build and assets match the manifest; do not loop reloads indefinitely when version pointer/CDN is inconsistent. On failed download or offline state, keep the last known playable compatible version, retain progress, show clear error/retry and avoid broken mixed builds. Do not assume an upstream update is available or new version is verified because a cache-clearing call returned.

## 4. Generated games and acceptance

Maverick IDE and external agents should consume the above public runtime contract by default in new managed games; expose game-specific project loading settings and build version, deployment manifest/cache header instructions, and repair UI wiring. Reuse existing wizard/starter/managed loading paths. This is an adoption/verification requirement, not a claim that all current samples or third-party consumers are already wired. Maverick owns reusable browser runtime; each game/host owns deployment configuration, version publication, save checkpoint and update UI. IDE should verify built artifacts and no code duplicates; no mandatory IDE dependency in the game.

Bounded proof (reuse existing loading/cache-bust-and-version-checker tests, do not rerun closed parity suites needlessly): (1) a 100-stage manifest with minimal synthetic assets, first network trace shows only shell/shared/first stage, not 99 later; (2) navigate stage A then B then A, unchanged versions reused and stale fetch/cancel bounds, low-resource residency; (3) deploy one edited asset and one new game version; unchanged asset URLs/cache reused, only altered resource/dependency closure refreshed; (4) offline/reload, manifest failure, stale service-worker cache where applicable, forced repair succeeds or displays honest recovery status, SaveManager progress/settings intact and unrelated same-origin cache data unchanged; (5) fresh IDE generated project with real build version and visible repair action, exported game operates independently, browser network traces verify update. Distinguish implemented primitives, host deployment configuration and independent built-game acceptance. No performance-only downgrade of verified quality.

See [SPEC-LOADING](SPEC-LOADING.md), [AI-GUIDE](AI-GUIDE.md), [engine cache helpers](../src/PersistenceAndAssets.ts), [Loading](../src/Loading.ts). Existing tests: test/loading.test.ts and test/cache-bust-and-version-checker.test.ts.
