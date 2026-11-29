# Game logic reconstruction

Status: **substantial static reconstruction plus targeted emulator execution; full parity unverified** for ROM SHA-256 `9cc05dde1284fc1e04ea9b53e1c6547a56804946bed1641523b5a2e3c7f2f3be`. CPU addresses below are canonical `$C000–$FFFF` mirrors; add `0x4010` after subtracting `$C000` for a file offset. The detailed machine-level algorithms and constants are in [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md), and measured transitions are in [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md). The reproducible disassembler output is generated locally with `tools/disassemble-rom.mjs`.

## Frame and state flow

```mermaid
flowchart TD
  Reset[RESET $C010] --> Idle[Idle loop $C06B]
  NMI[NMI $C070] --> DMA[OAM DMA from $0200]
  DMA --> Input[Controller poll $C546]
  Input --> State[Major state dispatch $C105]
  State --> Fight[State 5: fight update $C7D3]
  State --> Other[Other state handlers]
  Fight --> Actions[Player action $D39F / action tick $D0FF]
  Fight --> Collision[Hit overlap $E15A / hit response $DECE]
  Fight --> Round[Round and arena logic $DB29, $EDBB, $F00E]
```

The RESET code disables or initializes PPU/APU and RAM before the idle loop. NMI drives frame work, including sprite DMA, input, and state dispatch. This is binary verified at `$C010`, `$C06B`, `$C070`, `$C546`, and `$C105`; a 5700-frame MesenCE trace confirms the main state sequence, while other timing paths still need coverage.

### Major state dispatch

The dispatcher at `$C105` indexes a jump table by zero-page `$00`. Static targets:

| `$00` | Target | Static observation |
| ---: | ---: | --- |
| 0, 1, 4, 7, 8 | shared no-op target | no update handler at this dispatch point |
| 2 | `$C164` | state update |
| 3 | `$C11F` | state update |
| 5 | `$C7D3` | active fight update |
| 6 | `$C18F` | state update |

A separate setup/visual dispatcher at `$C19B` uses a table at `$C1BC`: state 0→`$C1CE`, 1→`$C1FD`, 2→`$C217`, 3→`$C254`, 4→`$C291`, 5→`$C2FB`, 6→`$C309`, 7→`$C331`, 8→`$C350`. `$01` acts as a substate and `$02` as a countdown in this flow. `$C251` advances the substate; `$C2DD` advances major state and resets the substate. These meanings are inferred from writes and call sites; user-visible names for all nine states remain unverified.

### Input and action handling

`$C546` strobes `$4016`, reads `$4016` and `$4017`, and derives current/edge input bytes in `$05–$08` (binary verified). The title/start path at `$C5A1` tests `$05 & 0x30`, toggles a selection byte at `$50`, or advances state. The serial button mapping and rising-edge calculation are decoded in [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md); a Start pulse advanced to state 3 at trace frame 122. The title selection is LEVEL 1/LEVEL 2, confirmed by a MesenCE screenshot; no two-player control is established.

In active play, `$C7DD` computes relative facing/distance using `$BB` and `$CB`, storing a result in `$CF`; it then calls animation `$D998`, input/action `$D39F`, action timer `$D0FF`, sprite work `$D733` and `$EF52`, and round/arena routines `$DB29`, `$EDBB`, `$F00E`. `$D3C1–$D3DD` constructs action code `$9A` from `$07` direction bits 0–2, an Up rising edge in `$05` bit 3, and attack buttons in `$05` bits 6–7. The serial controller order indicates B actions use code group `0x10` and A actions group `0x20`; whether these mean punch/kick needs visual confirmation. `$D132` dispatches through a 48-entry action table at `$D137–$D196` (codes `0x00–0x2F`), with several codes returning to neutral `$D397`. `$B5` is set to `0x14` as an action lock/timer at `$D3F9`. A traced A action used code `0x20`, with `$B5` observed at 15, 10, 5, 0 over 15 frames; other action variants need traces.

Static movement paths show `$D303–$D336` changing player X `$BB` by one unit per update with bounds near `$23/$DE`, while airborne horizontal movement at `$D2CB–$D301` changes it by four units with bounds near `$1E/$E6`. These are instruction-level constants, not yet calibrated to screen pixels or a verified frame rate. `$B6` is a pose index; the 11-entry pose pointer table at `$D7C7` feeds player sprite assembly at `$D733`.

### Collision, damage, score, health, and progression

| Address | Evidence-backed role | Remaining work |
| --- | --- | --- |
| `$E15A` | Axis overlap helper used in hit processing | Recover hitbox geometry, active frames, block rules, and corner cases |
| `$DECE` → `$DF34` | Hit response path | Trace knockback, stun, invulnerability, and simultaneous hits |
| `$DD86–$DDAB` | Increments player damage `$DB`; enters loss flow at 9 | Trace hit amount, stun, and remaining-life behavior |
| `$DE16–$DE47` | Increments opponent damage `$DC`; enters win flow at 9 | Trace move-dependent damage and KO timing |
| `$DDCC` | BCD increment of `$B1` on a hit plus audio/OAM response | Distinguish this counter from the three-byte score at `$5A/$5D` |
| `$DA93–$DAF0` | Renders two 9/10-cell health bars from damage counters `$DC` and `$DB` into `$0330/$0340` | Confirm visible cell mapping and colors |
| `$C8FB` | PPU write/output routine used by HUD | Confirm vblank batching and visible layout |
| `$C350–$C394` | Advances opponent/arena index `$68` through 0–4, then wraps and increments loop `$F8`; also writes `$64`, `$63` | Derive roster, special phase, repeat cycle, and ending conditions |

The addresses above are entry points and RAM touch points, not complete functional specifications. In particular, the game may use indirect jumps and data-driven tables that static call following misses.

`$61` is used as a BCD round display/count. `$60` appears to represent lives or continues: it changes on round advancement and a score threshold (`$C797`), and zero is checked in game-over paths (`$C18F`, `$C309`). `$64` toggles a special phase around opponent index 2. `$63` is a round ordinal, including a modulo-five palette use at `$F855`. These roles are inferred and require live traces before implementation. Intro/animation counters observed statically include `$DD` reaching `0x40`, `$E0` reaching `0x44` near `$DB29`, and `$E6` reaching `0x16` at `$C7FA`.

## Completeness ledger

| Rule family | Current status | Trace needed to close it |
| --- | --- | --- |
| Boot, reset, frame entry, major dispatch | Binary verified; states 0, 1, 3–8 exercised in [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md) | State 2 and edge cases |
| Title, Start, level selection | Partial static path | Input trace for each button and selection |
| Player movement and attacks | Partial static path | Decode `$9A` action IDs, `$B5` duration, position/velocity changes by frame |
| Opponent AI and move selection | Distance, difficulty, and nested dispatch algorithms recovered in [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md) | Trace exact move results and table data across all opponents |
| Sprite animation and facing | Partial call map | OAM traces and frame-to-tile assembly tables |
| Collision, damage, stun, KO | Partial routine map | Instrument hitbox registers and health on every attack frame |
| Score, life, timer, round/loop progression | Partial routine map | Golden traces across victory, defeat, continue, and full clear |
| Sound event triggering | Partial call map | Label all callers of `$CE45` and decode event IDs |
| Save/high-score persistence | Unverified; iNES battery flag is clear | Test reset/power cycle and inspect RAM usage |

No “all game logic extracted” claim is justified yet. [PLAN.md](PLAN.md) defines the trace and parity evidence needed for that claim.
