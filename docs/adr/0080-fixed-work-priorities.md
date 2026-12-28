# ADR 0080 · Optional work at fixed tick boundaries

The 1.2.0 additive design covers RT12-02, RT12-03 and WORLD12-01.
Only callers that explicitly select these policies change their dispatch.
Keep Game.onUpdate, FixedReplay, animation playback and simulation schedules
unchanged. The host passes the next consecutive tick after each fixed update.
Pause makes no call. Catch-up supplies one call per executed simulation tick.
No wall-clock timer may advance a replay or a paused game.

Use one BrowserJobPool graph and the existing dependency validator.
Critical work has first claim on free slots. Charge each optional dispatch
its declared work units against the current tick's allowance. Zero units
pauses optional dispatch. No unused credits carry forward and no running
work is preempted. Units bound admissions, not the wall time of arbitrary
callbacks. Cancellation propagates to dependent work. Release queued or
finished inputs through exactly one terminal notification per job.
Trace elapsed spans on the caller's common RuntimeTrace timeline.

The game owns identities, relevance rules, persistence and protection.
Cadence only gates optional detail. Always deliver critical events and
advance authoritative state and baked clocks every fixed tick. Return
absolute time and the accumulated interval on optional dispatch, without
simulating skipped turns. A protected actor always receives full detail.

Before enabling the optional policy in the fixture, record 600 ticks at
60 Hz for 1,000 actors with a deterministic relevance route and one protected
actor, and the order of 1,000 independent jobs in the existing executor.
Require exact equality of authoritative outcomes, ordered events and baked
timestamps after replay, fewer detailed calls, and exact full, half and
quarter counts. The fixture measures dispatch counts only. Adoption as an
engine default would require the separate timing trials in ADR 0069.
