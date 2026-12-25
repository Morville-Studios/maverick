# Town Square on the original PICO 4

Use the original standalone PICO 4 browser. PC streaming and simulated stereo cannot qualify. Use the [Town HTTPS instructions](../README.md#headset-run) to open the candidate. Set the headset to 72 Hz and enter its model and firmware under **VR controls & fit**. Keep the original three walkers, including Celia, and original clarity. Do not install a native application.

## Comparison runs

1. Start from a fresh scene. Choose Compatibility at 100% for a fixed, direct WebGL2 path. Set **Comparison shadows** to On, weather and particles to Selected. Recenter on the starting marker.
2. Run No walkers, Celia only, Original three and Maximum nine separately. Use the same duration and slow left and right head turns in each run. Exit between runs. The start pad, rig heading, actor route and effect clocks reset. Head tracking and hands stay live. Controller movement and live head direction can change visibility.
3. With Original three, repeat once with comparison particles and weather Off and again with only shadows Off. To isolate resolution, compare Balanced and Light with identical shadows and effects, then Full and Sharp with identical shadows and effects. Full and Sharp both use FXAA. Compatibility and Auto draw directly at native resolution. A failed setting or unexpected fallback stays recorded as a failure.
4. Return to Normal play and Auto for acceptance. Comparison mode leaves the user at the start pad, so it cannot qualify.

## Acceptance runs

- Complete three Normal play entries and exits. In at least one run use Auto at native resolution with the original three actors for a continuous five minutes or longer. Keep the session visible. Open the Town Hall sign and inspect text separately with each eye. Move close to a walker, check eyes and hair, and turn your head. Confirm that NPC motion, transparency, nearby detail and stereo clarity remain acceptable.
- Use the controller to select a walker, teleport between rings, turn with the stick, grip the ball, move and release it. Inspect the pointing highlight and controller tracking. Exercise the manual quality override on a separate run. Record discomfort or unexpected interruptions. Exit with Exit VR and use **Save frame timings** after the three runs.
- Copy the downloaded file into the Maverick workspace, then run `node examples/spatial/town/verify.mjs PATH-TO-town-timings.json`. Keep the raw report. The validator checks completed sessions, model hashes, interactions and an uninterrupted 72 Hz run at native per-eye size. The first tracked draw has no interval. Subsequent frame intervals include Auto tier switches in the aggregate, even though each tier excludes its own transition frame. The limit is 1% estimated missed refreshes, with 13.89 ms per refresh. Unknown rates, dropped samples or hidden interruptions cannot qualify. Timing estimates use browser intervals and cannot count compositor drops directly.
- Record the original model, firmware and browser version, which session was inspected, both eyes, text, nearby actors, controller response and comfort in a separate operator review. A clean validator result alone cannot certify physical hardware, image quality or comfort.

## Reading the report

Auto holds direct rendering at 100% of the runtime viewport. It first reduces shadow resolution, then disables optional directional shadows. Beyond four metres, simple walk cycles can reuse poses at 36 or 24 samples per second. Nearby animation and translation remain at display cadence. The renderer reuses unchanged samples. Synchronized recovery requires 180 stable intervals near the device cadence plus the controller cooldown. Floor misses stay visible in the receipt. Manual presets preserve their selected scale.

`motionSamples` and `reusedSamples` count changed and repeated submitted actor poses, including off-screen actors. `sourceSkinnedTriangles` counts the original skinned geometry. Compare these separately with measured draw calls and submitted triangles for the entire stereo frame, first-frame memory estimates, CPU and available GPU timing. Missing timer data stays unknown. Use the control comparisons to isolate individual costs.
