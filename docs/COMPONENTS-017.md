# Components and diagnostics

Maverick already provides PrefabRegistry and SceneSerializer for object construction, VisualBehaviorRunner for data-only game rules, and FrameProfiler3D for renderer counters. Use ComponentRegistry when one existing object needs a combination of reusable features. No new update loop or file schema is required.

## Compose a prefab

Keep component definitions in code. Store ordered component data in the existing prefab state or scene metadata. Mixed visual and scripted objects can use the same definitions. Never evaluate source code from project data.

```ts
import { ComponentRegistry, RuntimeDiagnostics, type GameElement } from '@morvillestudios/maverick'

const components = new ComponentRegistry<GameElement>()
components.register('opacity', {
  accepts: (v): v is number => typeof v === 'number' && v >= 0 && v <= 1,
  attach(element, alpha) {
    const before = element.Config.alpha
    element.Config.alpha = alpha
    return () => { element.Config.alpha = before }
  },
})
const data = [{id:'ghost',type:'opacity',data:0.4}]
const diagnostics = new RuntimeDiagnostics()
export function enter(element: GameElement) {
  const issues = components.validate(data)
  if (issues.length) throw Error(issues[0].path + ' ' + issues[0].message)
  return components.mount(element,data,diagnostics)
}
```

Call the returned disposer on entity removal or scene exit. Register each type once. A component may reference earlier IDs via `requires`. The registry validates the full list before attachment, copies JSON data and unwinds completed attachments in reverse order on failure. A factory that throws before returning a disposer must clean up its own partial work.

## Find expensive work and retained resources

```ts
import { RuntimeDiagnostics, type Scene } from '@morvillestudios/maverick'
import type { FrameProfiler3D } from '@morvillestudios/maverick/production'

export function begin(scene: Scene, profiler: FrameProfiler3D) {
  const costs = new RuntimeDiagnostics()
  scene.Elements.diagnostics = costs
  const baseline = costs.snapshot(profiler)
  return {
    costs,
    report: () => costs.snapshot(profiler),
    finish() {
      scene.Elements.diagnostics = undefined
      return costs.retained(baseline,profiler)
    },
  }
}
```

Sample the same resident scene before entering and after leaving the area under investigation. Capture memory while the viewport is still alive. The element manager records update and draw costs. The scene records visual script times by program ID. For named CPU passes and texture waits, use `costs.time('pass','shadow',drawShadow)` or `await costs.timeAsync('texture','floor',loadFloor)`. Wall times can overlap. The optional profiler contributes its latest measured camera submission and approximate memory. A missing GPU result remains null.

Acquire a resource ticket alongside an allocation with `const release = costs.acquire('texture','floor',bytes)`. Invoke release after successful disposal. The diagnostic holds names and byte counts, never the texture object. A remaining ticket identifies an unbalanced lifetime. A positive estimated memory delta warrants inspection of retained assets or intentional caches. This does not inspect browser garbage collection or give exact driver allocations. Use stable names and inspect untrackedCalls if the timing table reaches capacity. resetCosts clears timings while preserving live tickets.

For [fixed-step replay](CONTROLS-017.md), call `tape.checkpoint(state)` at meaningful boundaries and after the final tick. `tape.firstDivergence(simulate)` compares a forward replay with each saved checkpoint and returns the first differing tick, expected state and actual state. A null result means the recorded checkpoints agree. Add an equality callback for tolerances or differing JSON key order. Keep isolated scenes and clocks for replay.
