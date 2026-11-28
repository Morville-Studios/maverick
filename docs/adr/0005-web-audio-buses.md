# ADR-0005: Web Audio Buses and Decoded Buffer Playback

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

`SoundMixer` previously relied solely on pooled `HTMLAudioElement` instances, which suffer from startup latency, unreliable overlapping SFX, and no volume/bus routing (`master`, `sfx`, `music`).

## Decision

1. **Web Audio API Primary Path (`AudioContext` + `GainNode`)**:
   - `SoundMixer` creates a `master` gain node and child bus gain nodes (`sfx`, `music`, plus custom buses) when `AudioContext` (or `webkitAudioContext`) is available.
   - `Sounds.preload(id?)` fetches and decodes `AudioBuffer` assets, tracking `'idle' | 'loading' | 'ready' | 'error'` state.
   - `Sounds.play(id, { bus, volume, loop })` uses decoded `AudioBufferSourceNode` instances for zero-latency overlapping SFX when preloaded, falling back to pooled `SoundChannel` (`HTMLAudioElement`) when not preloaded or when `AudioContext` is unavailable.
   - `Sounds.playMusic(id, { loop })` and `Sounds.stopMusic()` manage a dedicated music track on the `'music'` bus.
   - `Sounds.unlock()` resumes a suspended `AudioContext` on user gesture; `Game` calls `unlock()` on first pointer/key interaction.

## Consequences

- Games get responsive overlapping SFX, per-bus volume/mute controls (`master`, `sfx`, `music`), and headless non-DOM safety without breaking existing `addSource` / `play` / `stopAll` callers.
