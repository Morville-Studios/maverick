# Maverick 0.12.0 required verification

## 0.14.0 editor retest

Run `node tools/qa/browser-ui-accessibility.mjs --wizard` in Edge and Chrome. This verifies that keyboard activation reaches the folder request before the template download, invalid options do not open the dialog and cancellation allows a retry. The successful path uses browser-private storage. To verify the native dialog, use a secure origin or localhost, throttle the template request, press Enter on **Choose Empty Folder and Create**, cancel, then retry with a new empty folder matching the project name. Check that the dialog opens immediately, the project reopens after creation and a second creation refuses to overwrite the existing files. Record browser and OS separately.

Run `npm run verify:npm -- --local-only` with Chromium available through CHROME_BIN. It builds the archive, installs it into disposable Management, Circus and Kung Fu projects and checks the installed hash. Each journey edits and saves a scene, reopens it, stops at a breakpoint, inspects the time step, steps, resumes, stops and repeats. It then clears the breakpoint, runs normally, checks the exported ZIP for debugging code and launches the production build. The test uses the browser's private storage in place of the native folder picker.

For the fresh projects, run these commands from the repository root after local package verification. Use unused directories because the tests write scenes and exports. Set MAVERICK_CHROMIUM_PATH to a local Chromium executable. Keep both development installs on the same verified archive.

```sh
node packages/create-maverick/bin/create-maverick.js .artifacts/editor-014 --project-id editor-qa
node packages/create-maverick/bin/create-maverick.js .artifacts/room-014 --project-id editor-qa --renderer three
npm install --prefix .artifacts/editor-014 --include=dev --ignore-scripts --no-save --no-audit --no-fund ./.artifacts/npm/morvillestudios-maverick-0.14.0.tgz
npm install --prefix .artifacts/room-014 --include=dev --ignore-scripts --no-save --no-audit --no-fund ./.artifacts/npm/morvillestudios-maverick-0.14.0.tgz
node tools/qa/browser-editor-journey.mjs .artifacts/editor-014
node tools/qa/browser-play-debug.mjs
node tools/qa/browser-room.mjs .artifacts/room-014
```

For the browser and keyboard checks below use the same 0.14.0 archive. Set MAVERICK_QA_PROJECT to the fresh starter path for `node tools/qa/browser-ui-accessibility.mjs --code`. Check scrolled input in Market with `--management`. Expected behavior is that the first click focuses the game without moving the page. A blocked tile leaves the player at (2,2). The next click moves to (3,2) and a touch returns to (2,2).

Chromium 148 on Windows passed all three games and a fresh starter. Circus and Kung Fu use Full launch to enter their title scenes. Management enters its farm scene. A new Room Studio project also passed two model imports, reopening, patrol, Play, pause, Step, Stop, dialogue, camera cut, seeking, skip, 1080p resume, 4K readback and exported WebGL2 playback. See [MAV-146](engineering/tasks/MAV-146.md) for evidence. The native folder dialog still needs an operator.

## 0.12.0 results

The owner included these four areas in the release decision. Detection alone does not pass a hardware check. Record headsets running a standalone browser separately from a PC streaming session.

| Area | Evidence | Status |
| --- | --- | --- |
| Editor and debugging | Edge 159.0.4402.72 saved and reopened an edited starter, armed an authored statement, inspected the local delta time, stepped, resumed, stopped and repeated Play, cleared the breakpoint and verified the exported game. | Automated journey passed. The native operating system folder dialog still needs an operator. |
| Accessibility and browser coverage | Edge 159.0.4402.72, Chrome 148.0.7778.96 and Firefox 162.0.1 on Windows. Native keyboard events reached Start, Walk to store, Collect, Save and a nested overwrite confirmation. Focus stayed in the dialog and returned to its opener. Font Studio decoded Arial from the local Windows font directory and drew sample pixels. | Passed the tested paths at 390×844, 844×390 and 1280×720. Chrome also passed accessibility-tree and five-slot save checks. Screen-reader speech, Safari and physical touch remain open. |
| Physical controls and displays | Xbox movement and menu checks passed. PICO 4 worked at three settings. | Full and Sharp failed. Immersive hand input failed. Other devices and full controller coverage remain open. |
| Production workloads | [Measured character, asset and recording costs](benchmarks/production-012.md) and [compression trials](ASSET-COMPARISON.md). | Tested on one PC. The full-detail 200-character stress case exceeds real-time budgets. Other hardware and production assets still need qualification. |

During Market play the Xbox controller moved menu focus with D-pad Down, closed the dialog with A and moved and stopped the player on release. The owner also reported successful controller play in Circus and Kung Fu and tried Office. The new right-stick camera has passed simulated testing only.

On PICO 4, Balanced 80% was slightly jagged but tracked smoothly. Light 65% and Compatibility worked. Full and Sharp showed black and exited. Controller turns, teleport, selection, pickup, release and re-entry worked. Hands were visible outside immersive mode but disappeared inside and pinching did nothing. PC streaming remains separate.

## Reproduce the historical 0.12.0 checks locally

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

## 0.14.0 Management keyboard and save checks

Edge 159, Headless Chrome 148 and Firefox 162 on Windows passed tools/qa/browser-matrix.mjs with the locally installed 0.14.0 candidate. Each browser saved one through five supplies in separate slots, canceled an overwrite, navigated away and restored all five after returning. Replacing slot one with three supplies preserved slots two and five. Loading damaged data reported the error and left five supplies in play.

Tab and Shift+Tab cycled inside confirmation at 390 × 844, 844 × 390 and 1280 × 720. Cancel and Close restored focus. The first Firefox run tabbed beyond the last game control and lost page focus. The test now returns from Save with Shift+Tab and checks page focus before every Enter. All three rendered a local TrueType preview. Physical rotation and spoken screen reader output still require an operator.
