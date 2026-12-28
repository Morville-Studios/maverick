# 0074 · Concurrent save sessions

Accepted for LIFE12-04 under the approved additive runtime design.

SaveManager and SaveSlots preserve their synchronous adapters, policies and stored envelopes. A check followed by a localStorage write cannot guarantee atomicity across tabs. For games that need this guarantee, expose openSaveSession in the same package. Use one native IndexedDB transaction to check the caller's observed revision, apply existing SaveSlots rules and commit a new revision. Deletion retains just a revision and a null payload. No lock leases or Web Locks are required. Return changed on stale revisions and storage when durable coordination is unavailable. Never report success until transaction completion.

An opt-in store means games must explicitly import a legacy slot before switching writers. Preserve the original and avoid dual writes. Roll back by closing sessions and returning to the original store after reconciling newer progress. See the [session guide](../CONCURRENT-SAVES.md) for adoption and conflict handling.
