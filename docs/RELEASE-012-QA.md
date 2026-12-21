# Maverick 0.12.0 required verification

The owner included these four areas in the release decision. Detection alone does not pass a hardware check. Record headsets running a standalone browser separately from a PC streaming session.

| Area | Evidence | Status |
| --- | --- | --- |
| Editor and debugging | Edge 159.0.4402.72 saved and reopened an edited starter, armed an authored statement, inspected the local delta time, stepped, resumed, stopped and repeated Play, cleared the breakpoint and verified the exported game. | Automated journey passed. The native operating system folder dialog still needs an operator. |
| Accessibility and browser coverage | Edge 159.0.4402.72, Chrome 148.0.7778.96 and Firefox 162.0.1 on Windows. Native keyboard events reached Start, Walk to store, Collect, Save and a nested overwrite confirmation. Focus stayed in the dialog and returned to its opener. Font Studio decoded Arial from the local Windows font directory and drew sample pixels. | Passed the tested paths at 390×844, 844×390 and 1280×720. Chrome also passed accessibility-tree and five-slot save checks. Screen-reader speech, Safari and physical touch remain open. |
| Physical controls and displays | Xbox movement and menu checks passed. PICO 4 worked at three settings. | Full and Sharp failed. Immersive hand input failed. Other devices and full controller coverage remain open. |
| Production workloads | [Measured character, asset and recording costs](benchmarks/production-012.md) and [compression trials](ASSET-COMPARISON.md). | Tested on one PC. The full-detail 200-character stress case exceeds real-time budgets. Other hardware and production assets still need qualification. |

During Market play the Xbox controller moved menu focus with D-pad Down, closed the dialog with A and moved and stopped the player on release. The owner also reported successful controller play in Circus and Kung Fu and tried Office. The new right-stick camera has passed simulated testing only.

On PICO 4, Balanced 80% was slightly jagged but tracked smoothly. Light 65% and Compatibility worked. Full and Sharp showed black and exited. Controller turns, teleport, selection, pickup, release and re-entry worked. Hands were visible outside immersive mode but disappeared inside and pinching did nothing. PC streaming remains separate.

## Reproduce locally

Use [the local candidate flow](engineering/npm-release.md#prepare-and-inspect) with `--local-only`. Install that archive using `npm --prefix examples/spatial run install:candidates` and build Market using `npm --prefix examples/management run build`. No account, upload or hosted run is required for these tests.

1. Create a disposable project with `node packages/create-maverick/bin/create-maverick.js .artifacts/editor-check --project-id editor-qa`. Install the candidate in that directory with `npm install --prefix .artifacts/editor-check --no-save --ignore-scripts --no-audit --no-fund ./.artifacts/npm/morvillestudios-maverick-0.12.0.tgz`. Run `node tools/qa/browser-editor-journey.mjs .artifacts/editor-check`. The test changes the starter and uses a browser-private folder for the picker. For the native dialog, open the generated project in Code Studio, cancel once and then choose the correct project. Verify save, reopen and navigation.
2. Run `node tools/qa/browser-matrix.mjs edge chrome firefox`. Set `MAVERICK_CHROMIUM_PATH`, `EDGE`, `FIREFOX_BIN` and `MAVERICK_TEST_FONT` as needed. Run `node tools/qa/browser-ui-accessibility.mjs` and repeat with `--management`. For a speech check, enable the device screen reader, follow the same route and verify each status change is spoken once and background controls remain unreachable during confirmation.
3. Run `node tools/qa/browser-production-scale.mjs` with other GPU workloads closed. Compare the report with the archive integrity, hardware and cost distributions in the linked measurements. Run `node packages/render3d/test/compute.mjs` for the asset trials.

## Physical checks

Record the archive integrity, device, OS, browser, input type, observed result and any issue for each run. Keep incomplete cases open.

- **Xbox and PlayStation** — run `node tools/qa/physical-gamepad.mjs` on Windows. Play freely, hold combinations, circle both sticks and squeeze both triggers. Save the report. Check reconnect and try Circus, Kung Fu and Office from the same page. The 20 checks cover 16 buttons including triggers and four axes. Extra system buttons depend on the browser.
- **Mobile** — open the same Market build on a physical phone using a trusted origin. Start, tap a reachable tile, walk to the store, collect and travel. Rotate during the inventory dialog. Verify the world ignores taps beneath it. Return from the background, confirm one canvas, then save and reload a slot. Record the touch response, layout and audio behavior.
- **PICO 4 and Quest 3** — open the matching Town export on a trusted HTTPS origin in each headset browser. At 65%, 80% and 100% enter VR, turn the head, select each walker, teleport, pick up and release the prop, use both controllers, test hands if available, exit and re-enter. Check text clarity, unexpected exits and return to desktop. Use **Save frame timings** and retain `town-timings.json`. Compare the measured frame times with 1000 divided by the reported refresh rate. Record missing capabilities and session errors.
- **PICO PC streaming** — connect PICO Connect to the PC and enter SteamVR before opening Town on localhost in a WebXR-capable browser. Repeat the interactions and record this separately. A USB file connection cannot demonstrate tracking, controller input or stereo presentation.

[Other product checks](EXTERNAL-TESTING.md) · [Engineering record](engineering/tasks/MAV-138.md)
