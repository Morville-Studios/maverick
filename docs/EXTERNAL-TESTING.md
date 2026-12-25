# Maverick external acceptance

## 1.0.0 original PICO 4

Follow the [standalone protocol](../examples/spatial/town/PICO-4.md). Record browser and firmware, both eyes, all comparison runs, entry cycles and interaction checks. Verify the receipt using the supplied command. Owner review of clarity and comfort remains required. Simulated stereo does not qualify. Separate outstanding evidence includes owner image review and matched P13 competitor runs.

## 0.18.0 scope exclusion

The owner excluded section 12, G097–G103, including P35 and P37. No native, headset, device, Steam or operator qualification is required for the [browser-only plan](SPEC-018.md). Existing records below remain historical.

## 0.17.0 hardware and platform checks

- [ ] AC12 and AC19. Record target device, driver, resolution, display refresh rate, quality settings and sustained frame timings for each gameplay profile.
- [ ] AC17. Test packaged builds on Windows and Linux and mobile web on physical phones. Verify controls, audio, persistence and resume. Track Steam partner configuration and distribution separately.

See [expanded scope](SPEC-017.md#expanded-0170-requirements). Hardware checks remain unverified. The [local checks](engineering/EXPANDED-017.md) cover the Ryzen desktop, Windows and WSL asset probes and mobile emulation. Keep physical phones, native Linux window behavior, display pacing, audible output, controllers, VR and Steam partner actions separate.

## 0.14.0 checks requiring an operator

These checks are tracked separately from Maverick’s 0.14.0 code and isolated package tests. Report untested devices as unverified.

Use the [candidate procedures](SPEC-014.md) and [desktop and device checklist](RELEASE-012-QA.md). Record the exact package hash and device. Previous runs on 0.12.0 remain historical evidence.

- **Editor** · Check the native folder picker, actual screen-reader speech and Safari. Automated project and browser journeys are recorded in [MAV-146](engineering/tasks/MAV-146.md).
- **Controllers** · Test one physical device at a time. Windows recognized an Xbox 360 controller during this trial. Verify buttons, both sticks, analog triggers, simultaneous input and reconnect, then repeat separately on supported PlayStation hardware.
- **VR** · Test PICO 4 standalone, PICO streaming via SteamVR and Quest 3 separately. Windows reported PICO audio endpoints and an error on PicoStreamingMicrophone. That does not determine whether immersive tracking works. Record actual refresh rate, controller and hand availability, head movement, the five quality modes, menu changes, hover, pickup, release, teleport and recovery. Test Light 65%, Balanced 80%, Full 100% with FXAA, Sharp 125% with FXAA and Compatibility 100% direct on each device. Exit and re-enter after each selection. Also change quality from Town Hall without exiting. Save the [Town timing report](../examples/spatial/README.md#headset-run). Inspect failedPreset, failedPhase, readyMs, firstDrawMs and each changes entry. Hide the session for more than ten seconds, return and confirm tracking resumes. If frames stop while visible, check for a return to desktop after ten seconds and retry. Distinguish an interruption after successful draws from an entry with zero draws. A rejected session, zero drawn frames, fallback or wrong scale cannot pass the requested setting. Keep simulated stereo evidence separate.
- **Mobile and performance** · Verify real touch, rotation, save slots, background return and audio on mobile browsers. Repeat the [desktop workload](benchmarks/production-014.md) on additional hardware.
- **Desktop and tools** · The five Windows packages passed local embedded content probes. Verify Steam client installation and launch and the same character fixtures in Unity and Unreal. Separate platform acceptance remains open.

## Character import checks

The local 0.14.0 comparison kit is in `.artifacts/m146/portability185`. It contains private test data and stays out of Git and npm. The manifest SHA-256 is `4ca9c9627a9ad81f70d4c2974a51998e49be845a02270fd41b92a1129ad44e58`. It identifies the candidate, the six GLBs, the Blender references and the playback images. Keep a separate empty capture directory for each editor. The existing observed files in the kit came from Maverick.

1. Import both the dressed and Blender round-trip versions of Rowan, Amara and Ellis. Record editor, importer, version, units, axis conversion and any warnings. Confirm skinned meshes, 55 joints, the walk clip and 15 image resources per model. Compare named material assignments against the manifest and inspect skin, eyes, hair, fabric, trim and transparency against the reference pictures. Check the blink, jawOpen and smile targets. Record differences separately from joint errors.
2. Keep the model at the origin. Seek walk to frames 0, 12, 1, 7 and 0 at 24 fps, preserving root motion. Convert world joint positions to the source GLB axes in metres with Y up. For each model save a JSON array named like `rowan-dressed-observed.json`. Each sample contains numeric `seconds` and a `points` object mapping joint names to three numbers. Use the same names as the reference poses.
3. From the kit run `node check.mjs . PATH_TO_EDITOR_CAPTURE`. This checks fixture identity and all 55 positions at each seek with the same 2 mm tolerance used for the Blender comparison. Record repeatability, materials and appearance separately. Reimport the exported asset and repeat for round-trip claims.

Unity 6000.5.1f1 exited with code 198 before importing any asset. The editor reported no valid license for this session. Resume in a licensed session with an approved importer. Unreal Editor was unavailable in the checked installation locations. Neither platform has passed.

## Independent product checks

Maverick verifies compatibility in isolated consumers using the candidate archive. Keep both original projects on the published stable version until approval and release. Their dependency pins and adoption are never Maverick release gates. The Avatarium and Cinemo rows below belong to those teams after release. Platform tests remain separate.

| Owner or environment | Outstanding evidence |
| --- | --- |
| Avatarium | Open a clean host with the same package, compare live and reimported GLB poses and materials, exercise prefitted wardrobe changes and editor mode switches, verify rollback. |
| Cinemo | Load the same take in the real editor, compare synchronized views, overrides, skip, resumed capture and audio alignment. |
| Platform owners | Steam installation and launch, real Unity and Unreal import round trips, and any separate Ekonomiya adoption. |

Use [current local evidence](engineering/tasks/MAV-146.md) for 0.14.0. The [earlier checks](engineering/tasks/MAV-137.md) are historical.
