# Suspend and recover browser gameplay

Use `new Game({ name: 'Island', autoResumeOnFocus: true })` when it is safe for the game to continue automatically. Leave the option off to require the player to resume manually. A game that was already paused stays paused. Do not start a second game loop from a visibility handler.

Maverick combines visibility, freeze and page cache events. While the page is inactive, normal fixed updates stop. Held live controls are cleared at the boundaries and the first frame back carries no hidden time. The existing 250 ms clamp and five-step limit still apply to later long frames. A managed scene may finish loading while gameplay is paused. Check its ready promise and use the existing request retry path on failure.

The mixer pauses playing fallback channels and suspends a running Web Audio clock. It attempts to restore those resources when the page is active again. Unlock sound from a real input gesture if the browser requires one. A browser or OS may terminate a hidden process without another event. Checkpoint progress during play using [save sessions](CONCURRENT-SAVES.md).

## Recover a view

Keep progress, scene identifiers and input on the host. For 3D context recovery use the same graphics session. If a replacement fails, handle the rejection and retry recovery when available. Recreate the camera bank and view-bound effects after successful replacement. Discard stale handles, restore frame history and redraw before accepting a capture. See [cinematic recovery](CINEMO-11-RECOVERY.md).

Terminate a managed game before unmounting to fully release its scene resources. Unmounting alone can intentionally detach a running managed session for later remount. Dispose separate graphics sessions and cancel unfinished replays at project boundaries. Give automated games a disposable save adapter, isolated settings key and no write access to production services.

## Reproduce the lifecycle checks

After building, run `node packages/render3d/test/browser.mjs --render-suite=lifespan12` and `node packages/render3d/test/browser.mjs --render-suite=scenario12`. The first checks 100 scene cycles, interrupted loading, 20 suspensions, recovery, stale handles and teardown. It supplies controlled browser events and timestamps. Headless audio autoplay is enabled only in that suite so the real Web Audio context can start. Counts cover tracked listeners, animation frames, loading jobs, leases, handles and retained scene or session bytes. Browser heap and graphics driver memory require separate profiling.

The second checks a known replay failure, its correction and 20 resets across two disposable project scopes. Both use live browser engine APIs. Physical device suspension and browser autoplay permission prompts require separate checks.
