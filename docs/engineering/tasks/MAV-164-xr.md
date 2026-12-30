# MAV-164 · R13-13 and R13-14

29 December 2026 · Browser QA for [1.3.0](../../SPEC-1.3.0.md). Physical qualification and IDE adoption remain separate.

## Evidence before checks

Inspected the candidate @morvillestudios/maverick 1.3.0 XR export, Three.js 0.180.0, Vite 8.4.6, [ADR 0088](../../adr/0088-managed-vr.md), [prior evidence](MAV-162.md), the IDE Room generator, the existing [stereo fixture](../../../examples/spatial/headset.mjs), the [XR session](../../../packages/render3d/src/xr/session.js) and the [W3C WebXR session lifecycle](https://www.w3.org/TR/2026/CRD-webxr-20261204/). No dependency, renderer, session API or firmware change is under consideration.

Reuse real WebGL2 draws in a software browser with the existing test device. Node unit tests alone cannot observe game feedback or checkpoint continuity. Physical runs remain necessary for compositor visibility, tracking quality and sustained cadence. Test Signal Run, Town and one disposable Room with its VR module generated against the archive. Check denial, setup timeout, missing stereo frames, initial overlay and restoration, interrupted tracking, normal exit, system exit and re-entry. Require one active session, one queued callback, one listener per input type and clean release on exit. Preserve the working partner template until verified against publication.

## R13-13 · Software results

Chromium 161.0.8219.4, SwiftShader, 800 × 600 desktop viewport, two simulated 256 × 256 eyes. All three builds used the same installed 1.3.0 candidate. [Run the matrix](../../../tools/qa/xr13.mjs) with Playwright available to Node. The first argument alone runs Town. The optional second argument adds Signal Run on the supplied generated Room shell. The optional third argument adds the IDE's generated Room VR module, replacing only the adapter in the same exercise. Use trusted local paths. The extra checks have no role in consumer installation.

```sh
node tools/qa/xr13.mjs "$CONSUMER_DIR" "$ROOM_DIR" "$ROOM_TEMPLATE"
```

The [in-memory builds](../../../tools/qa/xr13-fixture.mjs) used the generated Room project in the disposable Signal Run fixture. The optional generator received the installed XR namespace. All four public functions were present and the generated adapter contained neither a legacy entry loop nor a direct session request. The test used the same game checkpoint for both Room adapters. No production project or assets were written.

| Entry | Signal Run | Generated Room | Town Square |
| --- | --- | --- | --- |
| Permission denied with visible feedback | Pass | Pass | Pass |
| Reference space timed out, late completion ignored | Pass | Pass | Pass |
| Missing second eye with visible timeout | Pass | Pass | Pass |
| Blurred focus, focus recovery, lost pose, resumed frames, exit button | Pass | Pass | Pass |
| Fresh entry and system exit | Pass | Pass | Pass |
| Returned checkpoint after each attempt | Relay 3 | Relay 3 | Pad 1 |

Each of the 15 attempts restored controls. Successful entries had nonuniform readbacks in both eye buffers and no WebGL error. The [session instrumentation](../../../tools/qa/xr13-device.mjs) measured peak one session and one pending XR callback per view. Each active input and visibility event had one managed subscription. Ended sessions had zero outstanding callbacks and zero live signal-bound subscriptions. Browser checks verified the exposed hold state cleared. The browser substitute cannot establish that the user saw either image.

`node --test packages/render3d/test/xr-input.test.mjs packages/render3d/test/xr-session.test.mjs` passed 8/8 including release on focus and tracking loss, overlapping gestures and duplicate suppression. Checked session and input modules matched the installed archive byte for byte. `node --test examples/spatial/town/model.test.js` passed 20/20 including invalid cadence, incomplete eye pairs and input evidence. After publication the IDE team must repeat the managed path against the registry install before removing its fallback. Retain the existing generator and version guard for rollback.

## R13-14 and physical R13-13 · Operator protocol

No physical trials were performed. Use the [original PICO 4 procedure](../../../examples/spatial/town/PICO-4.md) and [existing report verifier](../../../examples/spatial/town/verify.mjs). Keep the build identifier, archive hash, firmware, browser, model hashes, scene and start pose with every capture. Check the report build field against the tested archive. A stale label must be reconciled before comparing runs.

1. Keep original and adaptive sets separate. For each supported preset make three entries, confirming first visible output in both eyes, clarity during head turns, UI, tracking recovery and clean exit. In Signal Run retain relay checkpoint 3 through each exit. In Town retain the selected pad. Record black views, delayed borders, interruptions and crashes even if no report can be saved.
2. Save native dimensions, actual per-eye render dimensions, AA type, sample count, draw calls, triangles, observed refresh and frame intervals. Check Full at 100% and Sharp at 125% independently with `--presets`. Do not merge either with Auto.
3. In the fixed comparison mode isolate character detail with matched original and adaptive three-walker runs. Hold lights and weather constant. Vary shadows alone, then particles and weather alone. Compare walker counts with unchanged detail where possible and report draw calls and triangles together. Walker counts also change geometry. Town has no independent draw-only switch. The camera-bank volumetric atmosphere pass is unavailable on the direct headset path. Weather particles cannot validate that pass.
4. Return to Normal play and Auto. Require five uninterrupted minutes with three original walkers, native dimensions, 72 Hz, at most 1% estimated missed refreshes and owner approval of clarity. A smaller crowd or comparison pass cannot qualify. Review original and adaptive JSON separately with the default verifier and `--adaptive`.
5. Verify ten cycles on each supported side with `--controllers`, `--hands` and `--fallback` as applicable. Check duplicates, release, cancellation, reacquisition and the grant list. Record unsupported modes and unknown grants separately. Operator review and sustained hardware measurements remain open.
