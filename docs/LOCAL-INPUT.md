# Local multiplayer and input contexts

Import `LocalGamepads` from `@morvillestudios/maverick`. Keep one roster per game. Pass `game.Input.Gamepads` from the fixed update after Maverick has polled the browser. Use the browser index returned by the roster even when the first connected gamepad has an index other than zero.

```ts
import { LocalGamepads, type InputManager } from '@morvillestudios/maverick'

const players = new LocalGamepads(4) // Start/Menu is button 9 on standard pads
const remove = new Map<number, () => void>()

function updatePlayers(input: InputManager, lobbyOpen: boolean) {
  const changes = players.update(input.Gamepads, lobbyOpen)
  for (const { player } of changes.left) {
    remove.get(player)?.()
    remove.delete(player)
  }
  for (const { player, gamepadIndex } of changes.joined) {
    remove.set(player, input.pushContext({
      [`jump${player}`]: [{ gamepadIndex, gamepadButton: 0 }]
    }))
  }
}
```

Player numbers start at zero. The lowest free seat goes to the lowest gamepad index among simultaneous requests. A held join button cannot reclaim a seat after leaving, filling a lobby, replacing a pad or closing a menu. Wait for release before pressing again. `players.padFor(player)` and `players.playerFor(gamepadIndex)` return `undefined` for unpaired devices. Check for that value before reading an axis because an unspecified index defaults to pad zero.

Use `leave(player)` for a manual departure or `assign(player, gamepadIndex)` for an explicit assignment after polling. Update the affected bindings at the same time. The change arrays describe automatic transitions during that call to `update`. On teardown call all remaining removers, clear the map and call `players.clear()`.

## Change modes without losing a profile

```ts
input.bindAction('fire', ['f'])
input.bindAction('move', ['w'])
const leaveVehicle = input.pushContext({ horn: ['f'] }, 10)
const closeMenu = input.pushContext({ confirm: ['f'] }, 20)
// F confirms. W still moves. Use a modal layer to suppress all gameplay.
closeMenu()
leaveVehicle()
```

Higher priorities win. For a tie the newest context wins. Controls in one context can intentionally serve more than one action. Action names in a context replace the same names in lower contexts. Keyboard keys, mouse buttons, indexed gamepad buttons and individual touches in overlapping rectangles route to the highest matching context. Ordinary actions can feed composite controls. Bind analog axes and composite rules separately.

Changes apply on the next input tick. Moving ownership of a held control requires release before reuse. Removal is safe in any order and can be repeated. `getProfile()` returns only the saved base profile. Focus loss clears held input and leaves the selected modes active. Remove scene-specific contexts when leaving the scene.
