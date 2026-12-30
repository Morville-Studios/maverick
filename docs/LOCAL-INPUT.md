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

## Player menu bindings

For 1.3.0 candidates enable [player menu navigation](GAME-DISPLAY.md#player-menu-navigation). Use `navigation.mapping(pad)` for a verified raw controller, including 8BitDo controllers running in a nonstandard mode. Return a MenuPadMapping containing up, down, left, right, confirm, back and shortcut button indices. Optional horizontal and vertical axis indices, home button and labels describe the actual device. Return false to ignore a pad. Undefined selects standard positions only when the browser reports standard mapping. The reader waits for neutral after a new connection. Direction repeat starts after 390 ms, then repeats every 110 ms. The menu dead zone is separate from gameplay calibration.

Pass this option alongside navigation after the game has bound its actions. The game owns the profile and save key. Only explicitly enabled actions are shown. The first existing keyboard and matching controller slots are editable. Other bindings stay in the profile.

```ts
import { SaveManager, saveControlProfile, type PlayerInputMenu } from '@morvillestudios/maverick'

const saves = new SaveManager('example-game')
const inputMenu: PlayerInputMenu = {
  read: () => game.Input.getProfile(),
  apply(profile) {
    game.Input.applyProfile(profile)
    saveControlProfile(saves, 'player-one', profile)
  },
  actions: [{
    action: 'jump', label: 'Jump', keys: [' ', 'j'],
    buttons: [{index: 0, label: 'South'}, {index: 2, label: 'West'}]
  }],
  calibration: {deadzone: true, sensitivity: true, invertAxes: [1]}
}
```

Load the saved profile through the existing loadControlProfile function before play. Use controls.input set to false to disable the entire section. Offer only keys and buttons that the game can safely reassign. A browser cannot guarantee access to system shortcuts or identify every controller brand.
