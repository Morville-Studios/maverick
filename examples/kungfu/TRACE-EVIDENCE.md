# Emulator execution evidence

The rules in [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md) were read from the ROM's 6502 instructions and tables. These traces test those readings against execution. They are **not** a substitute for the code map, and RAM injections below are explicitly marked.

## Oracle and reproduction

- ROM SHA-256: `9cc05dde1284fc1e04ea9b53e1c6547a56804946bed1641523b5a2e3c7f2f3be`.
- Emulator: [official MesenCE 2.2.1 Windows release](https://github.com/nesdev-org/MesenCE/releases/tag/2.2.1), ZIP SHA-256 `c19e10b3b3865eb0e86e4d01bf09a5027a4452081c04b5bd5b6cbbf76e346fd6`; portable `settings.json` adjacent to the executable. The official command-line test runner executes [trace-rom.lua](tools/trace-rom.lua) headlessly. Set `--Debug.ScriptWindow.AllowIoOsAccess=true` so Lua can save local traces, and `--doNotSaveSettings` to avoid changing settings.
- The iNES **header says horizontal** mirroring. MesenCE recognizes this CRC in its game database and **runs it as vertical** mirroring; this is an emulator override, visible in the startup log. Do not silently equate header flags with reference rendering.
- Scripted controller 1: Start frames 120–122; Right 380–459; A pulses 450–699; B pulses 700–1399; Up pulses 530–799. Other buttons are off. Frame numbers below are end-frame callback numbers, starting at 1. The script stops after frame 5700.
- Local, ignored output: `examples/kungfu/.artifacts/baseline-trace.txt`, `baseline-events.txt`, `baseline-prg.cdl`, and corresponding `forced-roster-*` files. The Mesen script also saves selected PNG screens, 256-byte OAM snapshots, and 32-byte palette snapshots under its portable `LuaScriptData/trace-rom` directory. ROM-derived output is not committed.

Run the script with `--testRunner --timeout=80 --doNotSaveSettings --Debug.ScriptWindow.AllowIoOsAccess=true <absolute trace-rom.lua path> <absolute ROM path>`. Set environment variable `KUNGFU_SCENARIO` to `baseline`, `level-two`, `forced-first-win`, or `forced-roster` before launching. The script writes into MesenCE's portable `LuaScriptData/trace-rom` folder and overwrites the same output filenames on the next run; copy a scenario's output into ignored `.artifacts/` before starting another. The controlled scenarios need `io`/`os` access to read the environment variable.

## LEVEL 2 title verification

With `KUNGFU_SCENARIO=level-two`, a Select pulse at frames 80–82 changed `$50` from 0 to 1. The frame-100 screenshot visibly reads **PLAY SELECT / LEVEL 1 / LEVEL 2**, with the cursor on LEVEL 2. This corrects the earlier, unsupported interpretation that `$50` selected player count. The ROM's opponent decision routine `$E71C–$E73D` directly reads `$50` to choose a different difficulty threshold row; the exact gameplay effect of each row still needs controlled comparison. The local screenshot is saved as ignored `.artifacts/level-2-title.png`.

## Natural controller run: observed state timeline

No RAM bytes are changed in this run. This is one deterministic input script, not every possible playthrough.

| Frame | `$00` | `$60` | `$61` | `$68` | Observation |
| ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 0 | 0 | 0 | 0 | reset/setup |
| 6 | 1 | 0 | 0 | 0 | title/display wait |
| 122 | 3 | 0 | 0 | 0 | Start pulse consumed; `$02 = 80` |
| 202 | 4 | 3 | 1 | 0 | initial life/round setup |
| 326 | 5 | 2 | 1 | 0 | first fight: player `(64,191)`, opponent X 160 |
| 2350 | 6 | 2 | 1 | 0 | player damage `$DB = 9`, loss processing |
| 2351 | 4 | 2 | 1 | 0 | restart same opponent |
| 2475 | 5 | 1 | 1 | 0 | second life |
| 3759–3760 | 6 → 4 | 1 | 1 | 0 | second loss/restart |
| 3884 | 5 | 0 | 1 | 0 | third fight after life decrement |
| 5168–5169 | 6 → 7 | 0 | 1 | 0 | third loss enters game-over display |
| 5545–5548 | 0 → 1 | 0 | 1 | 0 | reset to title path |

The third fight begins with `$60 = 0`, so **zero does not prevent that fight**. The loss check in state 6 decides game over after it. At frame 385 the player walks one X unit per frame; repeated attacks reveal action byte `$9A = 0x20` with timer `$B5` counting down from 20 and damage `$DB` rising after opponent contact. One hit can reset `$DD` to a low value: it is a reaction/gating counter, not simply a one-time intro counter.

## Injected progression run: observed branches

`KUNGFU_SCENARIO=forced-roster` writes player X `$BB = 144` and opponent damage `$DC = 8` on entry to each ordinary state-5 fight, then pulses A every 25 frames. It does not alter bonus-stage RAM. These injected initial conditions are **not evidence of natural difficulty or win timing**. They exercise victory/progression branches against the original ROM code.

| Frame | Transition | Resulting round `$61` | Opponent `$68` | Phase `$64` | Loop `$F8` |
| ---: | --- | ---: | ---: | ---: | ---: |
| 832–833 | 8 → 4 | 2 | 1 | 0 | 0 |
| 1580–1581 | 8 → 4 | 3 | 2 | 0 | 0 |
| 2269–2270 | 8 → 4 | 3 | 0 | 1 | 0 |
| 2910–2911 | 8 → 4 | 4 | 3 | 0 | 0 |
| 3633–3634 | 8 → 4 | 5 | 4 | 0 | 0 |
| 4953–4954 | 8 → 4 | 6 | 0 | 0 | 1 |

The screenshots identify the five ordinary opponent labels in index order as **WANG, TAO, CHEN, LANG, MU**. They also identify the special phase after index 2 as a visible **BONUS STAGE**: `$68` becomes 0 while `$64 = 1` and the round remains 3, then returns to opponent 3 at round 4. After index 4, `$68` wraps and `$F8` increments. At frame 2910 the bonus stage enters state 8 with `$DC = 0`, so this branch is **not explained by the ordinary nine-hit opponent KO rule**; the collision/exit path is described below. At frame 1004 in a separate `forced-first-win` run, both damage bytes were 9 and state 8 won; that specific simultaneous condition favored the victory path.

The active score in this LEVEL 1 run is the **second** BCD block `$5D–$5F`, not the first `$5A–$5C`. At frame 1710, `score1=000000`, `score2=024600`, and high score `$57–$59 = 024600`; the screen displays `024600`. At bonus-stage frame 2455, score2/high are `031100`; at frame 2910 they are `031300`. The `$C735` execution callback records input operand `$8A` and pre-award score: `01` adds 100 displayed points, `02` adds 200, `08` adds 800, and `50` adds 5,000. The initial high-byte threshold `$62 = 03` adds a life at 30,000; the trace's `$60` rises from 2 to 3 before round 3 ends. The injected damage shortcuts invalidate natural score-rate conclusions, but the BCD operand units, block/display mapping, and threshold behavior are observed.

### Bonus collision branch without damage injection

A follow-up `forced-roster` run restricted the RAM shortcut to ordinary fighters, leaving bonus-stage `$DC = 0`. The bonus stage began at frame 2450 with Lee at X 128. White projectiles crossed the screen; one scoring callback added 200 displayed points at frame 2527. `$B8` changed from 0 to 1 by frame 2660 on the collision path identified at `$DE9E–$DEB0`. The ROM then played six scripted reactions (`$6B` reached 6), and state 8 began at frame 2910 with `$DC = 0` and `$DB = 0`. This proves bonus exit does not require the ordinary fighter's nine-damage KO. The local ignored evidence is `.artifacts/forced-roster-no-bonus-injection-trace.txt` and `.artifacts/bonus-no-injection.txt`. A no-collision bonus run is still needed to establish its other outcome.

## Audio and code coverage

An execution callback on `$CE45` logged event bytes from the CPU A register. The natural run used `00, 0D, 11, 40, 4E, 52, 80, 81, 82, 84, 86, 87, 8B, 93, C0, C3, C5, CC`; the injected roster run additionally encountered `0F, 14, 50, 55, 89, 8A, D6`. These bytes verify event triggering, **not** decoded notes, instruments, or cue names.

Mesen's code/data log accumulated across the study runs marks 8,141 bytes as executed code (including 699 flagged entry/target bytes), 4,106 as read data, and 4,138 as unmarked in the canonical 16 KiB PRG half. The first 16 KiB physical PRG copy remained unmarked because execution used the second identical copy. Mesen persisted CDL information between runs, so these counts are **cumulative coverage**, not per-scenario coverage. An unmarked byte is not proof of unused code.

## What remains unproven

These traces do not cover every possible input, all 48 player action codes, every AI branch, all collision outcomes, LEVEL 1 versus LEVEL 2 behavior, every OAM pose, or the audio stream grammar. The binary analysis in [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md) provides the implemented algorithms already recovered; trace evidence is still required to prove completeness. Each missing branch needs a controlled test tied to its exact code address and data values before implementation parity can be claimed.
