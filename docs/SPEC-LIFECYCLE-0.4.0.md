# SPEC-LIFECYCLE-0.4.0: Deterministic run lifecycle and scheduler ownership

Status: Approved
Owner / approval reference: Owner request in the 2026-11-28 technical-audit follow-up; approved for non-breaking implementation.
Related roadmap / ADR / issue: `ROADMAP.md` P0.3 and P1.2; `MAV-001.01`, `.02`, `.06`, `.07`, and `.08`; implementation tasks `MAV-002` through `MAV-004`.

## Problem and observable outcome

`Game` can reschedule an animation loop after a callback terminates or restarts it, startup failure can retain mounted resources, fixed-step catch-up can continue after a callback pauses or terminates the game, terminated runs retain timers and tweens, and timer/tween snapshot iteration can execute entries canceled by an earlier callback.

After this work, one `Game` owns at most one scheduler generation, failed startup is transactional, pause/termination takes effect within the current fixed-step sequence, termination ends pending simulation work, and same-update cancellation is respected.

## Scope and non-goals

In scope:

- `Game.start`, `mount`, `step`, `terminate`, `unmount`, and the internal animation-frame/timeout scheduler.
- `TimerManager` and `TweenManager` cancellation behavior.
- Focused Node regression tests with controlled scheduler and DOM substitutes.
- Lifecycle descriptions in the feature inventory and public documentation.

Non-goals:

- New public methods, configuration fields, dependencies, or breaking signatures.
- Visibility auto-resume, interpolation, FPS telemetry changes, scene lifecycle, audio-context disposal, or other audit findings.
- Changing fixed-step units, the 0.25-second input clamp, or the five-substep catch-up cap.
- Browser E2E infrastructure beyond recording the existing limitation.

## Current behavior and evidence

- `Game.startGameLoop` checks `_isRunning` before `step` but schedules afterward without checking whether the callback stopped or restarted the game.
- `mount` attaches canvas resources before `start`; an exception from `onReady` has no mount rollback.
- `step` checks pause once at entry and does not check running/pause state between timers, tweens, `onUpdate`, later substeps, and drawing.
- `terminate` does not clear `Timers` or `Tweens`.
- Timer and tween managers traverse snapshots without confirming that the current entry remains registered.

The baseline unit suite passed before this specification, but it did not cover these reentrant and failure paths.

## Proposed contracts

### Run and scheduler ownership

- A successful `start()` begins a run and owns exactly one scheduler generation.
- Calling `start()` while a scheduler callback is active invalidates the old generation. Only the newest generation may schedule another frame.
- `terminate()` invalidates the active generation before user callbacks can cause later scheduling. After it returns, `IsLoopActive` is false and no callback from the invalidated generation may enqueue another frame.
- `terminate()` remains authoritative if `onDisengaged()` reenters `start()`; final cleanup after the hook stops the nested run while preserving any exception thrown by the hook.
- The requestAnimationFrame and timeout fallback paths follow the same ownership rules.

### Startup failure

- `onReady()` runs before the game is marked running and before the first frame is scheduled.
- If `onReady()` reenters `start()` or `terminate()`, the outer startup does not overwrite the newer nested lifecycle decision. A nested successful `start()` remains the active generation; a nested `terminate()` leaves the game stopped.
- If `onReady()` throws, `start()` rethrows the same error after removing the visibility listener and leaving the game stopped with no scheduler.
- If `mount()` initiated the failed start, it additionally removes canvas listeners, detaches the viewport, removes an engine-owned canvas from its parent, and clears mount ownership fields before rethrowing.
- A failed `onReady()` is not a completed run, so it does not invoke `onDisengaged()`.
- A later `start()` or `mount()` remains usable after failure.

### Fixed-step interruption

- `step()` still returns zero while paused at entry.
- If a timer callback, tween completion callback/easing function, or `onUpdate()` pauses or terminates the game, that callback may finish but subsequent fixed-step stages stop as soon as control returns to `Game.step()`.
- No later substep or frame draw occurs after pause/termination during that `step()` call.
- The returned count includes each `onUpdate()` invocation that completed. If interruption occurs before `onUpdate()`, that partial substep is not counted.
- Restarting from inside a callback invalidates the old `step()`; work belonging to the old run does not continue.

### Timer and tween ownership

- Timers and tweens are run-scoped. `terminate()` clears both managers before `onDisengaged()`.
- A later `start()` cannot resume callbacks or mutations scheduled by the terminated run.
- Pause retains timers and tweens; unpausing continues them from their prior simulation-time state.
- Cancellation and `clear()` take effect immediately for entries not yet processed in the current manager update.
- A recurring timer canceled or cleared by its own callback does not fire again during the same catch-up loop.
- A tween canceled by an earlier tween's completion callback is not subsequently mutated or completed in that update.

### Public API compatibility

- Existing exported types, method names, argument lists, return types, time units, and manager accessors remain unchanged.
- No migration is required. Behavior changes are corrections to cleanup, cancellation, and scheduler ownership.
- `start()` continues to call `onReady()` on each explicit call; `terminate()` continues to call `onDisengaged()` under its existing public contract.

## Acceptance criteria

- [ ] AC-1: Given a running RAF-backed game, when `onUpdate()` calls `terminate()`, then the active callback schedules no replacement frame and `IsLoopActive` is false. (Verification: controlled RAF regression test.)
- [ ] AC-2: Given lifecycle reentrancy, when `onUpdate()` restarts, `onReady()` starts or terminates, or `onDisengaged()` starts, then only the most recent permitted lifecycle decision remains; `terminate()` returns with no scheduler even after hook reentrancy. Both RAF and timeout fallback ownership obey this rule. (Verification: controlled scheduler regression tests.)
- [ ] AC-3: Given a mounted game whose `onReady()` throws, when mount returns by throwing, then canvas listeners, visibility listeners, viewport attachment, and engine-owned canvas are cleaned up and a later mount can succeed. (Verification: tracked fake DOM regression test.)
- [ ] AC-4: Given catch-up with multiple available substeps, when a timer, tween, or update callback pauses or terminates the game, then no later stage, substep, or draw from the interrupted step runs. (Verification: deterministic `step(0.25)` tests.)
- [ ] AC-5: Given pending timers and tweens, when the game terminates and restarts, then old callbacks do not fire and old targets are not mutated. (Verification: terminate/restart test.)
- [ ] AC-6: Given multiple timers or tweens in one manager update, when an earlier callback cancels or clears a later entry, then the later entry is not processed; a self-canceled recurring timer does not repeat in that update. (Verification: manager-level tests.)
- [ ] AC-7: Existing pause/resume, input, fixed-step, mount/unmount, timer, tween, and build behavior remains green. (Verification: full unit suite, typecheck, and build.)
- [ ] AC-8: Feature inventory and task records describe the verified lifecycle and contain exact commands/results and remaining browser limitation. (Verification: documentation review and link inspection.)

## Architecture and alternatives

Use an internal monotonically increasing scheduler generation rather than exposing a lifecycle token. A callback closes over its generation and may schedule only if it still matches the active generation. A Boolean alone cannot distinguish a newly started run from the old callback that resumed after `start()`.

Startup cleanup remains internal to `Game`; no public disposal API is introduced. Timer and tween managers retain their public array-backed behavior, with identity/membership checks during update. Replacing them with a new scheduler collection would expand scope without improving the contract.

No ADR is required because this fixes ownership within the accepted `Game` architecture and leaves the public programming model unchanged.

## Tasks and dependencies

- `MAV-002` — regression tests and recorded failing baseline. Owns lifecycle/timing test paths. No dependency beyond this specification.
- `MAV-003` — implementation. Owns `src/Game.ts` and `src/TimersAndTweens.ts`. Depends on `MAV-002` reproductions.
- `MAV-004` — documentation, independent review, full gates, and handover. Owns lifecycle documentation and task records. Depends on `MAV-003` passing focused tests.

Test and implementation writers are serialized. The independent reviewer is read-only unless a failed review is returned to the implementation owner.

## Verification plan and risks

Required commands: focused compiled Node tests, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:coverage`. A browser smoke check is required if available; otherwise record it as an environmental limitation because the repository has no browser E2E harness.

Risks include global scheduler substitutes leaking between Node tests, ambiguity around user hooks throwing during cleanup, and preserving pre-existing working-tree edits in `Game.ts` and existing tests. Tests must restore globals in `finally` blocks, and changes must be reviewed against the pre-existing diff.
