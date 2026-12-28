# Maverick 1.2.0 developer handoff

Development candidate. Check [verification evidence](engineering/tasks/MAV-159.md) for outstanding work. Use a [local archive](USAGE.md#before-publication) until the public version is available. After publication install with `npm install --save-exact @morvillestudios/maverick@1.2.0`.

## Preparing character scenes

Use this opt-in when profiling shows first-view stalls or expensive repeated shader selection on WebGL2 actors. Refractive surfaces such as eyes can draw the opaque cast into a second target before the main draw. Keeping separate material state for those draws uses more memory. Keep the ordinary settings for simple scenes. WebGPU and XR do not use this optimization.

```js
import {createViewport, prepareFrameAsync} from '@morvillestudios/maverick/render3d'
import {createCameraBank} from '@morvillestudios/maverick/cinematic'

const view = createViewport(canvas, {studio: true, prepareCharacterPasses: true})
view.resize(1280, 720, 1)
await view.loadGLB('speaker', bytes)
await prepareFrameAsync(view, gameplay)
const bank = createCameraBank(view)
try {
  await bank.prepareFrameAsync(scene, [panel], {upcomingLooks: ['cel', 'anime']})
  bank.render(scene, [panel])
} finally {
  bank.dispose()
}
view.render(gameplay)
// Dispose the viewport when leaving the game.
```

Supply a canvas, GLB bytes, two frames referencing loaded assets and a valid panel. The first panel keeps its requested look. The optional list queues other known looks during compilation. It accepts realistic, cel and anime, and duplicate values do not create extra looks. The host still owns every later frame, shot and capture. Different lights, geometry and settings may require more compilation.

The viewport can cache up to 512 transmission material copies and retain up to 64 outgoing materials through the first gameplay draw after the bank closes. Dispose the bank before resuming, and dispose the view when finished. Measure the complete transition including capture. Compare device memory, appearance and frame intervals before adopting. Omit both options and recreate the viewport to roll back. [Measurements](benchmarks/runtime-options12.md#packed-character-preparation)

## Choosing an API

| Goal | Runtime feature |
| --- | --- |
| Choose starting resolution | Set GameShellOptions.initialResolution to low, medium or high. Read saved player choices first with readGamePreferences(storageKey). [Settings](adr/0071-shell-preferences.md) |
| Resume an exact Room state | Use [Room snapshots](ROOM-SNAPSHOTS.md) from /production. Use [concurrent save sessions](CONCURRENT-SAVES.md) if several tabs edit one slot. |
| Display multiple characters sharing one asset | Configure actors in the [Room character guide](ROOM-CHARACTERS.md). Avatarium supplies model tiers, bounds and portrait identifiers. |
| Drive teeth independently from skin | [Scoped facial playback](FACIAL-PLAYBACK-12.md) preserves authored targets. Cinemo chooses timing. See [contact and capture](INTEGRATION-RENDERING-12.md) for close-ups. |
| Recover from interrupted updates | Stage a complete [startup revision](GAME-REVISIONS.md) before launch. Retain the last working set for rollback. |
| Reduce cosmetic update frequency | Use [fixed scheduling](FIXED-WORK.md) and keep critical events and baked motion on the game clock. |
| Adapt preview workloads | Use previewBudgets from the analysis entry after a Device Score run. See [preview limits](#preview-limits). |
| Release optional resources under pressure | Use [world and texture leases](adr/0083-resident-leases.md). Check unmetBytes to distinguish live resources from reclaimable ones. |

## Preview limits

Use only levels verified with the game benchmark. The game chooses which work can be skipped or scaled. Keep required logic and the capture path independent of the planner.

```ts
import { previewBudgets, type PreviewPlan } from '@morvillestudios/maverick/analysis'

const plan: PreviewPlan = {
  maxWorkers: 2,
  acceleratorAvailable: false,
  levels: {
    performance: { workers: 1, optionalMs: .5, accelerated: false, shadows: 1,
      viewDistance: 12, draws: 90, assetTier: 'crowd', residentBytes: 32 * 2**20 },
    balanced: { workers: 2, optionalMs: 1, accelerated: false, shadows: 2,
      viewDistance: 24, draws: 160, assetTier: 'rts', residentBytes: 64 * 2**20 },
    quality: { workers: 2, optionalMs: 2, accelerated: false, shadows: 4,
      viewDistance: 50, draws: 240, assetTier: 'gameplay', residentBytes: 96 * 2**20 }
  }
}
const planner = previewBudgets(score, requirements, plan)
const initial = planner.current()
const next = planner.observe(frameObservation)
```

Supply the measured Device Score, reviewed DeviceRequirements and one FrameObservation per presentation. The values above illustrate a game's optional work. Set manual to lock a level. Recreate the planner on a display profile change. Skip adaptation for offline capture, required shadows, collision bounds and authored motion. Use CPU spans for optional work, GPU timings for graphics and measured residency for streaming. Report missing observations as unavailable. Unknown performance cannot trigger recovery. Workers and qualified accelerators are always capped by availability.
| Test hardware requirements | Measure each preset with the [headless command](#headless-checks). VR needs independent measurements. |

## Fixed playback

Bind actions normally. Pause a mounted running game and supply validated frames from captureInputFrame. A blocked step consumes nothing. Wait for loading, a modal or graphics recovery to finish before retrying. Restart from clean state after an interrupted update.

```ts
import type { Game, FixedInputFrame } from '@morvillestudios/maverick'

export function inspect(game: Game, frames: FixedInputFrame[]) {
  game.pause()
  const session = game.beginReplay(frames, AbortSignal.timeout(10000))
  try {
    while (!session.closed) {
      const step = session.next()
      if (step.status !== 'completed' || step.unsupported.length) return step
    }
  } finally {
    session.cancel()
  }
}
```

Use FixedReplay.verify with a pure game update and an independent baseline. Sparse checkpoints identify an interval. Consecutive checks identify an exact failing tick. Keep the reference unchanged on failure. Report only diagnostic paths and a bounded trace reference. Keep debugging commands and UI outside the engine.

## Headless checks

For a launcher, import `checkGameDevice` from `@morvillestudios/maverick/compatibility`. Call it on player request with the reviewed requirements URL and a callback that runs Device Score. This entry loads no renderer. The callback runs only after validation of the metadata, capped at 64 KiB. Show summary and details as text and keep Play anyway available. Missing measurements stay unverified.

For several graphics choices, import `PresetSession` from the same entry. List the preferred quality and resolution combinations first in the game manifest. Create one session with the current settings revision and a short expiry in milliseconds since the Unix epoch. Call `record(revision, 'quality/high', run)` for each repeat. Attach an available 15-minute run with `recordSustained`. Interruptions or missed minute budgets disqualify that preset. A short test alone cannot certify sustained performance.

Show `review(revision)` before changing settings. Apply the result of `accept(revision, preset)` only on confirmation. Declining changes nothing. Use `retest(revision, preset)` to forget one choice or `clear()` to invalidate the session. Increment the revision on settings or environment changes. For a local tooling handoff within the session, pass `snapshot(revision)` through JSON and call `PresetSession.reopen(currentManifest, currentRevision, snapshot)`. Keep the live manifest and revision independent from the snapshot. Discard exported copies on deletion. There is no automatic persistence or upload.

For minimum and recommended configurations, supply independent benchmark reports for matching scenarios to `draftGameRequirements` from `@morvillestudios/maverick/analysis`. Set calibration to the version of the measurement protocol. Include a reason for every omitted scenario. Review the resulting provisional requirements before shipping them. Use `compareGameRequirements` with local labels and score samples to see which earlier passing profiles fall below a raised requirement. It rejects comparisons across engine or calibration revisions.

Run these in a consumer with the package installed. The benchmark imports trusted local game code. The other commands read JSON.

```sh
npx maverick-check benchmark ./bench.mjs --preset=balanced-medium
npx maverick-check benchmark ./bench.mjs --preset=balanced-medium --scenario=combat
npx maverick-check limits ./report.json
npx maverick-check compare ./before.json ./after.json
npx maverick-check audit ./audit.json
```

Export a default [BenchmarkPlan](../packages/render3d/src/game-benchmark.ts) from bench.mjs. The IDE can call benchmarkGame(plan, preset, scenario) from `@morvillestudios/maverick/analysis`. Supply engine, build, asset and fixture revisions, seed, tickHz, DeviceProfile and limits. Start each scenario from a clean session. Capture frame intervals, CPU work and GPU timings separately with a raw evidence reference. Include peak additional working bytes, startup milliseconds, download bytes, stalls, triangles, draws and actor count. Explain inapplicable scenarios in omit. A selected subset cannot establish a whole-game grade.

For a debugging run, supply a `replay(scenario, preset)` callback returning the last step, trace and differences. Call `RuntimeDiagnostics.beginTick` on the diagnostics instance before stepping. Read `session.last` even when the update throws. It records whether input was consumed. The report can then associate the failed tick with the measured work. Debug runs skip calibration. Use a separate ordinary play run to generate requirements. The audit command includes its findings in the validated report as well as the top-level list.

Use the calibration callback for an independent Device Score run on the same machine before gameplay. A draft requires demand within calibration coverage across required scenarios. Review each preset separately. Repeat five times per profile and validate sustained sessions on real hardware. Results stay local.

For limits and comparisons take one [GameReport](../packages/render3d/src/analysis.ts) from the reports array. Match fixture, display, preset, seed and tick rate. Change game or engine separately. A zero baseline has no percentage delta. Pass --qualified only on a qualified timing runner. Exit 1 indicates failed checks or an unusable comparison. Invalid command inputs exit 2.

An audit file contains report, scenes and optional sources. Supply one [AuditScene](../packages/render3d/src/game-audit.ts) per scene. Call inspectScenery3D(group) to check eligibility without scene changes. Record distinct texture allocation IDs per content and sampler key. Assign source roles explicitly. Only runtime code is scanned for suspected duplicate helpers. Review each recommendation before removing code. The audit makes no edits.
