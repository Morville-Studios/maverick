# Game windows and anime scenes

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

The project generator enables the Maverick window on new games. Existing projects keep their current layout until they opt in. Use a container with a width and height. A caller-owned canvas can stay in its existing layout or move into a shell surface before mounting.

```ts
const host = document.getElementById('game-root')!
game.mount(host, { shell: { title: 'Sunset study' } })
```

## Player controls

- Use the square maximize button to enter fullscreen. The border and title bar disappear. The **Maverick** button remains in the top left. Choose **Windowed** to return. Browser fullscreen exit restores the bar automatically. When fullscreen is unavailable the window fills the browser viewport and Escape returns to windowed play.
- **Audio** opens the master, music and sound effect controls. The sliders adjust the game's mixer. A standalone host supplies its own audio connection. **Graphics** changes the render resolution to 100%, 80%, 75%, 65% or 50%. Logical game dimensions and pointer coordinates stay the same. Narrow windows keep these controls under **Maverick**.
- The options dialog pauses Game simulation and traps focus. Close it with Escape or the close button. The game keeps its earlier pause state. Supply a unique `storageKey` to remember graphics locally. Audio stays per mount. **Reset graphics** restores the host defaults.
- For a standalone renderer, import `mountGameShell` from the base package. Mount your viewport in `shell.surface`, resize it using the surface's current CSS dimensions and your pixel ratio multiplied by `settings.renderScale`. Connect `onSettings` to the host mixer and `onMenuChange` to gameplay input. Dispose the viewport and then the shell. See [the Office game](../examples/office3d/office.mjs) for a working game shell.

## Demo controls

Basic, Circus, Kung Fu, Management, Office, Town Square, After School and the renderer preview (standalone and Game HUD) use the same window controls. In fullscreen open **Maverick** to change settings or return to **Windowed**.

**After School** opens with Anime, Realistic and Cel views of one rooftop scene. Select Living room to return to the indoor set. **Office** starts in Anime unless you saved another choice. In **Office**, open **Graphics → Shading** and choose **Realistic**, **Cel** or **Anime**. The preview updates while the simulation is paused. Office remembers the selection on this browser. Town Square offers the same choices on desktop. After School and generated rooms offer **Original** to restore authored camera looks. The renderer preview switches to perspective for Cel and Anime.

To add the selector to a 3D host, pass `shading: 'realistic'` to `mountGameShell`. Use `shell.settings.shading` for the initial camera look and apply changes through `onSettings`. Use `shading: 'original'` when the host restores a separate look per camera. Omit this option on 2D games. Call `shell.cycleShading()` from an in-game control such as Town Hall to advance the same menu selection. It saves the choice when a storage key is configured and calls `onSettings`. It does nothing without a shading selector or after disposal.

## Anime shading

In [Maverick IDE’s Room Studio](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/ROOM-STUDIO.md) open **Camera & light**, choose **Shading → anime**, then edit the paint and ink controls. Save, reopen or export to preserve that look. In the Cinemo integration use **Cinematography → Shading → Anime** on each shot. The UI requires Maverick 0.11.0 for the imports below.

The camera bank applies the finish to the scene's beauty image. It flattens lighting into paint bands, darkens silhouettes and color boundaries, tints shadows and adds diagonal brush texture. The same Avatarium GLB can appear in a realistic panel and a painted panel simultaneously. Existing cel and realistic looks remain available. Depth, normal, ID and motion passes keep their original data.

| Setting | Range | Starting value |
| --- | --- | --- |
| Paint bands | 2–8 whole levels | 4 |
| Ink strength | 0–1 | 0.85 |
| Ink width | 0–5 output pixels | 1.5 |
| Brush intensity | 0–1 | 0.35 |
| Ink color | RGB hex | 19152c |
| Shadow tint | RGB hex | 8785d9 |

For crisp poster-like areas, try three bands, full ink and zero brush. For softer painted backgrounds, try five bands, ink strength 0.5 and brush 0.45. Texture is screen-relative. Lines and marks can shift across a moving surface. Review at final output resolution.

```js
import {createCameraBank} from '@morvillestudios/maverick/cinematic'
const bank = createCameraBank(view)
const shot = {
  ...frame.camera, id: 'sunset', rect: [0, 0, 1, 1], look: 'anime',
  settings: {bands: 4, brush: 0.24, ink: 0.68, inkWidth: 1.25,
    inkColor: 0x19152c, shadowTint: 0x9b89be}
}
bank.render(frame, [shot])
const image = bank.capture(frame, [shot], 'beauty')
bank.dispose()
```

Use a perspective camera. Keep the bank alive across frames in interactive games. The engine does not modify source textures or author new outfits. All controls work through the installed runtime and cinematic entry.

## Player menu navigation

In the 1.3.0 candidate, opt in with `game.mount(host,{shell:{navigation:true}})` or use the same options on a standalone shell. Keep the visible Maverick button. With focus in the game, press F2 or both bumpers on a standard controller. A browser may expose Guide, PS or Home as button 16. Never rely on that button. The operating system can reserve it. Use the D-pad or left stick up/down to move, left/right to adjust, the bottom face button to select and the right face button to go back. Button names follow the detected layout. Check the actual positions on switchable controllers.

```ts
import { mountGameShell } from '@morvillestudios/maverick'

const shell = mountGameShell(host, {
  storageKey: 'example-game',
  navigation: { key: 'F4', shortcut: [6, 7], deadzone: 0.55 },
  initialResolution: 'high',
  shading: 'realistic',
  onMenuChange: open => { menuOpen = open },
  onSettings: settings => updateDisplayAndMixer(settings)
})
```

Use an unassigned key code and a chord that does not conflict with gameplay. Keep game pause and menu state separate. Suspend the standalone game's own input while menuOpen is true. Poll releases before resuming held actions. Game handles the button and stick release guard internally. Remove any host code that also navigates the same dialog. Continue to handle the game's other menus and scene actions. Dispose the shell on teardown.

Resolution changes show **Keep resolution** and **Revert**. Back, closing the dialog or waiting 15 seconds reverts an unconfirmed change. The standalone host must resize the viewport on every settings notification including rollback. The menu only exposes features the game enables. See [controller mappings and player bindings](LOCAL-INPUT.md#player-menu-bindings).
