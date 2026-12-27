# Game and scene loading

**Implemented and verified locally** under [MAV-117](engineering/tasks/MAV-117.md) and [ADR-0034](adr/0034-loading.md). [Open the animated study](engineering/loading-study.html) locally to simulate three timings and try a replacement logo. The study uses a clock to stand in for assets. Its controls and Ready label are review aids.

## Player experience

Show something immediately, even before the main game bundle arrives. Ship the logo and critical styles with the launch document. For embedded games, draw inside the mount area. Start fetching shared assets and the initial scene immediately. Count five seconds once per game launch from the first visible branded paint, using a monotonic clock that excludes hidden time. The default Maverick mark sweeps with light above **Loading**, framed by cyan and orange diagonal cuts on graphite. Keep a moving streak visible even during a long decode. No flashing. Reduced motion uses a static mark and a readable status. Maintain contrast, safe margins, letterboxing, keyboard access, a polite status region and localized labels.

| Scenario | Expected handoff |
| --- | --- |
| First frame ready at 1.2 s | Hold Maverick until 5 s, then reveal the prepared frame. |
| First frame ready at 8 s | At 5 s keep loading with the project logo if supplied. Reveal at 8 s. |
| Later scene ready from cache | Commit at the next safe frame boundary without a splash. |
| Later scene takes 2 s | Immediately block gameplay. Hold the last frame for up to 150 ms to avoid flicker, then show loading until ready. |
| Required asset fails | Display a useful failure and Retry immediately. Preserve credited splash time. Offer Back when a previous scene can resume. |

**Branding.** Reserve the first five seconds for Maverick in shipped games. Allow developers to replace the loading logo for the balance of startup and every scene. Use the same animation and layout by default. An invalid custom image falls back to the bundled mark. Keep a built-in text fallback if the mark cannot decode. IDE quick play can skip the time floor. Provide a separate full launch preview. Reloading a level, retrying, resuming, host remount and switching cameras never replay the launch splash. Running an editor or a renderer alone never starts a game.

## Competitive references and choices

- [Unity splash settings, 2022.3](https://docs.unity3d.com/cn/2022.3/Manual/class-PlayerSettingsSplashScreen.html) describe displaying the splash while the first scene loads asynchronously. Borrow the overlap. Five seconds is Maverick's requested policy.
- [Phaser scenes](https://docs.phaser.io/phaser/concepts/scenes) and [loader](https://docs.phaser.io/phaser/concepts/loader) separate preload and creation. Use a declaration step that runs once per request before scene entry.
- [Godot background loading](https://docs.godotengine.org/en/stable/tutorials/io/background_loading.html) exposes request status and warns that fetching a pending result can block. Consume only ready handles. Avoid synchronous waits on the browser main thread.

## Lifecycle

Game.start in src/Game.ts calls onReady synchronously. SceneManager.switchTo and layered entry in src/SceneManager.ts invoke lifecycle hooks. test/scene.test.ts and test/scene-layers.test.ts protect ordering. AssetManifestLoader in src/PersistenceAndAssets.ts already reports image and sound completion. Its item counts alone cannot establish that fonts, models or a first frame are ready.

1. **Declare.** Game and scene preload hooks register dependencies synchronously, like constructor setup. Generated projects compile the same declarations from the IDE. Keep constructors side-effect free. Register scenes before launch. No network starts from update, draw, onEnter or an entity constructor. Permit asset discovery inside a loader such as a GLB importer. Seal each batch before starting, with nested dependencies tracked by the parent.
2. **Prepare.** Offer a read-only snapshot and subscription on game and target scene with phase, request ID, target, completed and total items, pending stage and safe error. Phases are idle, loading, preparing, ready, active, failed and cancelled. Game readiness covers shared assets and initial scene readiness. Later switches set game loading and target loading while the previous scene stays suspended. Keep pause intent separate. Expose loading until the visible handoff. Publish progress on changes without polling from simulation.
3. **Load.** Wrap existing managers with scoped adapters. Resolve packaged URLs against the project base. Deduplicate by canonical URL, version, variant and asset kind. Reject conflicting IDs before I/O. Bound concurrent work, initially four fetches per game. Yield between costly tasks and offload supported parsing. Await image decode, sheet metadata and frame validation, font readiness, audio preparation, maps and required data. The 3D adapter also resolves linked textures, rigs, clips, GPU upload and shader warm-up. Use Three.js for 2D builds and leave headset sessions opt-in. Never require audio playback permission or headset entry to finish loading. Request these separately on a user gesture.
4. **Prepare a frame.** Keep the presenter independent of the simulation clock. Gate timers, tweens, visual rules, physics, AI, gameplay audio, input and fixed steps, including manual stepping. Clear held inputs and accumulator. After the lifecycle commit in step 5, render the ready scene under cover. The startup clock and loading run concurrently. Reveal after both the time floor and first successful frame. Restart timing with zero elapsed load debt. Avoid duplicate schedulers or input listeners.
5. **Commit.** Queue changes requested during traversal. Before committing, confirm the active request still owns the target. Preserve outgoing onExit before incoming onEnter exactly once on replacement. On layer push, preserve suspend/resume semantics. Run onReady once on successful boot before first onEnter. Keep prepared resources pinned through lifecycle hooks. If a hook throws after commit starts, stop cleanly and offer restart. Never pretend arbitrary user side effects can be rolled back.
6. **Recover.** A newer request supersedes an older one. Detach stale consumers, ignore late callbacks and abort unused work. Retry only failed dependencies using a fresh request ID. Keep successful shared resources for retry. Optional failures use declared fallbacks and diagnostics. Default to a configurable 30 s inactivity timeout per required operation, reset by real transfer or preparation progress. A failure before commit preserves the suspended previous scene. Back restores its input and pause state. Termination releases handles, listeners, object URLs, workers and GPU resources. Unmount detaches visual work, retaining game-owned data for remount. Evict zero-reference scene assets after handoff. Flag peak overlap in diagnostics.

## Authoring and progress

Project Settings > Loading controls the custom logo, accessible label, accent colors, background, shared bundle, launch scene and preview. Each scene lists required and optional dependencies, inherited assets, byte estimates where known, missing references and duplicate IDs. Derive referenced assets automatically, including animation sheets, UI fonts and materials. Allow explicit entries for dynamic references. Exports verify paths and preserve the tiny launch shell in development and static hosting. Use the same generated manifest and runtime for visual and TypeScript projects. See [Tutorial 19](tutorial/19-loading.html) for migration and the [IDE guide](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/MANAGED-STUDIOS.md) for bundle editing.

Use completed unique items out of total for sealed batches, with a separate Preparing stage. Indicate unknown work with the animated streak. Reserve completion for actual readiness. Never drive a percentage from the five-second clock. Record request, fetch, decode, preparation, first paint, handoff, cache hits and failure stage without logging private URLs.

## Acceptance and verification

- [x] AC1. Controlled load and browser visibility tests cover empty, warm, slow, failed and hidden launches. A 1 s load reveals at 5 visible seconds and an 8 s load reveals at 8 s subject to browser scheduling and initialization cost. No repeat on swaps.
- [x] AC2. Trace both game and scene hooks, fixed steps, input and asset requests. No gameplay runs during loading. No required fetch starts in update or draw. First active step has no catch-up burst. Pause and manual stepping respect the gate.
- [x] AC3. Exercise rapid A to B to C, push/pop, interrupted transitions, retries, rejection, timeout, remount and termination. Assert no stale entry, duplicate downloads, leaked references or callbacks. Repeat 50 swaps and compare live resource counts to baseline.
- [x] AC4. With throttled network and CPU, verify visible animation before the game bundle, continuing through load. Trace long tasks and split work that freezes the indicator. Check offline failure, broken logo, touch, keyboard, narrow screens, high DPI and reduced motion. Verify first frame has no blank canvas or missing textures.
- [x] AC5. Exercise a sprite-heavy Circus scene, a layered map and Office with GLBs. Compare generated and handwritten manifests, cached transitions and first-frame readiness. Inspect 2D output for unused 3D assets. Match local and static portal output hashes.
- [x] AC6. Run npm run typecheck, npm test and npm run build, browser smoke checks and clean packed TypeScript consumers for existing and new startup paths. Update examples, public tutorial, migration guide and feature inventory only after these pass.

Out of scope are loading every future level at startup, a mandatory splash in standalone tools, save-game restoration policy and a general world streaming system. See the [task record](engineering/tasks/MAV-117.md) for delivery order.


Owner browser delivery contract: [on-demand loading, versioned caches and safe game asset repair](BROWSER-ASSET-DELIVERY.md). Use this contract for every generated game; preserve saved progress and scope cache invalidation to the game.

See [adaptive character delivery](HANDOFF-110.md) for profile selection before download and safe level transitions.
