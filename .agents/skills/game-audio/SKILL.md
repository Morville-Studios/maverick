---
name: game-audio
description: Modify SoundMixer, SoundChannel, audio loading, playback or channel ownership.
---

# Game Audio

## Procedure

Inspect SoundMixer and SoundChannel. Account for browser autoplay restrictions, rejected play promises and interrupted loading. Define pool exhaustion and reuse policy. Clean up owned audio on unmount; test with controlled audio doubles and browser interaction.

## Definition of done

Playback failure and pool lifecycle tests; browser limitations documented.

Follow root AGENTS.md and docs/engineering/WORKFLOW.md. If required tooling is unavailable, report the blocker rather than claiming validation.
