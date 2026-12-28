# Town Square on the original PICO 4

Run the procedure twice with identical graphics, effects, weather, headset and walker settings. Start at `?models=original` to measure the original asset set. Then use the default URL for adaptive delivery. The **Compare original models** link switches back. Record build, browser, firmware, model history, draw calls, eye sizes and available CPU/GPU timings. Inspect both eyes at each transition, including the face, hair, clothing, text and the edges of the view during head turns. Record any popping, black borders, delay or loss of clarity. Save both JSON reports. Use `node examples/spatial/town/verify.mjs original.json` and `node examples/spatial/town/verify.mjs adaptive.json --adaptive`. The adaptive report cannot pass the original gate.

Use the original standalone PICO 4 browser. PC streaming and simulated stereo cannot qualify. Use the [Town HTTPS instructions](../README.md#headset-run) to open the candidate. Set the headset to 72 Hz and enter its model and firmware under **VR controls & fit**. Keep the original three walkers, including Celia, and original clarity. Do not install a native application.

## Comparison runs

1. Start from a fresh scene. Choose Compatibility at 100% for a fixed, direct WebGL2 path. Set **Comparison shadows** to On, weather and particles to Selected. Recenter on the starting marker.
2. Run No walkers, Celia only, Original three, Six walkers and Maximum nine separately. Use the same duration and slow left and right head turns in each run. Exit between runs. The start pad, rig heading, actor route and effect clocks reset. In adaptive comparison runs, Celia stays on the first-load crowd level through six walkers and the rts level at nine. This keeps all three-walker comparisons on the same geometry. Normal play continues to switch levels. Head tracking and hands stay live. Controller movement and live head direction can change visibility.
3. With Original three, repeat once with comparison particles and weather Off and again with only shadows Off. To isolate resolution, compare Balanced and Light with identical shadows and effects, then Full and Sharp with identical shadows and effects. Full and Sharp both use FXAA. Compatibility and Auto draw directly at native resolution. A failed setting or unexpected fallback stays recorded as a failure.
4. Return to Normal play and Auto for acceptance. Comparison mode leaves the user at the start pad, so it cannot qualify.

## Acceptance runs

The verifier compares the recorded interval count with elapsed seconds × 72. A discrepancy over 1% in either direction fails the timing check, even if the browser reported 72 Hz throughout. Check for a mismatched refresh rate or duplicate samples before repeating a failed run. The separate estimated missed-refresh limit remains 1%.

Use reports from the current build. Each qualifying run must explicitly record completed as true and interrupted as false. Each segment needs a nonnegative first stereo time and a complete stereo pair for every draw. Older reports without those fields remain historical evidence. Capture a fresh run for qualification.

- Complete three Normal play entries and exits. In at least one run use Auto at native resolution with the original three actors for a continuous five minutes or longer. Keep the session visible. Open the Town Hall sign and inspect text separately with each eye. Move close to a walker, check eyes and hair, and turn your head. Confirm that NPC motion, transparency, nearby detail and stereo clarity remain acceptable.
- Use the controller to select a walker, teleport between rings, turn with the stick, grip the ball, move and release it. Inspect the pointing highlight and controller tracking. Exercise the manual quality override on a separate run. Record discomfort or unexpected interruptions. Exit with Exit VR and use **Save frame timings** after the three runs.
- Copy the downloaded file into the Maverick workspace, then run `node examples/spatial/town/verify.mjs PATH-TO-town-timings.json` for the original set. Append `--adaptive` for the optimized set. Keep the raw report. The validator checks completed sessions, model hashes, interactions and an uninterrupted 72 Hz run at native per-eye size. The first tracked draw has no interval. Subsequent frame intervals include Auto tier switches in the aggregate, even though each tier excludes its own transition frame. The limit is 1% estimated missed refreshes, with 13.89 ms per refresh. Unknown rates, dropped samples or hidden interruptions cannot qualify. Timing estimates use browser intervals and cannot count compositor drops directly.
- Record the original model, firmware and browser version, which session was inspected, both eyes, text, nearby actors, controller response and comfort in a separate operator review. A clean validator result alone cannot certify physical hardware, image quality or comfort.

## Reading the report

Auto holds direct rendering at 100% of the runtime viewport. It first reduces shadow resolution, then disables optional directional shadows. Beyond four metres, simple walk cycles can reuse poses at 36 or 24 samples per second. Nearby animation and translation remain at display cadence. The renderer reuses unchanged samples. Synchronized recovery requires 180 stable intervals near the device cadence plus the controller cooldown. Floor misses stay visible in the receipt. Manual presets preserve their selected scale.

`motionSamples` and `reusedSamples` count changed and repeated submitted actor poses, including off-screen actors. `sourceSkinnedTriangles` counts the original skinned geometry. Compare these separately with measured draw calls and submitted triangles for the entire stereo frame, first-frame memory estimates, CPU and available GPU timing. Missing timer data stays unknown. Use the control comparisons to isolate individual costs.

## 1.2.0 headset diagnostics

After `createHeadset(...).start(...)`, read `headset.capabilities` from the existing `@morvillestudios/maverick/xr` view. Town saves it as `xrCapabilities`. A null observation means the browser exposed no value. An advertised multiview extension, projection layer API, granted layers feature or refresh request method does not prove the headset can sustain that mode. Check reported rates against the observed intervals. The snapshot reads the layer's antialias and fixed foveation values. It never changes them, selects a refresh rate or requests gaze data. Keep gaze tests deferred until a supported device and explicit consent are available.

The active path uses two WebGL2 views, one world update and shared compatible shadow maps. Check geometry at both outer edges during turns and keep both eyes in view when testing LOD transitions. Inspect the first actor appearance during loading and the first draw after every preset change. Record any stalling. `headset.stereoDrawn` indicates that both eye draws finished after the latest prepare call. A draw cannot establish visible output or compositor timing.

### Full and Sharp

Run `node examples/spatial/town/verify.mjs PATH-TO-town-timings.json --presets` to check both series without requiring Auto runs in this file. This checks draws only. The operator still checks the displayed image and clean exit.

Use a fresh report. Enter Full three times and Sharp three times, exiting normally after each run. Keep each preset unchanged within a session. Check the first visible image, both eyes and exit each time. Run the same validator and review `presets.full` and `presets.sharp` separately from the Auto checks. The failure indices start at one within each preset. Each entry requires two eyes, all stereo frames, FXAA, zero multisample render-target samples and per-eye dimensions rounded at 100% or 125% respectively. `firstStereoMs` measures time from the entry request to the first complete stereo draw in that segment. Record black or delayed views, crashes and unsupported modes separately, including failures that cannot save a report. Verify a usable fallback after an unsupported mode. None of these failures qualify that preset.

### Hands and controllers

Open Exit VR with a press and release on the same pointer. Losing tracking before release cancels the exit. Finish any grip test first. For a dedicated input run, stay in Normal play and use both sides in one session. Append one flag to `node examples/spatial/town/verify.mjs PATH-TO-town-timings.json`.

| Flag | Evidence required in one uninterrupted entry |
| --- | --- |
| `--controllers` | Targeting and ten select cycles per controller, a grip and release, pickup, turn and teleport |
| `--fallback` | The controller checks plus a reported grant list without the requested hand feature |
| `--hands` | Confirmed hand grant, targeting, ten pinch cycles and loss and reacquisition on each side |

The output lists each attempt separately. Inspect any failed attempts even when another entry passed. The checker never combines left and right results from different entries. If the browser omits the grant list, controller observations remain useful and fallback stays unconfirmed.

Compare `features.requested` with `features.granted`. Null grants mean unknown. With hand tracking denied or unavailable, verify controller targeting, selection, squeeze and release, turning and teleport. Record unsupported hands separately. With hands enabled, check both hands, finger visibility, aiming and pinch on a target, then move each hand out of view and back. Check `devices` per side and input type. Verify positive `visibleFrames` and `targetFrames`, then matching `trackingLosses` and `reacquired` when exercising tracking loss. Run ten complete select or pinch cycles per supported input. Require zero `duplicates`, zero `unmatched`, and neither `held` nor `gripping` at exit. Test intentional loss during a press separately. It should increment `cancelled` without adding a cycle. Exit cleanup cannot manufacture a successful release. Record visible responsiveness and highlight accuracy in the operator review.

These diagnostics have synthetic Node coverage. Original and adaptive headset runs, per-preset visual checks, real input and the owner's clarity review remain separate physical requirements.
