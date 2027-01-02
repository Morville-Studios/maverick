# Music loops and managed startup

The [consumer ledger](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/tasks/M14-consumers.md) tracks these two engine changes for the 2.0.0 candidate. ANIKRA arena and Cat Fighters have Maverick 1.2.1 installed. Maverick IDE has 1.3.1. Keep those pins and workarounds until each project qualifies its upgrade.

## M14-AUDIO-01 · Play an intro once, then repeat a phrase

ANIKRA's `BattleMusic.ts` needed a private Web Audio source and an in-place crossfade because the installed `playMusic` repeated the whole file. Keep the game's theme selection, result timing and mute policy. Pass its markers to Maverick instead. IDE owns the waveform, selection and audition controls.

```ts
import type { MusicLoopRegion, SoundMixer } from '@morvillestudios/maverick'

// Register and preload once during loading, before the player clicks.
async function prepare(sounds: SoundMixer, url: string) {
  sounds.addSource('theme', url)
  await sounds.preload('theme')
}

// Call from a player gesture. The numbers illustrate the metadata format.
async function start(sounds: SoundMixer) {
  const region: MusicLoopRegion = {
    version: 1, sampleRate: 48000, startFrame: 12000,
    endFrame: 36000, crossfadeFrames: 4800
  }
  await sounds.unlock()
  return sounds.playMusic('theme', { region })
}
```

The JSON contract uses integer **sample frames per channel** at the authored PCM rate. Frame zero begins the intro. Playback repeats the interval from `startFrame` inclusive to `endFrame` exclusive. The mixer rounds each marker and the optional crossfade length to the decoded sample rate. Match the waveform to the delivered file, including any codec padding. A missing or zero fade uses the original buffer. Otherwise, the final N frames blend into the N frames immediately **before** the repeat start with cosine and sine gains. The repeat stays on its original beat. Allow at least two decoded fade frames, enough lead-in, a longer loop than fade, and headroom for correlated audio. Invalid intervals throw `RangeError`. The engine cannot correct mismatched rhythm or a bad edit.

- For a new track, `sounds.crossfadeMusic(id, seconds, {region})` fades between sources. `sounds.stopMusic()` stops the active track and its fading predecessors.
- For exact cue timing, call `sounds.schedule('theme', {at, bus: 'battle', region})` with absolute Web Audio seconds from `sounds.audioTime`. Omit the region for a one-shot. Preload first. A missing decode or context gives `null`. For a looping region, `elapsed` counts total source seconds across repeats. Call the handle's `cancel()` and await `finished`. These independent handles survive `stopMusic()` and stop on `stopAll()` or disposal. Use existing `routeEffects` and timed `snapshot` for bus fades. Cancelling a source does not undo separately scheduled bus automation.
- Web Audio is required for region playback. Music methods return false when the region cannot play. Keep the existing whole-track mode for unmarked music. Unlock from a gesture and retry on the next gesture after mobile interruption if playback remains blocked.
- Concurrent non-abortable preloads share a decode per registration. Each input retains at most one cached joined copy, ending at the loop boundary. Active voices can still hold earlier copies. Stop voices before `unload(id)` to release the registration. Managed loading owns its own leases. Disposal clears prepared joins and preserves registered decoded assets for remount.

## M14-LIFE-01 · Start a managed game while the tab is hidden

Use `game.mount(root, {deferStart: true, shell: false})` for a custom HUD like ANIKRA's or `shell: true` for the built-in menu. Start the normal managed request immediately with `game.launch(sceneId, {timeoutMs: 30000})` or the generated project's `launchProject`. This change applies to managed loading. Direct `game.start()` still runs its startup hook synchronously.

The loader waits to declare work, dispatch more tasks, commit and activate while the page is hidden, frozen or away in the page cache. In-flight fetches may finish. Each task's remaining inactivity budget resumes on return. Progress restores the full budget. A real failure still rejects `request.ready`. Use `request.retry()` for a failed pre-commit load or `request.cancel()` to abandon pending work. Retry reuses successful leases and restarts failed work. It does not resume partial HTTP transfers. A commit failure still requires a fresh launch.

Keep the game's resize policy, orientation layout and safe-area padding. The shell handles fullscreen state and menu insets. Existing canvas gesture handlers unlock audio. Existing draw recovery handles WebGL context restoration. For an independent graphics session use `recover()` to recreate a lost view and replay loaded assets. Preserve application state and handle unavailable devices.

## Matched component evidence

Node 22.12.0, installed package CommonJS entries against isolated candidate TypeScript output. Use the same synthetic buffer, mocked audio clock and page events on each run. No model or music assets are required.

| Probe | 1.2.1 | 1.3.1 | Candidate |
| --- | --- | --- | --- |
| Hidden at launch, tasks started before show | 1 | 1 | 0 |
| Hide for 80 ms during a task with 30 ms budget, then show and resolve | timeout | timeout | active |
| Concurrent preloads of the same ID, decodes | 2 | 2 | 1 |
| Requested loop at 12,000 to 36,000 frames at 48 kHz, source start/end in seconds | 0 / 0 | 0 / 0 | 0.25 / 0.75 |
| Visibility listeners left after disposal | 0 | 0 | 0 |

45 portable audio, lifecycle, display, mixer and shell checks passed. [Music tests](https://github.com/Morville-Studios/maverick/blob/master/test/music-region.test.ts) check both channels after conversion to 44.1 kHz, every joined sample within 0.0000001, unchanged input, 64 cancellations with the same prepared buffer, stale decode rejection and gesture recovery. [Loading tests](https://github.com/Morville-Studios/maverick/blob/master/test/loading-activity.test.ts) use a recorded surface and stubbed shell. They cover both mount branches, overlapping events, cancellation, disposal, retry and 60 seconds of simulated suspension with 20 ms remaining.

Before deleting ANIKRA's guards, repeat both hidden cases in its disposable candidate build with a real browser. Check exactly one active loop, successful retry, display rotation, safe areas, fullscreen, device and context restoration, user-gesture audio, audible joins, cue timing and memory after repeated transitions. Portable probes alone do not qualify playback or hardware. IDE should test preview cancellation and exported runtime parity. Other games and media hosts can use the same contract without adopting markers. Avatarium asset semantics and Cinemo direction stay unchanged. Roll back by retaining the last qualified game build, original markers, private player and visibility guard on the existing pin.

The implementation uses the existing mixer and page watcher, [Web Audio loop points](https://www.w3.org/TR/webaudio-1.1/#AudioBufferSourceNode), [audio interruption state](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state) and [page visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API). A second playback library or independent startup timer would duplicate the existing clocks and ownership.

## SC-MAV-AUDIO-01 · carry markers through a project

Save `region` exactly as above in a managed music cue with `loop: true`. Use the paired PCM WAV sample rate and frame count. `crossfadeFrames` blends the seam within one track. `crossfadeSeconds` transitions between tracks. The project validator checks both the markers and the delivered WAV before writing. Generated playback passes the region to the same mixer for both immediate and crossfaded starts. A whole-track loop needs no markers. Reject a mismatched or unavailable region instead of quietly playing the wrong edit.

Use `new AudioTransport(sounds)` to audition a buffer or a registered ID. From a user gesture call `await transport.play(buffer, {region, offset: 0.25})`. Use `pause()`, `seek(seconds)`, `resume()` and `stop()`. Read `position` for a looping playhead and `elapsed` for uninterrupted source time including the initial offset. A replacement cancels the earlier load. `onEnded` fires only on natural completion. Use a fresh transport per overlapping audition. Stop and unload unused registrations at project close.

Check marker values after save, reopen, SDK generation, MCP edit and export. Compare preview with the packaged game at a different decoded rate, while muted, through an interrupted transition and six rematches. Retain BattleMusic until all pass. The game chooses the track. The IDE owns inspection and controls.

## CIN-AUDIO-01 · preview and offline export

Use `SoundMixer.schedule` for simultaneous live cues. Give them the same absolute audio clock time in `at`. For one-shot playback, `offset` and exclusive `endOffset` use source seconds. Cancel with the returned handle. Use the transport above for seekable preview. Keep the existing live mixer graph for sends, ducking and snapshots. Use `renderAudioMix` for a fixed offline interval with aligned stems, even when sound output is locked.

```ts
import {renderAudioMix} from '@morvillestudios/maverick'

export async function bounce(take: AudioBuffer, signal?: AbortSignal) {
  const sampleRate = 44100
  const {master, stems, gain} = await renderAudioMix({
    sampleRate, channels: 2, length: sampleRate * 5, peak: 0.98,
    buses: [{id: 'voice'}, {id: 'ambience', db: -6}],
    clips: [{
      buffer: take, bus: 'voice', start: Math.round(sampleRate / 24),
      fadeOut: Math.round(0.008 * sampleRate),
      automation: [{frame: 0, db: -3}, {frame: 4410, db: 0}],
      effects: [{kind: 'eq', mode: 'peaking', hz: 3200, db: 3, q: 0.85}]
    }]
  }, signal)
  return {master, voice: stems.get('voice'), gain}
}
```

- **AU1–2**. Calculate each output frame from the original timeline. Round once. Use input frames for `offset` and `trimEnd` (number removed from the tail). Use output frames for `start`, duration `length`, fades and clip-relative automation. Fades clamp to half the available duration. Gains ramp linearly in amplitude unless a key specifies `step: true`. Overlap two clips for a crossfade.
- **AU3 and AU6**. Order buses explicitly. Set `solo` to a bus ID. Muting takes precedence. Bus and clip gain in dB permits boosts. The optional peak attenuates every stem together. Without it, floating point output may exceed unity. Keep encoding and delivery policy in the application. One pass supports up to 32 bus channels in total, subject to browser limits. Budget memory for the raw bounce, stems and master. Abort rejects and discards late results. The browser can still finish native processing.
- **AU4–5**. Apply `transformVoice(take, {semitones: 2, tempo: 1.05})` once before scheduling. This synchronous offline transform supports ±12 semitones and 0.5–2× speed. It preserves relative stereo alignment and targets the rounded new duration. It cannot guarantee formant preservation or transparent consonants. Measure compressor latency separately. Keep voice processing and playback fallbacks until matched listening and picture synchronization pass.
- **AU7**. Use `mixMonoPCM(length, clips)` for standalone mono beats with channel averaging and a final clamp. Keep a film-linked master in its original channel layout.
- **AU8**. Use live listener and source updates for gameplay. For a bounce, supply a listener pose and clip `spatial.keys` starting at frame zero with 3D positions. Use step keys for cuts. Omit stereo pan on spatial clips.

Before retiring routing or manual fades compare the same edit, take and settings after reopen. Require exact marker locations, silence, lengths, repeat hashes on the same backend and the same reconstructed master from stems. Retain the old pin, edit, assets and mix if a result differs. Browser checks alone cannot approve an artist's take.
