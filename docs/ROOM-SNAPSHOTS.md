# Resume a Room between fixed updates

Use a Room snapshot to resume a checkpoint or repeat a scenario from the same tick.
For a flat Room, the snapshot records each controller, contact with the ground,
held jump, patrol route and active path search, clip clock and tick. Moving scenery
and spinning nodes follow the same tick clock after restore. Travel nodes remain
non-solid. The 1.3.0 candidate keeps that flat v1 format. It adds a terrain
extension for painted rooms, including optional actor traffic.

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

## Painted landscapes and traffic

Use the same collision option at both ends. Only enable actor collisions for
a painted room. The authored landscape remains part of the Room identity.

```ts
import { createRoomSimulation, type Room3D } from '@morvillestudios/maverick/production'

function resumeWalk(room: Room3D) {
  const start = () => createRoomSimulation(room, undefined, { actorCollisions: true })
  const live = start()
  live.step({ x: 1 })
  const saved = JSON.stringify(live.snapshot())
  const copy = start()
  copy.restore(JSON.parse(saved))
  return copy
}
```

The tagged `terrain` record is required for a painted room and absent for a flat room.
It preserves snapped deck positions, route progress, in-flight segments and
pending traffic decisions. Each actor owns its swept reservation until arrival.
An unfinished detour resumes from the obstacle observations at search start.
Invalid owners, incompatible rooms, blocked steps, collision-mode changes and
conflicting reservations fail before replacing any live actor.

Use the simulation methods for this state. Keep gameplay callbacks and save
slots in the game. Earlier engines reject painted checkpoints. Keep the
original definition and a compatible save when supporting rollback.
The [R13-23/24 tests](../packages/render3d/test/room-checkpoint13.test.mjs)
compare every frame and checkpoint for 600 ticks, including a bridge,
queueing, an occupied corridor, a passing bay and a partially evaluated detour.
