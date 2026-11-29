# Yie Ar Kung-Fu — Maverick recreation brief

## Goal and ownership

Recreate the supplied **Yie Ar Kung-Fu (V1.4) (J) [p1]** as a playable 256×240 browser game built with Maverick, like the Circus example. **Gemini implements the game. This study supplies its behavior and acceptance criteria.** The target is the supplied ROM's visible game, including its title flow, fighters, bonus stage, HUD, score, animation, and sound. ROM bytes and addresses are evidence for those rules, not the product being built.

**Handoff status:** the core game flow and several combat rules are specified below. Exact recreation is **not ready to claim**: the architect still owes Gemini the unresolved attack/collision outcomes, bonus completion rule, full animation frames, and decoded audio cues. Gemini must not invent those behaviors. [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md) records proven rules and [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md) distinguishes normal play from injected branch tests.

## Game the player should see

1. **Title:** choose LEVEL 1 or LEVEL 2 with Select, then press Start. The emulator title screen confirms these labels, and `$50 = 0/1` stores the selected level. The display uses the game's extracted tile art and palette.
2. **Fight:** control Lee against one opponent. Directions move or combine with A/B into actions. Start pauses and resumes. The opponent selects behavior using distance, opponent-specific tables, the current round/loop, and the ROM's timing-dependent random byte. The HUD shows score, high score, stage, both names, and two nine-cell damage bars.
3. **Outcome:** an ordinary fighter reaches KO at nine damage marks. A win plays its result sequence and advances; a loss retries the same opponent while attempts remain. The life counter starts at three before the first fight and is decremented when each fight begins: the observed run entered its three fights with 2, 1, then 0 and reached game over after the third loss.
4. **Progression:** Wang → Tao → Chen → **Bonus Stage** → Lang → Mu. The bonus stage is a distinct mode, not an ordinary fighter KO. After Mu, the roster returns to Wang at a higher loop count and stage number.
5. **Score and end:** confirmed score operands add 100, 200, 800, or 5,000 visible points in their respective paths. The first extra attempt is awarded at 30,000 points. After the final loss, show game over and return to title. The game has a repeating roster rather than a confirmed terminal win screen.

The ROM runs its logic from a frame callback. Build a deterministic simulation tick in Maverick and render its resulting state; keep keyboard bindings, drawing, and audio triggers outside the rule calculations. The exact movement/action timings and state table are in [GAMEPLAY-SPEC.md](GAMEPLAY-SPEC.md).

## What Gemini should build

Follow the managed-project pattern established by [Circus](../circus/README.md) and the repository's ADR-0009. Use Maverick's public Game, Scene, input, sprite, animation, and sound APIs. Keep the simulation independent of the canvas so recorded inputs can be replayed and compared to MesenCE.

| Maverick part | Responsibility | Source of truth |
| --- | --- | --- |
| Title scene | Select LEVEL 1/LEVEL 2, Start, title presentation | GAMEPLAY-SPEC input/state sections |
| Fight/bonus scenes | Enter stage, present results, transition to next stage or retry | GAMEPLAY-SPEC states/progression; TRACE-EVIDENCE timeline |
| Combat system | Lee action priority/lock, movement, opponent decisions, hit geometry, damage, KO | GAMEPLAY-SPEC player/AI/collision sections and ROM-MAP tables |
| Run state | Attempts, stage, loop, BCD score blocks, high score, extra life threshold | GAMEPLAY-SPEC score/progression section |
| Renderer/HUD | Recreate 256×240 backgrounds, metasprites, health cells, names, score | ASSETS and frame/OAM/palette captures |
| Audio adapter | Trigger the same channel events at the same state/action moments | ASSETS audio inventory and CE45 event trace |

The first testable vertical slice is **title → Wang fight → win/retry → next stage or game over**. Do not replace missing ROM rules with generic fighting-game behavior. The architect must complete the missing rule/asset tables before Gemini can certify an exact remake.

## Acceptance for the finished recreation

- The same controller script yields the same state sequence, stage/loop, positions, action codes, damage, score, and attempts on each simulated frame as the reference ROM.
- Wang, Tao, Chen, the bonus stage, Lang, Mu, roster wrap, and the three-loss game-over path match reference captures.
- Every used Lee/opponent pose is assembled from the correct tile IDs, offsets, flips, palette, and frame duration; background and HUD match at logical 256×240.
- Every referenced music and sound event has a decoded cue with matching trigger, voice, loop, and duration.
- The managed Maverick project builds to a self-contained browser artifact and passes its project check, typecheck, tests, build, and browser smoke checks.

The development and comparison sequence is in [PLAN.md](PLAN.md). The current evidence and its limits are in [TRACE-EVIDENCE.md](TRACE-EVIDENCE.md). These are acceptance criteria for Gemini's finished implementation, not claims that a browser game already exists.

## Evidence and local extraction

The exact ROM SHA-256 is `9cc05dde1284fc1e04ea9b53e1c6547a56804946bed1641523b5a2e3c7f2f3be`. [ROM-MAP.md](ROM-MAP.md) contains CPU/file offsets and dispatch tables for auditing the specification. [LOGIC.md](LOGIC.md) indexes the code paths. [ASSETS.md](ASSETS.md) inventories graphic and audio data. Raw extracted output stays in ignored `examples/kungfu/.artifacts/`; the repository does not distribute ROM-derived art or audio.

From the repository root:

```powershell
node examples/kungfu/tools/extract-rom.mjs "C:\path\to\your\Yie Ar Kung-Fu.nes"
node examples/kungfu/tools/disassemble-rom.mjs "C:\path\to\your\Yie Ar Kung-Fu.nes"
```

The first tool produces CHR tile previews and provisional encoded audio slices, **not** finished sprite animations or playable music. The second produces a provisional instruction map. Both reject a different ROM hash. Content rights or replacements must be resolved before distributing extracted assets.
