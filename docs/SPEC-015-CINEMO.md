# SPEC-015 · Cinemo rendering and playback requests

**Local candidate tested.** See [results and limits](benchmarks/production-015.md). See [MAV-147](engineering/tasks/MAV-147.md) and the [candidate guide](MAVERICK-015.md).

## Evidence and boundaries

The source is Cinemo's “Maverick next release — engine improvements for Cinemo” brief. Its `MAVERICK-NEXT-RELEASE.md` and `MAVERICK-HANDOFF.md` supply context. All observations here were reported by Cinemo on 0.14.0. Keep these distinct from Maverick fixture results.

Compare published 0.14.0 with the packed candidate in isolated Maverick consumers. Record package integrity, asset hashes, device, backend, camera, time, resolution, settings and seeds. Change one variable at a time. Compare raw pixels on the same backend. Report affected pixels, channels, maximum error and location. Distinguish exact reproductions from representative engine fixtures. Keep all existing public APIs, authored looks and defaults compatible. First demonstrate any existing API that satisfies the requirement.

Maverick owns materials, camera infrastructure, playback, particles, generic physics and runtime resources. Cinemo supplies direction, camera choices, choreography, timing, edits, sound mixing and encoding. Avatarium authors models, garments, rigs, weights, expressions and animation and owns fitting, garment correction and baking. Keep one writer per motion channel. Both projects stay read-only. No copied host logic, sibling dependencies or private media in the package or required tests.

## C15-01 · Shared materials must preserve the picture

Review [actor material binding](../packages/render3d/src/actor-materials.ts), [actor lifetime](../packages/render3d/src/actors.ts) and [camera capture](../packages/render3d/src/cinematic/views.js). Cinemo's `src/viewport.ts` and `src/stage.ts` use isolated materials by default. Keep `shareActorMaterials` optional under [ADR 0055](adr/0055-actor-materials.md).

- At 640 × 360 the opening picture matched. For 2, 6, 12 and then 2 actors, sharing changed 1, 1, 2 and 1 pixels with maximum channel differences of 22, 22, 28 and 22. Returning to the same pose within each mode matched.
- The reported Night Desk comparison used 2.525 s and shutter frame 61 at 24 fps, two samples, 180° and seed 12. Two RGB channels at (464, 225) differed by up to 8. Inspect individual samples, transparent draw order, material isolation and accumulation separately.
- Use repeated GLBs with different colors, per-material overrides, skin maps, translucent layers, shadows, lighting and independent animation. Remove and restore an actor. Require identical reference images, pass IDs and motion-blurred exposures across isolated and shared paths and both seek directions. Verify cleanup and independent overrides.
- Keep isolated materials available for delivery. Share measurements with Avatarium M15-08, but decide image correctness independently of any timing spike. Faster draws cannot excuse a visual change.

## C15-02 · Translucent particles must seek consistently

Review [ParticleEmitter3D](../packages/render3d/src/particles.ts), transparent sorting and the camera passes. Cinemo's `src/shotEffects.ts` recreates layered emitters on rewind. Its `src/ParticleControls.tsx` owns the creative settings.

- Without that workaround, at 2.525 s Cinemo counted 42,784 changed RGB channels, maximum difference 7, within x 247–413 and y 0–194. Direct and forward playback agreed. Reverse playback differed even with isolated materials. Recreation restored agreement.
- Use multiple translucent layers at overlapping depths with fixed seeds, separate clocks, staggered starts and a cut that continues an effect. Compare fresh entry, forward, backward, repeated and fractional seeks before, at and after each emission. Check particle state, bounds, sort order, draw counts and shutter samples.
- Require identical pixels at each matching time, correct depth order including ties, no premature particles and no clock interference. Reuse emitters across ordinary seeks. Count constructions, disposals and retained resources. Preserve explicit restart and teardown. The host decides when an effect begins or ends.

## C15-03 · Prepare the requested camera views asynchronously

[prepareFrameAsync](../packages/render3d/src/index.ts) prepares a viewport frame. The [camera bank](../packages/render3d/src/cinematic/views.d.ts) has synchronous precompilation. Review Cinemo's `src/viewport.ts`, `src/cinema.ts` and `src/keys.ts` for the extra opening draws. Extend the public camera path only where existing calls cannot express the opening view.

- Prepare synchronized views at one time with independent lenses, projections, focus, depth of field, lighting, Cel and studio effects. Include moving background actors. Prepare the requested opening picture without an unrelated world draw, duplicate simulation or extra visible frames.
- Compare the first presented pixels, poses and effects with direct rendering. Record cold and warm first-frame time, longest blocking task, programs, passes and retained resources. Account for asynchronous compilation support and preserve shader diagnostics. Explain every required startup pass.
- Exercise pre-abort, cancellation from progress, texture parsing, shader preparation and first presentation, newer requests, disposal and same-ID retry. Cinemo observed a fetch TypeError during progress cancellation and AbortError before loading. Give genuine cancellations consistent behavior while preserving genuine fetch, parse and shader errors. Require clean retry, no stale draw or unresolved promise and no resource growth over repeated cycles.
- Keep preview buffering, parked actors, playback deadlines and audio synchronization under Cinemo's control. Only retire redundant preparation draws once the directed opening frame and recovery match.

## C15-04 · Predictable animation clip registration

[Actor playback](../packages/render3d/src/actors.ts) creates actions on first use. Cinemo's `src/clipOrder.ts` scans a performance at 24 fps and primes inactive clips with zero weights. Review `src/viewport.ts`, `src/stage.ts`, `src/blocking.ts` and `src/faceCurves.ts` for compatibility. Assess an explicit ordered registration mechanism per actor and asset, with documented handling for unknown, duplicate and late clips.

- Accept authored order without requiring a full timeline scan or zero-weight playback. Registration must preserve current weights, seconds, looping, baked channels, facial morphs and event timing. Cinemo chooses which performances share an order.
- Compare a forward reference with fresh shots, reverse and fractional seeks, short cues between frames, weighted transitions, removal, restoration and two actors using one GLB. Require repeatable poses, joint transforms, expressions and shutter samples at identical times without duplicate events, resets or cross-actor state.
- Share pose fixtures with M15-05. Keep loaded actor registration distinct from blending two typed local poses on the CPU. Preserve the existing lazy path for callers that supply no order.

## C15-05 · Sustained rendering quality and performance

Use the existing 147.1–147.9 workloads and [FrameProfiler3D](../packages/render3d/src/diagnostics.ts). Audit generic opportunities in GLB loading, shader reuse, draw submission, CPU and GPU work, memory, material quality and smooth multi-actor playback. Reuse the existing profiler and renderer. Classify each finding as supported, missing, inconclusive or host-owned.

Compare cold load, warmed playback, rapid cuts, roster changes and repeated load/unload cycles. Record median, p95 and p99 intervals, missed frames, CPU submission, available GPU timing, draws, triangles, programs, passes and memory estimates. Reconcile reported counts with actual work including cached views and shutter passes. Verify independent cleanup and no growing resource counts after ten warmed cycles. Require repeatable gains without reducing quality. Keep interactive adaptation isolated from explicit final capture settings.

## Demonstrations and handoff

Use Maverick's Office and After School demos and small engine regressions for material isolation, camera startup and playback. Use Town Square or a focused engine scene for overlapping effects. Cinemo's optional `public/demos/office.cinemo.zip` illustrates character close-ups and glasses, `news.cinemo.zip` illustrates text, overlays and camera transitions, and `gate.cinemo.zip` illustrates combat timing, armor, capes, particles and shutter effects. Rendered samples in `CinemoLibrary/samples/` are visual references only. Do not recreate the films or run Cinemo's production suite.

For each ID, record the reproduction, before and after evidence, public package import and types, working example, compatibility, cleanup, limitations and rollback. Update release notes and provide a short Cinemo migration guide. Label each workaround **retain**, **optional replacement** or **removable after matching evidence**. Cover material isolation, rewind recreation, repeated startup draws and zero-weight clip priming separately. Cinemo owns installation, migration, comparative benchmarking, artistic review, production tests and exports after release.
