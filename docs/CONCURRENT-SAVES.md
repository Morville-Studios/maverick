# Save safely across tabs

Use `openSaveSession` when multiple same-origin tabs or workers might update one game. Each successful save or deletion advances that slot's revision. An IndexedDB transaction compares the revision and commits the change atomically, even without Web Locks. Existing `SaveManager` and `SaveSlots` remain synchronous and keep their existing data.

## Start a session

```ts
import { openSaveSession } from '@morvillestudios/maverick'

type Progress = { stage: number }
const policy = {
  manual: ['campaign'],
  validate: (v: unknown): v is Progress =>
    typeof v === 'object' && v !== null && 'stage' in v && Number.isSafeInteger(v.stage)
}
const opened = await openSaveSession('island', 1, policy)
if (!opened.ok) throw Error(opened.reason)
const session = opened.value
try {
  const loaded = await session.load('campaign')
  if (!loaded.ok) throw Error(loaded.reason)
  const { revision, envelope } = loaded.value
  const stage = envelope?.data.stage ?? 0
  const saved = await session.save('campaign', revision, { stage: stage + 1 })
  if (!saved.ok && saved.reason === 'changed') {
    // Keep local progress and ask the player to reconcile with this version.
    const current = await session.load('campaign')
    console.log('Another session changed the campaign', current)
  } else if (!saved.ok) {
    throw Error(saved.reason)
  } else {
    console.log('Use this revision for the next change', saved.value.revision)
  }
} finally {
  session.close()
}
```

Keep the revision paired with the state the player actually used. A conflict requires reloading and deciding whether to adopt the new save, merge game-specific progress or offer another slot. Retrying stale data with a newer revision can undo another player's progress. Keep inputs unchanged until the operation resolves.

Use `session.delete(slot, revision)` for removal. An empty slot returns a null envelope. Revision zero means it was never written. A deletion preserves its revision to prevent older sessions from restoring deleted progress. Existing slot permissions, checkpoint and autosave identifiers, validation, migrations and synchronous confirmation callbacks apply. Collect user input before starting the transaction. Pass a synchronous confirmation callback after approval. Loading migrates only in memory. Explicitly save with the observed revision to commit migrated data.

## Bind a player menu from 1.3.0

Use `createSessionSaveMenu` for an asynchronous IndexedDB game. Keep `createSaveMenu` for existing synchronous slots. The game owns the session, captures a detached snapshot and restores validated data. Pass the returned menu as the shell's `saves` option. Give one menu responsibility for manual writes. If gameplay has already loaded a manual slot, supply its observed revision. The menu needs read access to verify revisions. Leave write-only slots to game code.

```ts
import { createSessionSaveMenu, openSaveSession, SaveManager } from '@morvillestudios/maverick'

const policy = {
  manual: ['campaign'],
  validate: (v: unknown): v is number => Number.isSafeInteger(v)
}
const opened = await openSaveSession('island', 1, policy)
if (!opened.ok) throw Error(opened.reason)
const session = opened.value
const initial = await session.load('campaign')
if (!initial.ok) {
  session.close()
  throw Error(initial.reason)
}
let stage = initial.value.envelope?.data ?? 1
const saves = createSessionSaveMenu(session, () => stage, value => { stage = value }, {
  loaded: { slot: 'campaign', revision: initial.value.revision },
  legacy: new SaveManager('island', 1).slots(policy)
})
// Supply { shell: { saves } } when mounting the game. Close session at teardown.
```

The menu reads the current revision on opening and when the selected slot changes. A newer revision disables replacement until the player explicitly loads it, accepts a newly empty slot or selects a different slot. The menu requires read permission to inspect revisions. Automatic slots remain load-only. A failed write keeps local progress intact.

Omit `legacy` unless offering migration. **Import** requires an untouched manual destination and explicit approval. It copies the source without changing the current game or the old slot. Choose **Load** to play the imported progress. A deleted destination is never treated as untouched. Test rollback on the original store before allowing new legacy writes.

Overwrite, deletion and import ask for confirmation before starting a transaction. Supply `confirm(action, slot, savedAt)` for a game-owned prompt returning a boolean or promise. Reject or close the dialog while the prompt is pending to cancel. Once submitted, a transaction can finish even after closing. Duplicate clicks are disabled during the operation. Late reads cannot restore gameplay into a closed dialog. On reopening, the menu reads the committed state.

## Bring existing saves forward

1. Stop legacy writers and keep a backup. Open both APIs with the same game namespace, current schema and policy. The stores are separate.
2. For each slot, use `new SaveManager(namespace, version).slots(policy).load(slot)` on the old store. Handle missing slots separately. Resolve corrupt data and migration failures before proceeding.
3. Use `session.load(slot)` on the new store. Import only a successful legacy result into an untouched slot with `session.save(slot, 0, legacy.value.data)`. A nonzero revision may represent a deliberate deletion. On `changed`, inspect the new state. Never import automatically over it.
4. Verify with a fresh session and keep a single active writer path. The new envelope records the import time. Preserve the original for rollback and reconcile any later progress before reopening old writers.

The browser controls storage availability and retention. A denied or unavailable IndexedDB returns `storage`. Quota exhaustion can return `quota`. Tell players progress is unsaved and retain in-memory progress for recovery. Do not silently create a second save store. Invalid namespace, version or slot declarations reject the opening promise. These sessions coordinate one origin and storage partition, without cross-device synchronization.

## Verify

After building, with Playwright and its browsers available, run `node tools/qa/browser-matrix12.mjs`. [The session menu browser check](../tools/qa/session-menu13.mjs) uses two same-origin tabs and covers stale writes and deletes, replayed clicks, closure, interruption before consent, migration refusal and acceptance, automatic slots and recovery from a simulated quota failure.

After building, run `node tools/qa/browser-game-shell.mjs`. The concurrent save checks race two sessions across 20 interleavings each with the browser's default capabilities and with Web Locks disabled. They verify migration failure, stale writes and deletes, termination of an active worker and independent progress in a second slot.
