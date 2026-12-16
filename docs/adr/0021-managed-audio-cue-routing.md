# ADR-0021: Additive managed sound cue routing

Status: Accepted for the owner-approved IDE audio feature gap in MAV-073; implementation tracked by MAV-094.

## Context

`SoundMixer` already supports buses, crossfades and 2D spatial playback. Managed sound cues and Audio Studio expose only role, volume and loop, so visual sound actions cannot use those runtime controls through authored data.

## Decision

Keep `maverick-sound-v1` and add optional `bus`, `crossfadeSeconds` and `spatial` cue defaults. Validate them at the checked project boundary. Visual sound actions resolve the current scene camera as listener for a fixed authored source; scenes without cameras use the viewport center. The generated `getManagedSound` return type exposes the same defaults to typed game code. Music remains on the runtime music bus. No new scheduler, mixer or project-index version is introduced.

## Consequences

Existing cue files and generated games keep current behavior. A fixed source position is suitable for ambient/map sounds; moving actors should use the code-first `SoundMixer.playSpatial` call or a later visual object-relative action. Browser audio unlock policy still applies. Source positions are world logical pixels, not device pixels or isometric grid cells.
