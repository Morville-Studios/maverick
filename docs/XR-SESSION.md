# Enter VR and return to the same game

Use `@morvillestudios/maverick/xr` when a button takes an existing WebGL2 game into immersive VR. The first release containing `startXRSession3D` and `supportsVR3D` is required. The published 1.2.1 package predates both functions. Check the installed exports before updating templates.

Use HTTPS or localhost. Keep a visible desktop game when support is unavailable. Start from the click itself so the browser can use the player's gesture. Share the existing WebGL2 canvas, viewport, simulation and Three.js rig. A WebGPU view needs to switch to WebGL2 before offering entry.

## Example

Here `game` supplies the existing desktop loop, position rig, synchronous drawing and controls. Its pause function cancels desktop animation and releases any camera bank. Resume reacquires the bank if needed and restarts desktop drawing from the same checkpoint. The renderer and assets stay loaded.

```js
import {
  supportsVR3D, startXRSession3D, createHeadset, attachXRInput
} from '@morvillestudios/maverick/xr'

export async function connectVR(game, button, status) {
  button.hidden = !(await supportsVR3D())
  let run
  button.onclick = () => {
    if (run) return run.end()
    button.disabled = true
    let suspended = false
    let input
    run = startXRSession3D(game.canvas, {
      setup(session, signal) {
        game.pauseDesktop()
        suspended = true
        const headset = createHeadset(game.view, game.rig, game.beforeDraw)
        try {
          input = attachXRInput(headset, game.controls)
          signal.addEventListener('abort', () => input.dispose(), {once:true})
          return {headset, input, direct:true}
        } catch (error) {
          headset.dispose()
          throw error
        }
      },
      onReady() {
        button.disabled = false
        button.textContent = 'Exit VR'
      },
      onVisibility() {
        game.clearHeldControls()
        game.resetClock()
      },
      onFrame(time, focused) {
        if (focused) {
          input.update()
          game.simulate(time)
        }
        game.draw()
      },
      onEnd(error) {
        run = undefined
        if (suspended) game.resumeDesktop()
        status.textContent = error?.message ?? ''
        button.disabled = false
        button.textContent = 'Enter VR'
      }
    })
  }
  return () => {
    button.onclick = null
    run?.end()
  }
}
```

Call the returned cleanup before disposing the game. Make desktop resume a no-op during destruction. Use the [Signal Run adapter](../examples/spatial/signal-run/room-vr.js) for the complete spectator example and [Town Square](../examples/spatial/town/main.js) for motion, optional hand tracking, quality changes and capture reports.

## Ownership and recovery

- The manager requests `immersive-vr` and `local-floor`. Supply additional `optionalFeatures` such as `hand-tracking`. Preserve requested and granted features separately. Browser permission prompts have no application timer.
- One canvas accepts one outstanding entry. Keep its returned handle. Calling `end()` cancels pending work, including a late permission grant. Use `end(error)` to report a game-side failure. Async setup must honor the supplied abort signal before attaching resources after a wait.
- Return a fresh headset, optionally with input, scale and direct mode. Direct selects native resolution. The manager prepares WebGL compatibility, the reference space, stereo rendering and the frame loop. It disposes the returned headset. The game owns custom resources and releases its input listeners on abort. Keep the low-level APIs for sessions the host already manages.
- Keep rendering when the XR view is partially obscured. Suppress gameplay input while unfocused. Hidden sessions that already drew both eyes may pause. An overlay returning to focus must not replay held actions or advance simulation by the time away.
- Setup and first stereo draw each have a 10-second deadline by default. `timeoutMs` sets the interval. Only complete stereo draws refresh tracking progress. Setup failure, denied permission, graphics loss, a stalled session or a thrown draw return control through `onEnd`. Restore lost graphics before retrying. A stereo draw cannot establish whether the headset compositor displayed the image.
- For embedded pages set a fallback height with `vh` before using `dvh`. Put dynamic units in a CSS support query when used inside custom properties. Verify that the Enter VR button is visible and clickable in small and large windows.

## Test the generated game

Check ordinary launch without XR, denial, overlay entry, hidden and resumed tracking, first-frame and later stalls, two successive entries, and cleanup during setup. Verify both eye buffers and the same checkpoint after leaving. Run the [physical headset checks](../examples/spatial/town/PICO-4.md) separately.
