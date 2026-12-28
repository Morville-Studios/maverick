# Resume a Room between fixed updates

Use a Room snapshot to resume a checkpoint or repeat a scenario from the same tick.
For a flat Room, the snapshot records each controller, contact with the ground,
held jump, patrol route and active path search, clip clock and tick. Moving scenery
and spinning nodes follow the same tick clock after restore. Travel nodes remain
non-solid. Painted landscapes, including traffic reservations, are unsupported in
snapshot version 1. Capture and restore reject them before changing the simulation.

```ts
import { SaveManager } from '@morvillestudios/maverick'
import { createRoomSimulation, type Room3D, type RoomSnapshot3D } from '@morvillestudios/maverick/production'

function checkpoint(room: Room3D) {
  const sim = createRoomSimulation(room)
  const saves = new SaveManager('training-room', 1).slots<RoomSnapshot3D>({
    checkpoint: true,
    validate: sim.validateSnapshot
  })
  const slot = { kind: 'checkpoint' } as const
  for (let i = 0; i < 10; ++i) sim.step({ x: 1 })
  const saved = saves.save(slot, sim.snapshot())
  if (!saved.ok) throw Error(saved.reason)
  const resumed = createRoomSimulation(room)
  const loaded = saves.load(slot)
  if (!loaded.ok) throw Error(loaded.reason)
  resumed.restore(loaded.value.data)
  return resumed
}
```

Call the methods between ticks. A snapshot contains the canonical serialized Room
definition as its identity. Keep that definition and asset hashes identical when
resuming. Key order can change. Invalid state, a different room or an unsupported
version fails validation and throws on restore without replacing any actor.
Supply the same behavior callback and persist any game-owned state separately.
Use [save policies and migrations](SAVES-AND-MENUS.md) for the game's outer
save format. Rendering resources and callbacks never go in a checkpoint.

The INTEGRATION12-02 regression compares each of 600 successive frames and
controller snapshots from tick 10 against uninterrupted play using exact equality
on the same runtime. It checks the platform transform, ground contact, vertical
velocity, patrol progress and the ordered transitions derived from those states.
