# Plan for the Maverick recreation

The deliverable is a playable Maverick game matching the supplied NES game's behavior and presentation. Gemini owns implementation. The architect owns the original-game specification, asset mapping, and reference evidence. [README.md](README.md) is the product brief; [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md) is the rule contract; [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md) is the comparison baseline.

## 1. Architect closes the game specification

Record every rule Gemini needs as a player-visible outcome, a deterministic state change, and its original-game evidence. The current spec already covers the title/start path, main states, movement constants, action-code dispatch, five-opponent order, bonus-stage insertion, damage limits, scoring operands, extra life, pause, loss/retry, and roster wrap. Complete these remaining items **before calling the spec ready for exact implementation**:

| Missing decision | Required architect deliverable |
| --- | --- |
| Every Lee action | Input combination, priority, start/active/recovery frames, movement, sprite pose, hit geometry, damage, score/audio result |
| Every opponent decision | Per-opponent move table, distance/random/difficulty conditions, timings, projectile/environment effects, recoveries |
| Hit and KO edge cases | Simultaneous hits, invulnerability/stun, knockback, boundaries, win/loss priority, post-KO sequence |
| Bonus stage | Object/target rules, time or hit conditions, scoring, success/failure, transition |
| LEVEL 1/LEVEL 2 | Exact effect on opponent decision thresholds, movement, and stage behavior |
| Screens and art | Exact background/HUD maps, all metasprite poses with tile IDs/OAM offsets/flips/palettes and frame durations |
| Sound | Every used music/SFX event ID, note/control grammar or faithful output capture, channel ownership, looping, start/stop conditions |

The architect should add the answers to the existing [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md) and [ASSETS.md](ASSETS.md), not send Gemini to infer them from the ROM. [ROM-MAP.md](ROM-MAP.md) and the generated disassembly are audit evidence for the architect.

## 2. Gemini builds the managed Maverick example

Use the same managed-project workflow as [Circus](../circus/README.md): `maverick.project.json`, generated registration, public Maverick imports, local dev/build/preview, and a self-contained `dist/`. The project stays inside `examples/kungfu/` and does not change engine APIs without a separate approved architecture decision.

Build a deterministic rules module first, then scenes and adapters. The rules module owns integer-frame combat state, score, attempts, opponent selection, and transitions. Scenes own title, fight, bonus, result, and game-over presentation. Sprite/HUD and audio adapters consume rule events; they do not decide hits, score, or progression. Keep extracted ROM material local/ignored until distribution rights are settled.

Implementation order: title and input → Lee movement/actions → Wang fight and outcomes → remaining opponent behaviors → bonus stage and both level settings → complete visual/audio assets. At each step, use only rules already supplied by the architect. If an outcome is absent from the spec, Gemini stops that feature and requests the rule; it does not choose a plausible fighting-game default.

## 3. Compare the game to the reference

Use MesenCE 2.2.1 with this ROM hash and the scripted inputs in [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md). The reference emulator's game database overrides the ROM header to vertical mirroring; record that setting for visual comparison. Compare at the same logical 256×240 resolution and 60-frame cadence.

| Gate | Evidence required before acceptance |
| --- | --- |
| Gameplay | Per-frame state, stage/loop, positions, actions, damage, score, attempts, and pause match the reference for title, each opponent, bonus, win/loss, and game over |
| Graphics | Each used pose and HUD/background frame matches tile/OAM/palette reference captures; document emulator color-conversion tolerance |
| Audio | Each cue starts/stops/loops on the same rule event, with documented waveform/filter tolerance and browser latency allowance |
| Project | `check:project`, typecheck, tests, build, browser smoke, and self-contained `dist/index.html` pass |

Record exceptions explicitly. A prototype can be useful before these gates pass, but it must be labeled as a prototype rather than an exact recreation.

## Current readiness

The product loop and several machine-level rules are established, and the original game has been traced through natural game over and an injected full-roster progression. The missing items in step 1 are still architect work. The raw CHR tile previews and encoded audio slices are extraction inputs, not finished assets. No Maverick Kung-Fu game has been implemented by this study.
