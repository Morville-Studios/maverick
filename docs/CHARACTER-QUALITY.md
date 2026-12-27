# Character quality in Maverick 1.1.0

Use `CharacterQuality3D` from `@morvillestudios/maverick/production` when people share a scene and the cost of close-up materials, shadow casters or optional secondary motion needs a limit. Keep [authored model selection](HANDOFF-110.md#stream-an-authored-character) separate. A close-up can get priority without downloading another GLB.

## Schedule one view family

Keep one planner for a continuous camera, including both eyes in stereo. Pass the same actor IDs each frame. Each subject supplies its world-space bounding sphere in metres and identifies whether its secondary channel is live, baked or absent.

```js
import { CharacterQuality3D, PreviewQuality3D, projectedDetail3D }
  from '@morvillestudios/maverick/production'

const planner = new CharacterQuality3D()
const graphics = new PreviewQuality3D({ mode: 'balanced' })

function planFrame(seconds, subjects, views, selectedId) {
  return planner.plan(seconds, subjects.map(subject => ({
    id: subject.id,
    screen: projectedDetail3D(subject.center, subject.radius, views),
    motion: subject.secondaryChannel,
    interactive: subject.interactive,
    castShadow: subject.castShadow
  })), {
    profile: graphics.settings.level,
    focus: selectedId,
    maxHigh: 2, maxShadows: 4, maxSecondary: 3
  })
}
```

Supply each view as `{ camera, width, height }` with physical display dimensions. Use the viewer's independent Low, Medium or High resolution for the backing buffer. The planner reads the most demanding visible eye. For Auto, feed frame measurements to the existing `PreviewQuality3D.observe` and pass the resulting `settings.level`. For manual control, pass the desired base profile and set `material` on individual inputs.

The result follows input order. Use each decision as follows.

- Use `material` as the actor's `Portrait3D.quality`. Leave legacy materials alone. A requested Quality material without a high-detail slot returns `reason: 'limit'` and falls back to Balanced or Performance.
- When `castShadow` is false, set the frame actor's `castShadow` to false. Otherwise preserve its original flag, including undefined for batching. Keep the scene's shadow resolution under its existing graphics controls.
- Run the existing fixed-step secondary solver only while `secondary` is true. When `resetSecondary` is true, re-anchor once from the current pose before stepping. Never replay the missed ticks. Omitted, absent and baked channels consume no simulation slots. Always keep collision, gameplay, root motion and authored animation events on the original clock.
- Use `poseTime` in seconds only for optional visual pose sampling. Focused, interactive, baked and returning actors get the current time. A hidden actor loses shadow and simulation slots but retains its independent asset lease. Maintain the source state separately from the frame decisions.
- Record transitions when `changed` is true, including the first plan. Record active solver count and shadow casters separately from the actual draw calls measured with `FrameProfiler3D`. Sample its `memory()` estimates across transitions and include texture and overlap costs from the asset manifest when planning residency.

Apply a decision to a fresh copy of the source actor, so prior budget decisions cannot suppress future upgrades.

```js
function frameActor(source, decision) {
  const actor = { ...source }
  if (!decision.castShadow) actor.castShadow = false
  if (source.portrait) {
    actor.portrait = { ...source.portrait, quality: decision.material }
  }
  return actor
}
```

In [Town Square](../examples/spatial/town/quality.js), select Performance, Balanced or Quality, enable shadows and increase the walkers. Point at a walker or trigger a wave to change focus. The timing download's `characterQuality` field retains the last 128 changes. Town preserves each walker's clip clock and existing materials. A selected material tier applies only when an actor supplies a portrait. Manual desktop mode, original-model comparisons and fixed trials bypass this scheduler.

## Defaults and limits

| Profile | Automatic materials near / middle / far | Maximum Quality materials | Shadow casters | Live secondary channels |
| --- | --- | ---: | ---: | ---: |
| Performance | Performance at all distances | 1 explicit | 1 nearby | 1 nearby |
| Balanced | Balanced / Balanced / Performance | 2 explicit | 4 nearby or middle | 3 nearby or middle |
| Quality | Quality / Balanced / Performance | 4 | 9 visible | 9 visible |

The near and middle boundaries are 4 and 12 metres, with projected diameters of 540 and 180 pixels. Both measures must allow a downgrade. A 0.5 metre and 24 pixel margin limits oscillation. Current slot holders get a 0.5 metre lead within a band. The visible focused actor takes priority at any distance, followed for high-detail materials by explicit requests, then interactive actors, detail band, distance and stable ID. All three caps accept nonnegative integer overrides including zero. They are independent counts, not device performance guarantees.

Planning backwards in time clears prior assignments. Call `planner.reset()` at cuts, replacement of an actor under the same ID or the start of a repeatable seek sequence. Omit removed actors from the next list. A failed plan, including duplicate IDs or invalid limits, leaves the last successful plan intact. To roll back, stop applying decisions and restore the original actor data.

## Verification

After building the renderer, run `node --test packages/render3d/test/character-quality.test.mjs`. The [fixture](../packages/render3d/test/character-quality.test.mjs) covers 1, 6 and 9 actors at three profiles and three internal scales with a constant 1920 × 1080 display. Across six ticks for nine live strands, Performance, Balanced and Quality executed 6, 18 and 54 secondary steps and selected 1, 4 and 9 shadow casters. A moving collider retained its expected ray hit distance at every tick. Separate checks cover two eyes, focus changes, hysteresis, rejected plans, baked motion and offscreen return.

These are functional workload counts. See [V11-07](SPEC-1.1.0.md#character-rendering) for matched browser measurements, image review and hardware requirements.

## Keep Auto recovery through menu changes

When a resolution or other graphics setting changes, pass the current controller back to the factory.

```ts
let budget = PreviewQuality3D.fromProfile(settings.profile)
// In the settings change handler
budget = PreviewQuality3D.fromProfile(settings.profile, budget)
```

An unchanged profile keeps its history. Selecting another profile creates a fresh budget. Manual mode returns undefined. Keep gameplay time, collision and baked clip sampling independent of this budget.
