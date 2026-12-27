# Saving, resuming and repairing a browser game

Use the root `@morvillestudios/maverick` exports. Keep your game's schema and rules in the game. Save plain JSON snapshots of progress. Rebuild resources such as the viewport and loaded models on resume.

## Choose what the player can do

This example allows three manual slots and a separate checkpoint. Assign a permanent, origin-unique game ID. Keep the ID stable across releases.

```ts
import { SaveManager, createSaveMenu, GameAssetDelivery } from '@morvillestudios/maverick'

type Progress = { stage: number }
const validate = (data: unknown): data is Progress => {
  const stage = (data as Progress | null)?.stage
  return typeof stage === 'number' && Number.isSafeInteger(stage) && stage >= 1 && stage <= 100
}
let progress: Progress = { stage: 1 }
const manager = new SaveManager('island', 2)
const migrations = { 1: (old: Record<string, unknown>) => ({ stage: old.level }) }
const manual = manager.slots({
  validate, migrations, manual: 3, confirmOverwrite: true, confirmDelete: true
})
const checkpoint = manager.slots({ validate, migrations, checkpoint: true })
const hardcore = manager.slots({ validate })
const saves = createSaveMenu(manual, () => progress, data => { progress = data })
const delivery = new GameAssetDelivery({ gameId: 'island', currentVersion: '2' })
const repair = () => delivery.apply({
  repair: true,
  checkpoint: () => checkpoint.save({ kind: 'checkpoint' }, progress).ok
})
```

Use `manual: ['Harbor', 'Summit']` for named slots, or `autosave: true` and `service.save({ kind: 'autosave' }, progress)` for automatic writes. The string `'autosave'` is always a separate manual name. Names must be unique, nonempty and free of colons. Numeric counts allocate string names starting with `'1'`. Nothing saves on its own.

Give each mode only its permitted service. In hardcore mode use `hardcore` for every menu, checkpoint and automatic call, dispose old handlers and omit the repair callback above. The empty policy rejects every operation and leaves normal progress intact. A read-only replay can set `write: false`, which also blocks deletion. Disable individual operations with `load: false` or `delete: false`. A confirmation policy applies to every slot in that service. A separate automatic service keeps background checkpoints independent of prompts.

## Use a built-in dialog, a custom button or no menu

With an existing Game instance and container, opt into the standard dialog. The engine pauses updates while the dialog is open and returns focus to the canvas on close.

```ts
game.mount(host, { shell: {
  saves, repair, storageKey: 'island', profile: 'auto', independentResolution: true,
  controls: { audio: true, graphics: true, display: true, save: true, load: true, repair: true }
} })
```

Omit `saves` or `repair` to leave those features out. Set any control to false to omit its elements. The save switch includes manual deletion. Automatic and checkpoint slots appear as load choices when enabled on the supplied service. The menu uses browser confirmation when required. Supply a fourth synchronous callback to `createSaveMenu` to customize confirmation. For an asynchronous dialog, collect consent in your own UI before retrying and compare the slot and timestamp in the callback.

For a fully custom layout mount with `game.mount(host, { shell: false })`. Use ordinary HTML controls and the same services. Keep game input paused during your own dialogs and restore keyboard focus afterward. With no menu, call these APIs from game logic.

```ts
const rows = manual.list() // per-slot metadata or issue, including empty slots
const result = manual.load('1')
if (result.ok) progress = result.value.data
const saved = manual.save('1', progress, (_, previous) =>
  window.confirm('Replace save from ' + previous.savedAt + '?'))
if (!saved.ok) console.warn(saved.reason)
```

Use `manual.delete('1', confirmCallback)` to delete. Use `game.Sounds.setBusVolume('music', 0.5)`, `game.Viewport.setRenderScale(0.8)`, the host's browser fullscreen controls and `repair()` for equivalent custom actions. The independent profile option keeps the graphics budget separate from output scale. Forward `onSettings` to the game's 3D quality selection. Configure the [deployment version and startup manifest](BROWSER-ASSET-DELIVERY.md) before exposing repair. Release the delivery instance with `delivery.dispose()` at shutdown.

## Preserve progress through upgrades

The synchronous adapter and original `SaveManager.save/load/delete` API remain available. Legacy calls have unrestricted access, so keep the manager private. Manual slots retain their original keys. Listing inspects declared slots only. Each entry reports its stored version and timestamp or an issue. Loading migrates a parsed copy in memory. Only a later successful save replaces the original. Keep migrations and validators pure. Use a custom synchronous adapter only if its single-key writes are atomic and it throws on failure.

| Issue | Response |
| --- | --- |
| missing | Offer a new game. |
| forbidden | Check mode and allowed slot names. |
| invalid | Fix the snapshot or schema before retrying. |
| corrupt, migration | Preserve the original and offer recovery from another slot. Check the schema chain. |
| confirmation, changed | The action lacked consent or the stored value changed during confirmation. Refresh and ask again. |
| quota, storage | Tell the player progress was not saved. Check available space and browser permissions. |

Browser local storage can be cleared, evicted, blocked or modified. Without a browser the default is temporary memory. Use a game-owned authenticated service for cross-device saves, competitive state and rewards. Synchronous browser slots provide no anti-cheat guarantee or cross-tab transaction lock.

## Keep development tools out of the game

Use a separate development entry or guard the entire import with a build-time flag, for example `if (import.meta.env.DEV) void import('./dev-scenarios')` in Vite. Keep privileged endpoints out of the production server. Inspect emitted modules and code. Run `node tools/qa/browser-save-slots.mjs` after building Maverick to check a production consumer, scoped repair, menu controls, hardcore, profile persistence and a full browser process restart. Pass an installed package's `dist/esm/index.js` path to test that installation.
