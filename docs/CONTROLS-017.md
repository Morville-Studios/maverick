# Runtime controls, checkpoints and 3D sound

Import these APIs from `@morvillestudios/maverick`. They work without an editor. Use the game's existing InputManager and SoundMixer. Game.step resolves inputs once per fixed simulation update. Do not install another poll loop.

## Remapping and gamepad settings

```ts
import { InputManager, SaveManager, saveControlProfile, loadControlProfile } from '@morvillestudios/maverick'

const saves = new SaveManager('mission')
export function configure(input: InputManager) {
  input.applyProfile(loadControlProfile(saves,'player1') ?? {
    actions: { jump: [' ', {gamepadButton:0}], use: ['e', {gamepadButton:1}] },
    sensitivity: 1.25, deadzone: 0.18, invertedAxes: [3]
  })
  input.bindAction('jump',['j',{gamepadButton:0}])
  saveControlProfile(saves,'player1',input.getProfile())
}
```

Apply a whole profile at startup or on a deliberate switch. Held controls require release. Bind an individual action to change just that mapping. Profiles allow keyboard, gamepad buttons, mouse buttons and logical touch rectangles. Observe `input.currentDevice` to change prompts. Multiple devices remain active. Axis sensitivity and inversion affect `getGamepadAxis` after dead-zone filtering. Raw Gamepads stay unmodified. Use a dedicated save namespace and handle storage errors in the app.

## Replay and checkpoints

```ts
import { FixedReplay, captureInputFrame, type InputManager, type FixedInputFrame } from '@morvillestudios/maverick'

const state = { distance: 0, jumps: 0 }
const tape = new FixedReplay(1/60,state)
function simulate(s: typeof state, f: FixedInputFrame, dt: number) {
  s.distance += f.axes[0] * dt
  if (f.pressed.includes('jump')) s.jumps++
}
export function tick(input: InputManager) {
  const frame = captureInputFrame(input,[0,1])
  simulate(state,frame,tape.stepSeconds)
  tape.record(frame)
  if (tape.length % 120 === 0) tape.checkpoint(state)
}
export const restore = () => FixedReplay.restore(tape.snapshot()).seek(tape.length,simulate)
```

Call tick once per fixed update with the game's configured step. Save `tape.snapshot()` with SaveManager. Tick zero is initial state. Seek counts applied frames. Use a bounded recording session. Store plain JSON, including the game seed and all state consumed by the simulation, and validate game-specific data before restoring. Replay covers named action edges, active logical touches and selected axes from one pad. Raw browser events, time of day, network state, sounds and rendering are outside the recording. Deterministic results require the same simulation code, step and starting state.

## Accessibility

Pass `accessibility: {}` and a game-specific `storageKey` to `mountGameShell`. Read `shell.settings` on mount and `onSettings` on changes. The options dialog supports text sizes of 100, 125, 150 and 200 percent. Use `settings.uiScale` for custom HUD layout or `--maverick-ui-scale` in child CSS. Respect `settings.reducedMotion` for camera shake and optional particles. The initial default follows the system preference. Physics and game speed stay unchanged.

```ts
import { SubtitleTrack, type GameShell } from '@morvillestudios/maverick'
const cues = new SubtitleTrack([{start:1,end:3,speaker:'Guide',text:'Follow the path.'}])
export function show(shell: GameShell, seconds: number) {
  shell.setSubtitle?.(cues.at(seconds))
}
```

Call show with the authored clock, including on seeks. The accessible live region displays text without interpreting markup, supports overlapping lines and clears at the end of a cue.

## Positional sound

```ts
import type { SoundMixer } from '@morvillestudios/maverick'
export async function begin(mixer: SoundMixer) {
  await mixer.unlock()
  mixer.setListener3D({position:[0,1.6,0],forward:[0,0,-1],up:[0,1,0]})
  const voice = mixer.playSpatial3D('steps',[3,0,-4],{near:1, far:25, loop:true})
  voice?.move([3,0,-2])
  voice?.setEnvironment({gain:0.5,lowpassHz:1200})
  return voice
}
```

Register and preload a supplied asset before calling begin from a user gesture. Use metres, +Y up, and update listener and voice positions when they move. Linear distance falloff begins at near and reaches zero at far. The optional HRTF panning mode uses browser support. The game supplies attenuation and filter choices for the current room or obstruction. Passing an empty environment restores the default level and filter. A missing source ID throws. Suspended, unavailable and unready audio return null, allowing explicit fallback to existing playback. Stop the voice on removal. Mixer stopAll, disposal and game unmount release the graph. No real device localization claim is made from a muted browser test.
