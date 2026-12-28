# Fixed simulation and optional work

Keep input, simulation, scheduled gameplay events and baked motion on the
authoritative game clock. Use these opt-in helpers when a game can reduce the
frequency of cosmetic or background work without changing its outcomes.
Neither starts a timer. Neither changes existing games by default.

## Vary detail without losing time

Call the planner once inside each fixed update, including catch-up steps.
Skip it while paused. Use the game's configured step duration in seconds.

```ts
import { FixedCadence, type CadenceTarget } from '@morvillestudios/maverick'

const detail = new FixedCadence(1 / 60)
let tick = 0
function onFixedUpdate(roster: CadenceTarget[]) {
  tick++
  simulateAndDeliverEvents(tick)
  for (const u of detail.plan(tick, roster)) {
    sampleBakedMotion(u.id, u.seconds)
    if (u.due) updateCosmeticDetail(u.id, u.elapsedSeconds)
  }
}
```

The game supplies the three example callbacks and chooses each actor's
relevance. A roster entry can be `{ id: 'vendor', relevance: 'street' }`.
Use `protected: true` for actors that must remain near and full rate.
The planner never saves, removes or replaces actors.

| Game classification | Default optional cadence |
| --- | --- |
| near | every tick |
| street | every two ticks |
| distant | every four ticks |
| abstract, persisted | suspended |

Use `rate` to request `full`, `half`, `quarter` or `suspended` explicitly.
Protection takes precedence. Keep suspended IDs in the roster to accumulate
elapsed time across suspension. Recompute optional detail from the current
state on return. Never apply missed physics steps or replay old events.
Omitting an ID forgets its detail history. Call `detail.reset(restoredTick)`
after a seek and supply the next completed tick. This resets optional detail
history only. For deterministic optional phases, replay from the original
tick instead.

## Admit background work under pressure

```ts
import { BrowserJobSchedule, runBrowserJobs } from '@morvillestudios/maverick'

const schedule = new BrowserJobSchedule({
  terminal(id, state) { releaseOwnedInput(id, state) }
})
const result = runBrowserJobs([
  { id: 'preview', input: 2, priority: 'optional', units: 2 },
  { id: 'path', input: 1, priority: 'critical' }
], message => calculate(message.input), { schedule })

// Called from the game's existing fixed loop. Never wait for result inside it.
function grantWork(tick: number, busy: boolean) {
  schedule.advance(tick, busy ? 0 : 4)
}
```

The application provides `calculate` and `releaseOwnedInput`. Use
`BrowserJobPool.run(tasks, serial, signal, transfer, schedule)` when reusing
dedicated workers. One schedule serves one graph at a time. Ready critical
jobs run first. Within a priority, jobs keep readiness order. Optional
dispatch waits until the head job fits the current tick's work allowance.
Choose units per job and eventually grant a slice large enough to run
every optional job. The allowance does not preempt running jobs or guarantee
milliseconds. Break up expensive main-thread callbacks or use a worker.

Use `schedule.cancel(id)` to cancel queued work and its dependants. A running
job's result is discarded on cancellation. The terminal callback runs once
per admitted graph job with `completed`, `cancelled` or `failed`. It is the
place to release game-owned buffers. Cancelled IDs are absent from the result
map. An execution failure rejects the graph and cancels outstanding work.
Abort the graph with its signal or dispose its pool on shutdown.

Pass a `RuntimeTrace` as `trace` to record dispatch-to-completion spans by
job ID. For workers this interval includes queueing and message exchange.
Keep separate worker-side spans for CPU execution time.

## Verification

The [control](../test/scheduling12-reference.ts) ran before the new
policy was enabled. The [matched tests](../test/scheduling12.test.ts)
repeat its 600 fixed ticks and 1,000 stable IDs. The full-rate run made
600,000 detail calls. The game-defined route made 233,367, including 600
for the protected actor. All final positions, 5,298 ordered events and
600 absolute animation timestamps matched. The same baked sprite skin
produced identical joints and vertices at every timestamp. Full, half and
quarter frequency systems ran 600, 300 and 150 times over ten simulation
seconds.

The default executor dispatched IDs 0 through 999 in order. The scheduled
test cancelled the 50 queued multiples of 20, ran 100 critical jobs ending
in 9 first and then drained the 850 remaining optional jobs in input order.
The first 100 ticks admitted no optional jobs. Subsequent ticks admitted
at most four declared units. The trace contained 950 dispatch spans and
600 consecutive frame records. There were 1,000 distinct terminal events
and zero retained input buffers. A separate two-worker check transferred
both critical inputs before the single deferred input.

Run `npm test` to reproduce the checks. This is a deterministic count
comparison. No timing, frame-rate or power savings are inferred.
See [ADR 0080](adr/0080-fixed-work-priorities.md).
