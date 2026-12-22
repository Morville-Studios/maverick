# Cinemo rendering comparison plan

Approved tests for [MAV-145](engineering/tasks/MAV-145.md). Maverick evaluates cameras, performs simulation, renders and composites. Cinemo chooses actors, edits, marks, cue timing, graphic content, grades, sound and delivery. Avatarium authors source motion and appearance. A scene-specific choice stays in the film.

## Evidence and replay

Use Cinemo's `MAVERICK-HANDOFF.md`, `Cinemo - Cinematic/Maverick review.md` and adjacent `Maverick review.zip`. The reviewed ZIP has SHA-256 `6e6581b1bef46c05a29292148ae2566b5c72870ff0b18b48b3f5ae32a8a8ca4f`. Its 24 entries include two reels, ten paired stills, two controlled sheets, seven cube grades, 139 shots in `direction.json`, ten records in `checks.json` and the review. Keep the files private. Use the editable projects for full reconstruction. Shot values alone cannot supply the actors, sets or performances.

Cinemo identifies both treatments as 0.11.0. The [saved build comparison](engineering/tasks/MAV-145.md#version-evidence) supports this attribution. Use 0.12.0 as the new baseline. The right side changes direction and uses two shutter samples. Some originals used one. Preserve both treatments and compare each to its own rerender with the same sample count. Use movie seconds for shot boundaries and seconds from shot start for keys. Test the first frame on each side of cuts. Match by film, scene, shot and time. Keep creative choices fixed while changing one factor. Changed hashes and occupied pixels establish differences or nonempty output. Review edges, motion and color separately.

Cinemo's sample-catalog.mjs selects the film jobs. The editor and export paths already use createViewport, createCameraBank, parseCube, ParticleEmitter3D, playback, captureSequence and captureRange. The stage uses aimJoint3D and layerPose3D. Graphic moves and camera keys use TweenManager. ExportAvi.tsx uses render2D for portrait composition. Compare the remaining camera, cue, layout and frame handling around these calls before extending a public API.

## C1 · Light and color

**Start with units.** Cinemo's `src/cinema.ts` offers −1 to +1 and spreads optics into the panel settings. [Maverick optics](../packages/render3d/src/cinematic/optics.js) computes `((temperature ?? 6500) - 6500) / 6000`. The archived inputs span 0.14 to 0.78 across all 139 shots. With the current formula, −0.52 and +0.52 differ by only 0.000173 in shader input and both approach −1.083. This is a likely integration mismatch. Verify the final panel values before changing any shader.

1. Reproduce **The Bedtime Record** at 2 s and 4 s. Use the light sheet's paired rows within each column. The first setup uses window 1.65, rim 2.1, practical 8 and key 2.2. The second uses 0.15, 0.45, 10 and 3.4. The third adds a stronger grade. Keep the two camera poses fixed. Add a gray card and skin swatch. Compare omitted temperature with 6500, a calibrated warm/cool sweep and the original control range, with the LUT off and on. Check neutral agreement, expected red/blue direction, working space and order of exposure, grading and output conversion in preview and export.
2. Document units and a compatible conversion for the Cinemo team if this resolves the mismatch. Preserve legacy shots as saved. Test a deliberately converted copy separately. Consider explicit neutral and isolated-light diagnostics. Compare an optional studio-plus-practicals mode with today's explicit list replacement. Test window, key and animated prop light together.
3. Reproduce **Night Desk** at 6.1 s, Report shot 2. The saved version uses detail off, practical 8, rim 1, exposure −0.36 and temperature 0.78. For the reported streak use detail on, practical 15, rim 1.65, exposure −0.16 and temperature 0.62. Toggle detail, both point lights and rain independently. Then isolate imported roughness, normals, sheen and anisotropy in [material lighting](../packages/render3d/src/cinematic/lighting.js). The earlier test cleared the streak with detail or lights off. Rain alone had no effect.
4. Verify the input material first. If valid, compare a per-material detail or highlight control with the existing global switch. Retain the intended armor reflections in **Last Stand** at 58.5 s and detail on unaffected surfaces. Require matched crops, highlight clipping measurements and visual review. Avoid actor-name rules or a global reduction in highlights.

## C2 · Focus, glass and edges

Repeat the four **Bedtime Record** crops at one pose. Values are focus distance in metres and Maverick aperture setting.

| Focus / aperture | What to check |
| --- | --- |
| 2.55 / 2.75 | Reproduce the soft starting choice. |
| 2.12 / 2.1 | Keep both eyes and frames sharp while softening the wall. |
| 2.15 / 0.85 | Investigate the uneven glasses edge with transparent lenses, opaque substitutes and no lenses. |
| 2.15 / 0 | Use the unblurred reference to locate the foreground silhouette. |

The saved close-up at 4 s uses 2.22 / 2.1. Keep it separate from the controlled crop. Compare depth, transparency, blur across foreground edges and motion. Test a subject depth readout or focus plane against a target at known depth. Start with diagnostic output. Cinemo controls focus placement.

## C3 · Cameras and continuous effects

| Reproduction | Proposed check |
| --- | --- |
| **Walk-Past** 2 s, **The Quiet Game** 10.4 s, **The Follow-Up** 12.75 s | Compare Cinemo's `src/keys.ts` and `src/marks.ts` with the current [camera bank](../packages/render3d/src/cinematic/views.js). Evaluate a reusable track for lens, focus, roll, pan, tilt, truck, rise and dolly. Preserve legacy world offsets, shot-local time and per-segment easing. Make camera-local motion explicit. Test target damping, collision limits and defaults. |
| Split screens, a held shot and a silent reaction | Compare direct sampling, forward play, reverse seeks and restart at identical fractional times. Lens, pose, focus and target must agree independently in both panels. Reordering panels cannot advance actors or simulation. Reconstruct tracking state when seeking. |
| **The Last Bell – Aftermath** 17.25 s, **The Last Bell** 13.125 s, **Last Stand** 44.92 s | Compare impact position against animated socket or contact transforms. Test stationary and moving targets, identical seeds and absolute scene times. Compare particle position, age, identity and motion across forward play, backward seeks and a fresh export. |
| **The Last Tram** 4.58 s | Seek both ways over the light, grade and weather change. A continuing effect must keep its age. A newly cued effect must start cleanly. Removed effects and old grades must leave no residue. |

Cinemo's `src/viewport.ts` currently disposes the emitter at a cut and samples seconds since shot start. First test a persistent `ParticleEmitter3D` with scene time in a disposable harness. Cinemo owns cue lifetime. Extend Maverick only for missing sampling, attachment or pass behavior. Compare batched object IDs and motion vectors against known trajectories and individual particle nodes where supported. Seven correctly sized pass buffers alone cannot prove motion accuracy.

## C4 · Sharp graphics and frame delivery

- Use **Night Desk** and **Night Desk – Cel** at 4.125 and 6.46 s. Compare current fixed-time graphics repeated during exposure with a proposed final `ScreenPass` after `cameraBank.expose` integrates the scene. At one, two and eight samples, count one graphic draw per output. Moving subjects blur, flat outlines remain coherent and the ticker and captions remain sharp. No shutter sample may leak across a cut.
- Compare `src/graphics.ts` and `src/ExportAvi.tsx` with native text measurement, wrapping, alignment, overflow, outline and soft shadow. Exercise downloaded fonts, mixed scripts, long runs without splitting graphemes, scrolling weather, lower-third clearance, captions on/off and landscape-to-portrait fit. Keep graphic design and final encoding in Cinemo.
- Compare `src/media.ts` and the viewport's buffered preview with dynamic OffscreenCanvas and VideoFrame input where available. Define borrowing, release, cancellation and fallback behavior. Test stable capture targets, video inserts, repeated seeks, failed loads and shutdown without leaks. Compare direct and buffered pixels, including the prior 153-position reaction case.

## C5 · Shared character and timing work

Coordinate with [A4 and A5](AVATARIUM-RUNTIME-PLAN.md). Use these Cinemo sources as behavior references.

| Reference | Reuse first and verify |
| --- | --- |
| people.ts, viewport.ts | Inspect a standalone GLB and a cast entry. Reopen one embedded actor across scenes, count parses and resource releases, preserve independent poses. Seek a passer into and out of Night Desk without stale first frames or manual warm-up. |
| faceCurves.ts, performance.ts, stage.ts | Extend existing additive facial sampling only where needed for irregular times, masks and segment easing. Smile over speech without erasing jaw motion. Test animated eye position and orientation in the same evaluation, with a rotated head and moving target at another height. Keep expressions, priorities and gaze intent in the source applications. |
| blocking.ts, playbackClock.ts | Compare timed acceleration, braking and distance-based stride against authored walk and run marks in both directions. Test an optional externally clocked playback adapter against delayed callbacks, audio jitter, mute, loops, fractional seeks and the last frame. Keep edit timing and sound scheduling in Cinemo. |
| verify-maverick.mjs | Evaluate stable surface-anchored brush marks and independent ink on skin, hair, glass and armor during camera motion. This is a visual reference. No transferable brush shader was supplied. |

Retain the existing two-character conversation, mid-line cut, in-game replay and skip tests. In an isolated Cinemo copy follow the handoff's build, test and audit sequence, including graphics, overlays, loading, pacing, camera, movie and direction checks. Use fresh output directories for render-full, verify-full and verify-full-player. Check all ten films, not just midpoints. Keep the earlier 24-film audit separate.

## C6 · Optional package improvements

Measure actual imports and downloaded bytes before proposing narrower tween, crowd, cast and worker-safe color entry points. Verify worker use without a DOM and timing-only use without pulling in the renderer. Preserve the existing package paths. Keep application-specific adapters out of the package.
