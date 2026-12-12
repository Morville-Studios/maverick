# ADR-0013: Managed sound cues in the Maverick project

- **Status:** Accepted for the additive MAV-049 slice under the owner's “DO NEXT” direction on 2026-12-03.
- **Related:** [ADR-0009](0009-managed-project-format.md), [MAV-049](../engineering/tasks/MAV-049.md), [Maverick IDE spec](../SPEC-MAVERICK-IDE.md).

## Context

ADR-0009 already reserves `sound` entries and `src/content/audio/`, but gives them no validated data format or generated runtime registration. `SoundMixer` can register, preload, play and unload URLs, yet the current IDE cannot import audio into a managed project. This blocks a reproducible title-menu and game-sound workflow. The next slice needs an opt-in contract that leaves code-owned sound entries alone.

## Decision

1. Schema v3 accepts `sound` entries with `format: "maverick-sound-v1"`, one JSON `data` file and one `.wav` `asset`, both under `src/content/audio/`. Other sound entries remain code-owned. The data file is `{schemaVersion:1,id,role,volume,loop}` with matching stable ID, `role` of `sfx` or `music`, volume in `0..1`, and boolean loop. It stores playback defaults, not a mutable mixer bus setting.
2. The first importer accepts RIFF/WAVE PCM, mono or stereo, 8 or 16 bits per sample, with a positive sample rate and nonempty data chunk. It checks the binary before a transaction writes. Compressed formats need a later browser-compatibility decision rather than relying on an extension alone.
3. Generated registration uses the Vite asset URL and `SoundMixer.addSource`. `getManagedSound(id)` returns the typed defaults; game code calls `game.Sounds.play(id, defaults)` or `playMusic(id, defaults)` after a user gesture. Registration is idempotent across repeated `onReady`, restores an unloaded source, rejects a foreign same-ID source, and rolls back newly added sources when scene registration fails. `SoundMixer.getSourceRegistration(id)` exposes stable identity without exposing mutable internals; it is removed by `unload` and `unloadAll`.
4. Audio Studio reads a user-granted project folder, imports/edits WAV and cue metadata, previews with a user-clicked native audio element, and exports the same hash-checked operation bundle used by other studios. It does not write the folder directly. Applying a bundle and reopening are explicit. Preview is stopped and its object URL revoked on replacement or navigation.
5. This slice does not add a timeline, waveform editing, spatial placement, bus automation, codecs beyond PCM WAV, or a new runtime audio backend. Existing public `SoundMixer` playback and code-first projects stay compatible. Managed audio content belongs to Maverick; no Ekonomiya files are touched.

## Alternatives and consequences

An asset-only entry cannot carry sound/music defaults or be checked against a versioned cue. Global mixer defaults would make one cue change all sounds on a bus. A second editor-specific media store would violate ADR-0009. The additive format and generated helper keep source paths and playback intent inspectable, at the cost of a deliberately narrow WAV importer and a new read-only registration identity method.
