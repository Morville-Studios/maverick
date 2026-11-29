# Gameplay contract recovered from the ROM

This document describes **machine-level rules directly supported by the supplied ROM**, SHA-256 `9cc05dde1284fc1e04ea9b53e1c6547a56804946bed1641523b5a2e3c7f2f3be`. It is intended to prevent a later implementation from inventing rules. “Tick” means a call through the ROM's NMI update path; a browser time unit must be calibrated against an emulator before using these numbers as seconds. CPU addresses are canonical `$C000–$FFFF` and convert to file offsets using `address − $C000 + 0x4010`.

## Entry, tick, input, and pause

- RESET `$C010` initializes stack/RAM/PPU/APU and leaves the main thread in a tight loop at `$C06B` that increments `$0F`. The value of `$0F` is later sampled by opponent decisions, so it is timing-dependent rather than a fixed PRNG seed.
- NMI `$C070` hides rendering, transfers OAM page `$0200` using `$4014`, calls the setup/visual dispatcher `$C19B`, restores PPU control, updates audio through `$CEF9`, polls both controllers at `$C546`, then calls the major-state update dispatcher `$C105` unless a guard is active. `$09` increments in `$C105` and serves as a global tick/cadence byte.
- `$C546` strobes `$4016` and serially reads `$4016/$4017` eight times. The assembled order is A bit 7, B bit 6, Select bit 5, Start bit 4, Up bit 3, Down bit 2, Left bit 1, Right bit 0. `$07/$08` hold current buttons; `$05/$06` hold rising edges computed by `(new XOR old) AND new` at `$C589–$C58F`.
- Select edge in the title path `$C5A1–$C5CF` toggles `$50` between 0 and 1, selecting LEVEL 1 or LEVEL 2 as confirmed by the title screen. Start edge advances out of title. Start edge also toggles pause byte `$0E` at `$C56A–$C570`; when paused in state 5, `$C0B0–$C0D0` sets `$67`, and active fight update `$C7D3` returns while `$67 != 0`. These are separate title and in-fight uses of the same button.

## Top-level game flow

The two-level state machine uses `$00` for major state, `$01` for substate, and `$02` for countdown. `$C2DD` increments `$00` and resets `$01`; `$C251` increments `$01`. `$C105` updates only states 2, 3, 5, and 6; `$C19B` runs a setup/visual handler for all nine states each NMI. The flags at `$C1B0` are `FF FF FF 00 00 01 00 01 01`, selecting title/controller handling for states 0–2 and HUD handling for states 5, 7, and 8.

| State `$00` | Setup/visual handler | Update handler | Evidence-based role |
| ---: | --- | --- | --- |
| 0 | `$C1CE` | no-op | initial display setup |
| 1 | `$C1FD` | no-op | timed title/display step |
| 2 | `$C217` | `$C164` | start/round initialization and wait |
| 3 | `$C254` | `$C11F` | title selection/countdown before fight |
| 4 | `$C291` | no-op | timed life/round transition; decrements `$60` at `$C2A8` |
| 5 | `$C2FB` | `$C7D3` | active fight |
| 6 | `$C309` | `$C18F` | post-fight/loss decision |
| 7 | `$C331` | no-op | timed reset/display transition |
| 8 | `$C350` | no-op | win/next-opponent transition |

These roles follow calls and mutations; the MesenCE trace confirms state 5 is a fight, state 7 is the game-over display path, and state 8 follows both ordinary wins and the bonus stage. `$C18F` enters a path when `$60 == 0`. `$C331` waits for its countdown and audio status before clearing `$03` bit 6, drawing text, resetting state `$00` to 0, and stopping sound. State 8's `$C350–$C3A8` advances progression and restarts from state 4.

### Initial counters, players, and rounds

The reset data at `$FFF7–$FFF9` initializes `$60 = 3`, `$61 = 1`, `$62 = 3` through `$C602–$C61C`. `$60` is a life/credit counter: it decrements at `$C2A8`, increments at `$C350` and on a score threshold at `$C797`, and zero is tested in game-over paths. `$61` is incremented with BCD arithmetic at `$C394–$C39C`; `$63` is a round ordinal, and `$68` is opponent/arena index 0–4. `$68` wraps after 4 and increments loop counter `$F8` at `$C38E–$C392`. MesenCE screenshots identify opponent indices 0–4 as WANG, TAO, CHEN, LANG, and MU. `$64` selects a visible BONUS STAGE after opponent index 2: `$C376` sets it and resets `$68` to 0; `$C37E–$C384` clears it and restores `$68 = 2`.

`$50` stores the title's LEVEL 1/LEVEL 2 selection. `$03` carries status bits; `$C602–$C62C` clears and copies a RAM block depending on `$03 & 0x20`, and `$C735` chooses one of two three-byte score blocks (`$5A–$5C` or `$5D–$5F`) based on `$03` bit 6. In the traced LEVEL 1 run, `$5D–$5F` was the visible active score and `$57–$59` tracked its high score; `$5A–$5C` remained zero. The purpose of the other score block is not established by this trace; preserve the observed active block and do not invent a multiplayer mode.

### Bonus and ordinary win paths

The screenshots in [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md) identify `$64 = 1` as the BONUS STAGE. The ordinary win sequence at `$D43F` has seven inline targets, in order `$D450, $D48B, $D467, $D4F1, $D514, $D525, $D698`; `$D435–$D437` skips that dispatch when `$64 != 0`. In the normal sequence, `$D467` awards a `0x50` score operand through `$C735` if `$DB == 0`, `$D48B–$D4B4` uses `$CC` and `$7D` to pace repeated actions, and `$D4F1–$D511` advances `$DB` under a ten-tick delay and submits `0x08` to the BCD score routine. The trace confirms `0x50` adds 5,000 visible points, `0x08` adds 800, `0x02` adds 200, and `0x01` adds 100. The bonus path instead uses `$B8/$6A/$6B/$7D` around `$D5AA–$D61D`; `$D611–$D61B` detects `$64 != 0` and sets `$AF = 1`, `$9C = 0`. A follow-up roster run left bonus-stage opponent damage `$DC = 0` untouched and still entered state 8. On a bonus collision, `$DE9E–$DEB0` sets `$B8 = 1`, `$7D = 1`, and `$73 = 0x50`; `$D5AA–$D611` then changes `$B8` to `0xFE`, counts six scripted reactions in `$6B`, and locks the player with `$AF = 1`. The trace observed `$B8 = 1` at frame 2660, `$6B = 6` before state 8 at frame 2910. This is a verified bonus collision/exit path, not an ordinary opponent KO; the no-collision completion path remains to be recovered.

## Player control and animation

`$C7DD` compares player X `$BB` against opponent X `$CB`, saving relative side in `$CF`. After reaction/gating byte `$DD >= 0x18`, it calls input `$D39F` and action tick `$D0FF`. `$D39F` rejects input while `$AF`, `$66`, `$B5`, `$73`, `$BD`, or `$9B` place the player in scripted/locked states. Otherwise `$D3C1–$D3DD` combines current direction bits (`$07 & 7`), an Up edge (`$05 & 8` in this path), and one attack group from buttons B/A into `$9A`. Codes `0x10–0x1F` are B actions; `0x20–0x2F` are A actions. Both attack bits together do not select either group (`$D3D7–$D3D9`). Starting an attack sets `$9B = 1`, `$B5 = 0x14` (`20` decimal), and clears `$E1/$E2`.

`$D0FF` decrements `$B5` while an action runs. It dispatches `$9A` through the 48-entry table at `$D137` when the counter reaches `0x12` or `0x11`; at `0x03` it resets the pose from the low action nibble using `$D1A2`. Underflow clears `$B5` and `$9B`. The complete table is in [ROM-MAP.md](ROM-MAP.md). No browser action should bypass this priority/lock behavior.

| Rule | ROM evidence |
| --- | --- |
| Ground horizontal motion | `$D303–$D336` moves `$BB` by one per update after reaction/gating byte `$DD >= 0x28`, bounded near `0x23` and `0xDE`; `$B6` alternates walk poses 0/1 from `$BB & 4` |
| Air horizontal motion | `$D2CB–$D301` moves `$BB` by four per action update, with checks against `0x1E` and `0xE6` |
| Jump vertical trajectory | `$D1C1–$D1D6` adds a byte selected by `$BD` to Y `$BA`; table `$D1D9` begins `00 FA FA FA FB FC FC FD FD FD FE FE FF 01 02 02 03 03 03 04 04 05 06 06 06`; `$BD` advances each tick |
| Facing | `$D733–$D7C6` builds player OAM from 11 pose pointers at `$D7C7`; `$BC/$69` control horizontal flip and `$BB/$BA` position |
| Attack pose IDs | Action group `0x10` selects pose IDs 3, 6, or 7; group `0x20` selects 2 or 8 through `$D34C–$D39B`; exact visible move names depend on OAM trace |
| Scripted action path | `$D6AF–$D708` uses `$B7` and script data at `$D709`; byte `FF` ends, `30` chooses side-dependent action, and `80` waits on `$7D` |

## Opponent decision system

`$E49C` is the opponent decision entry in the active fight path. It increments `$C1`, refuses decisions while scripted motion/projectile flags are active, computes a distance band at `$E447–$E47D`, and chooses a behavior through nested dispatch tables. Opponent X is `$CB`; player X is `$BB`; side is `$CF`. `$E47E` contains **five rows of six distance thresholds**, one row per `$68` opponent index:

| Opponent index | Six distance thresholds (hex) |
| ---: | --- |
| 0 | `0E 24 30 48 50 70` |
| 1 | `0A 14 2C 40 50 70` |
| 2 | `0C 23 30 40 50 70` |
| 3 | `0B 15 23 3C 58 70` |
| 4 | `15 20 38 45 60 70` |

`$D6` stores the selected distance band 0–6. `$E51D–$E540` gates decisions by `$C2`, global tick `$09`, loop count `$F8` (capped at 5), and free-running byte `$0F` compared with thresholds `A0 80 70 60 40 30` at `$E583`. `$E71C–$E73D` chooses a distance test from loop count and selected level. LEVEL 1 uses table index `min($F8 + 2, 5)`; LEVEL 2 uses `min($F8, 5) + 5`. The 12-byte table at `$E73E` is `04 03 02 03 01 01 02 01 02 01 01 01`. The branch returns 1 when distance band `$D6` is at least that table byte, otherwise 0. This is a precise LEVEL 1/LEVEL 2 rule; its downstream move outcome still follows the opponent dispatch path.

`$EB1F–$EB4D` selects a move code `$C3` from table `$EB4E` using round ordinal `$63`, opponent index `$68`, and a nibble of an incrementing `$0779` index. `$EC0D` selects another byte from a 16-byte page chosen by `$F8 & 7` and advances `$78 & 0x0F`. The nested dispatch layout is:

| Site | Entries | Input / role |
| --- | ---: | --- |
| `$E572` | 7 | distance band `$D6` |
| `$E5A0` | 5 | additional opponent behavior branch |
| `$EC3D` | 5 | opponent index `$68` |
| `$EC4C` | 10 | opponent 0 move code `$C3` |
| `$EC72`, `$EC97`, `$ECBC` | 13 each | opponent 1–3 move code `$C3` |
| `$ECE6` | 12 | opponent 4 move code `$C3` |

Targets `$ED01–$ED56` set action/pose selectors `$7C`, `$C2`, `$CE` or call `$EA64` to select a pose from `$EA7F`. Opponent motion at `$E819/$E83B` changes `$71` by `+8/−8` after intro thresholds, clamps it to `0x2A–0xDC`, and uses `$E892` for a difficulty-sensitive selector. `$EF52–$F00D` selects opponent sprite/shape tables based on `$68` and `$CE`. Special per-opponent routines at `$EDBB–$F148` alter background/OAM for indices 2 and 4. These are game-specific mechanics, not engine features.

## Collision, damage, score, and KO

The collision core uses table data, not a generic character box. `$E0DB/$E0E7/$E0FA` calculate offsets into player and opponent geometry tables from pose `$B6`, opponent `$68`, action `$CE`, and region index `$95`. `$E141` and `$E152` turn local offsets into screen coordinates based on facing. `$E15A–$E172` compares two intervals and returns 1 in A for overlap, 0 otherwise. It checks both `candidate start < target end` and `candidate end >= target start`; the caller performs the other-axis/pose selection. Player attack collision is in `$DBD4–$DC5E`, opponent attack collision in `$DCC9–$DD86` and `$DECE–$E0D9`. Different table sets at `$E1F3`, `$E2CB`, `$E3E2`, and `$E42C` supply move geometry.

When an opponent is hit, `$DE16` increments opponent damage `$DC` unless `$66` suppresses the update. At `$DC >= 9`, it clamps to 9, clears opponent action/projectile state, sets KO timer `$73 = 0xF0`, and enters the win path. Player damage at `$DD86` increments `$DB` unless `$66` suppresses it, plays a cue at damage 5, and at `$DB >= 9` clears action state, sets Y `$BA = 0xBF`, and starts loss handling. Both counters are displayed by `$DA93–$DAF0` as bars. `$D4F1–$D51F` also increments player damage during a scripted sequence, and must be included in parity cases.

`$C735–$C7BB` performs three-byte BCD arithmetic on the active player's score block and updates high score `$57–$59`. The low BCD byte represents hundreds in the visible six-digit score; `$C735` returns unless `$03` bit 6 is set, then selects `$5D–$5F` when bit 7 is clear or `$5A–$5C` when set. Its score threshold check at `$C793–$C7A1` increments `$60` when the high byte reaches `$62`: the initial `0x03` threshold is 30,000 visible points, then `$62` becomes `0x10` (100,000), and after that `0xFF`. The injected roster trace crossed 30,000 and gained one life. `$DDCC` separately increments BCD byte `$B1` on a hit and triggers audio/OAM. Do not treat `$B1` as the whole score; score awards come from the three `$C735` call sites and the active status bits.

## What still must be checked against execution

The static disassembler in `tools/disassemble-rom.mjs` follows RESET/NMI/IRQ, all 16 identified inline `$D0E9` tables, branches, calls, and absolute jumps. It currently marks 4,927 instructions and 9,776 of 16,384 unique PRG bytes as provisional code. The rest includes CHR-independent tables, graphics scripts, audio sequences, and possibly code reached by unrecognized computed control flow. Four invalid-opcode stops and three overlaps remain in its map; 6502 byte-overlap tricks explain some, while data/code boundaries need manual classification. The generated listing and map are in ignored `.artifacts/` for local inspection. A full emulator execution trace is still required to show every reachable move and its visible/audio result. This document states exact byte rules where proven and refuses to assign move/opponent names from appearance guesses.
