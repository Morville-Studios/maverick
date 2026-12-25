# Typed component updates · 019-D1 and 019-D2

## Fixed steps

Use the existing game update callback. The table adds no clock. Feed the same finite, nonnegative step in seconds at every simulation tick. Pause by withholding updates. Keep the game's existing catch-up policy. Call `update` for synchronous ticks. For host-managed worker ticks await `updateAsync` before advancing the next simulation step. Do not overlap steps or hand these promises to an unawaited update callback.

Install `@morvillestudios/maverick` and import from the package root. Existing `EntityQueries`, `GameplayTags`, `AbilityExecution` and `runBrowserJobs` calls remain supported. The optional table uses the existing query index and browser job scheduler.

```ts
import { ComponentTable, GameplayTags } from '@morvillestudios/maverick'

const tags = new GameplayTags([{ id: 'moving' }])
const projectiles = new ComponentTable({
  x: new Float32Array(1000),
  speed: new Float32Array(1000),
  ticks: new Uint32Array(1000)
}, { tags })
projectiles.set('shot', { x: 0, speed: 4, ticks: 60 }, ['moving'])

const stop = projectiles.register({
  id: 'move', order: 0, condition: 'moving', includeIds: true,
  run({ columns, count, dt, edits, ids }) {
    for (let i = 0; i < count; i++) {
      columns.x[i] += columns.speed[i] * dt
      if (columns.ticks[i] && --columns.ticks[i] === 0)
        edits.push({ remove: ids![i] })
    }
  }
})
projectiles.update(1 / 60)
console.log(projectiles.get('shot'))
stop()
projectiles.dispose()
```

A table has one homogeneous layout and fixed capacity. Column types are Float32, Float64, Int32, Uint32 or Uint8. The constructor copies the layout. Use `set` to populate rows. IDs are stable. Numeric slots may move when entities are removed. Unfiltered systems run in dense slot order. Component filters select IDs in the existing query order and a tag condition can restrict the selection further. Reuse existing abilities to decide which entities to add, tag or remove. Keep gameplay policy outside the scheduler.

Systems run by order then ID. Each partition gets its own columns and a first index within the selection. Numeric changes reach subsequent systems that tick. Queue structural changes in `edits` as `{remove:id}` or `{id,values,tags}`. They commit after all systems in system, partition and entry order. Do not retain partition arrays. Keep kernels synchronous, deterministic and free of side effects. Table rollback cannot undo writes to external state. The optional `mount` hook returns a teardown function. Unregister between ticks or dispose to release all registrations and workers.

## Workers and recovery

Supply `{worker: () => new Worker(url), partitions: 2}` to the constructor. A dedicated worker receives one browser job message per partition. Dispatch the same kernel by `event.data.input.system`, mutate its columns, then return that block exactly once with `postMessage(block, componentTransfers(block))`. Use a module worker from a trusted application URL when the site's script policy prevents blob workers. The [typed consumer fixture](../../tools/qa/component-game019.ts) embeds a closure-free test kernel.

A missing worker API or failed factory uses the serial kernel. An active worker error or cancellation rejects the uncommitted step and releases the pool. Pass an AbortSignal as the second argument to `updateAsync`. Retry from committed rows using `update` for serial recovery. The browser scheduler also exports `BrowserJobPool` for repeated pure job graphs. Its optional transfer callback transfers ownership of selected input buffers. Never submit live game storage for transfer. Dispose a pool when finished.

## Measurements

Reference desktop from the [prior scheduler run](../benchmarks/evidence-019.md), Windows, Ryzen 7 5700G, Edge 159. The [isolated renderer-independent browser fixture](../benchmarks/components-019.json) used four warmup ticks and 60 measured ticks per row at a fixed 1/120 s simulation step. The gate was p95 ≤2 ms at 1k and ≤8 ms at 10k, with 8/32 MiB numeric working storage. All 24 workload, size and execution combinations passed. Values are wall time in milliseconds including dispatch, transfer and merge. The baseline runs the same arithmetic directly on typed arrays. The first warmup captures startup separately.

Entities | Workload | Direct p95 | Table p95 | Two workers p95 | First worker tick
---|---|---:|---:|---:|---:
1,000 | Movement | 0.1 | 0.1 | 1.1 | 121.7
1,000 | Projectile lifetime | 0.1 | 0.2 | 0.3 | 15.8
1,000 | Gameplay score | 0.1 | 0.2 | 0.3 | 11.3
1,000 | Combined | 0.1 | 0.2 | 0.3 | 9.5
10,000 | Movement | 0.1 | 0.5 | 0.6 | 12.0
10,000 | Projectile lifetime | 0.2 | 0.6 | 0.7 | 12.5
10,000 | Gameplay score | 0.4 | 0.8 | 1.3 | 23.9
10,000 | Combined | 0.6 | 1.1 | 1.0 | 15.4

Every final position, speed, lifetime and score matched the direct control. The two workers launched once per workload. The previous per-tick launches cost 25.1 and 9.3 ms p95 in the combined test. Current worker transport transfers 32,000 and 320,000 numeric bytes per update round trip. Peak live numeric column payloads were 48,000 and 480,000 bytes including staged columns and partitions. These are logical payload counts. Engine metadata, string IDs, worker runtimes, browser allocation overhead and garbage collection are outside that measure. After disposal, reported workers, rows and retained table bytes were all zero. The cancellation case left the original row untouched. Prefer synchronous updates for small kernels. Worker setup cost can dominate short sessions.

Run `node tools/qa/simulation019.mjs /absolute/path/to/node_modules/@morvillestudios/maverick` in isolation against the installed candidate. It creates a temporary typed game beside the consumer's dependencies, checks public module resolution, compiles and bundles, runs the browser checks and removes its temporary game. The numeric table above records the isolated development build. Keep packaged acceptance evidence separate. The companion [unit tests](../../test/component-table.test.ts) cover tags, abilities, deferred lifecycle edits, invalid mutations, fallback, cancellation and cleanup.
