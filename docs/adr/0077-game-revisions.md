# 0077 · Atomic game revisions

Accepted for LIFE12-03 and LIFE12-05 under the approved additive runtime design.

VersionChecker discovers a deployed revision. GameAssetDelivery.apply verifies a hosted startup and requests a refresh, but the host still controls navigation. ContentCatalog installs verified packs in memory. Games that need a durable multi-file update can opt into GameAssetDelivery.installRevision and read a complete startup from currentRevision through a stable bootstrap.

Reuse the checked startup manifest and VerifiedAssetReads. Retry only on explicit request. Require a stable game identifier and save compatibility marker. Cache verified public dependencies independently to resume a failed install. Reject no-store responses for durable installation. Keep a current and previous startup snapshot together in IndexedDB. Swap them only after full verification, an approved checkpoint and a transaction that checks for intervening commits. Use the same path to roll back. An interrupted first launch can retry the committed revision offline. No game save or preferences share the revision store.

The storage cost is two complete startup sets plus best-effort transfer caching. Keep later stages demand-loaded. The existing hosted flow remains available. Browser storage is evictable. The application owns its bootstrap, service worker, compatible save semantics and startup acknowledgement. See [delivery guidance](../GAME-REVISIONS.md).
