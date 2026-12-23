# Engine and IDE separation evidence

[Scope](../SPEC-016.md) · [Ownership](../adr/0057-independent-ide.md) · [Migration](../MAVERICK-016.md) · [Task](tasks/MAV-148.md)

## Inventory and recovery

The pre-separation engine revision was `2a3bd5b5bff1084a1f3d55098e965a73ed50f3dc`. The local inventory recorded SHA-256 checksums for 1,561 files including the approved planning documents. The [IDE source map](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/source-map.json) maps 319 original paths and lists 22 relevant source commits. A path-filtered patch archive from a disposable local clone covers all 22 recorded revisions including the visual guides. History remains in Maverick. No original commits were rewritten. The map records provenance and replacements rather than creating synthetic IDE commits. Preserve the MIT license and fixture credits.

| Original area | Disposition | Consumer and verification |
|---|---|---|
| src, packages/render3d and packages/physics-contract | Keep the engine and all 14 public entry points. Preserve playback and inspection hooks. | Clean imports, worker, renderer, physics and browser tests |
| packages/create-maverick | Keep CLI, project schema readers, operations, shell commands and offline validator generation. Keep the Room entry and read-only model serving in game tools. | CLI tests, wizard parity, generated games and exports |
| tools/editor, tutorial editor, Management editor, CLI template editor | Consolidate the four copies into IDE tools/editor. All pilots use one Play module. The separate server mounts the editor without adding files to the game. | Game pilots, service tests and Studio checks |
| Editor-specific QA scripts, service tests and wizard | Transfer with the IDE. The engine retains game-only matrix and camera checks. | IDE CI and [Studio checks](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/engineering/STUDIO-CHECKS.md) |
| Game examples and assets | Keep playable examples in the engine. Use disposable source fixtures in the IDE. Exclude engine bundles and generated build products from IDE fixtures. | Compare exported file checksums with the pre-separation portal |
| Delivery and guidance | Engine CI checks the headless validator and installed game. Patch stamping updates manifests and CLI pins. Studio journeys belong to IDE CI. Retain historical specifications, link redirects and headless setup instructions. | Release rehearsal and independent repository tests |

The extraction kept the source Studio URLs and tooling layout to preserve relative imports. Shared files were compared before consolidation. The template supplies the checked service and full Studio set. Hosted-only imports now resolve the public package. Original documentation and local project files remain recoverable at the source revision. A scratch rollback rehearsal restored 383 original files from the migration snapshot with matching checksums. Revert a defective change through normal review using the source revision, associated lockfiles and project backups. Never overwrite downstream games.

## Local verification

Windows, Node 22.12.0, Edge 159 and offline npm installs. The pre-removal archive contained 162 files, 516160 bytes. Its local integrity was `sha512-k4U422DtcIZ5HFVH0H7m/UchiuieV0YvOV4JfJap3DKISlTy0E8avmDD4ypyEDQE8OSSQR8ShohdbMsI59qFbw==`. All 14 export mappings and 72 current declarations matched the local 0.15.0 archive. That older build also contained a stale studio-morphs module without a source file or public export. The clean build excludes it. The independent IDE installed that exact archive. This identifies local evidence only.

- Engine candidate. Clean installs, typecheck, build, 180 core tests, 42 game tests, 40 CLI tests, 204 renderer tests and 45 physics tests. Physics and renderer consumers, licenses, Circus parity and 38 release, runtime packet and game fixture checks passed.
- Package. `npm run verify:npm -- --local-only` compared the dry run to the real archive, resolved all exports, checked ESM, CommonJS and types, ran isolated consumer cases and built games with no editor. The negative controls reject an IDE import, bundled dependency or service request. An invalid object reference failed validation, then the corrected game generated, tested, built and drew frames. The 3D starter loaded room.json. The only runtime dependency was Three.js.
- Demos. The exported Circus, Kung Fu, Office, Town Square and cinematic study files matched all 79 originals byte for byte. Management built separately. The import isolation checks covered sprite, isometric, 3D, mixed, simulated XR and legacy game builds. The physics worker loaded 14 modules without Three.js.
- IDE. Independent install, 70 unit checks, five authoring journeys, 14 CLI reference comparisons, ten Studio browser checks, three existing game pilots and Room Studio. The pilots saved, reopened, inspected a paused frame, stepped, resumed, exported and played web output. The independent project uncovered an ES2020 fixture incompatibility. A Room Studio dependency reload also invalidated live camera state. Both were fixed and retested.

The simulated headset timed out on the second quality setting under forced SwiftShader. In PowerShell set `$env:MAVERICK_TEST_GPU = "1"` to use the browser’s default graphics driver and run `npm --prefix examples/spatial run test:portal`. All five simulated quality settings, controller and hand interactions, tracking loss, setup timeout and permission denial passed with unchanged assertions. The portal also passed launch recovery, Office, cinematic camera, UHD and frame output checks. This setting affects the browser test launcher only.

## Final check after separation

The 319 original paths moved into local backup after the independent checks. All 359 IDE files matched the verified transfer. The final engine passed headless synchronization, typechecks, builds, engine and CLI tests, renderer and physics tests and consumers, licensing, release and input checks, Management build and Circus parity. The locally packed archive matched the pre-removal integrity above. The installed game checks, five browser exports, combined portal and simulated stereo run passed. All 79 file hashes matched again. The separate IDE repeated its three game pilots and Room Studio using its own copy of the archive.

The master workflow requires CI before release preparation. Local release tests covered version selection and package boundaries. The IDE uses an exact 0.16.0 dependency. Its registry metadata can be resolved after publication. IDE documentation links assume the planned Morville-Studios/maverick-ide remote.

## Pre-commit review

Separate temporary directories contained only files eligible for Git and fresh installs. Engine type checking, build, tests, renderer checks and local archive verification passed. The IDE installed the candidate from its own directory. Management, Circus and Kung Fu passed with one Play module, including breakpoints and web exports. Wizard and Code Studio browser checks passed. The IDE suite now has 71 tests including startup without a game. The CLI and wizard agree on nested preview settings. A generated game served its JavaScript from `/games/wizard-parity/`.

External devices and operator checks remain [separate](../EXTERNAL-TESTING.md). No downstream application upgrade, hosted workflow run or npm publication is part of this local verification.
