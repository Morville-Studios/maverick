# Town Square gameplay regression results

These checks use the Maverick 1.1.0 candidate and Celia Leung v21. See [visual acceptance](portrait11.md#gameplay-comparison) for the open review and [asset requirements](avatarium-celia-review.md) for the next export.

## Review the corrected views

The desktop run used WebGL2, realistic shading, manual settings, three walkers, four samples and a 1337 × 752 view. Start on the first pad. Enable Follow, select Celia at zero and advance in 32 ms increments through 2048 ms, then 80 ms increments. For the second greeting select Celia at 7248 ms. Turn Follow off for group views. Toggle portrait preview at a fixed simulation time and repeat if a model switch occurs between draws.

All 28 pairs used matching detail within each pair. After the route fixes, central 120 × 160 RGB crops at (618,354) matched the preceding build for all 42 comparable follow-camera frames. A wider 280 × 300 crop at (528,226) matched in 41 frames. The relocated basketball support changed the background in the 6.368 second turn.

### Selecting a walker during a model change

When a new detail tier became ready between draws, the old actor disappeared from hit testing while its image was still onscreen. Town now holds an additional reference to the displayed asset through `CastLibrary3D.acquire` and releases it after the next draw. This shares the existing parsed asset and requires no second download.

The `--portal --detail` browser test clicks Celia on the first switch to rts before the next animation frame. Before the fix the instruction remained onscreen. After the fix Celia responded with “Hello!”. The three Performance and Quality cycles returned to one entry and one reference, with no repeated model downloads and no reservation above the 40 MiB overlap limit.

## Correction and verification

### V11-01 · Hair edges on desktop

Town used the presence of WebXR to choose a headset drawing buffer. On desktop Edge, WebXR was present but immersive VR was unavailable. This disabled antialiasing even on High resolution. Town now checks immersive support once before creating the viewport. A negative answer uses Maverick's default desktop antialiasing. A positive answer or a probe taking more than 500 ms preserves the existing headset buffer. The actual support result still controls Enter VR. Headset layer settings remain independent.

Inspect the original Celia v21 greeting at 128 ms intervals from 0 to 1.024 seconds. Both desktop runs used WebGL2, three walkers, realistic shading, manual settings at 100% and the same 1007 × 431 canvas in a 1024 × 692 window. Edge reported zero samples before and four after. Another run rendered the same views at 2014 × 862 with four samples. Each 2 × 2 block of that reference was averaged in screenshot RGB for comparison.

Across all nine samples, mean absolute RGB channel error against that reference fell from 7.25 to 3.31 out of 255. Both windows improved in every sample. The windows start at (405,260) and (548,260) in the browser screenshot and measure 36 × 136 and 33 × 136 pixels respectively. These windows include the silhouette and nearby fountain. They measure local image error, not strand count or temporal stability. The foreground strand and outside edges look less jagged. Retest with authored maps. The same desktop setting can increase GPU and framebuffer costs. No device performance claim follows from these captures.

### V11-02 · Missing shade under the basket

Town enabled the sun's shadow map but omitted the basketball structure from the casters. The post, backboard and rim now cast shadows in ordinary play when shadows are on. The two painted rectangles share the board's silhouette. The three additional shadow draws stay out of fixed headset trials.

To reproduce, use the desktop starting pad with three walkers, follow enabled, realistic shading, manual graphics, shadows on and the Balanced portrait preview. Wait for Celia v21 gameplay detail. In the WebGL2 replay at 1024 × 692, advance in 80 ms simulation steps from zero. Select Celia at 4.32, 7.28 and 10.24 seconds, drawing again without advancing time after each selection. Compare one step after each greeting.

Mean RGB channel value on a 0–255 scale, before → after, in 12 × 12 windows at the indicated screenshot coordinates. No channel reached 255 in these windows.

| Time | Cheek (479,333) | Neck (479,397) | Shoulder (572,441) |
| --- | --- | --- | --- |
| 4.40 s | 137.33 → 137.33 | 120.64 → 120.64 | 170.02 → 146.76 |
| 7.36 s | 140.28 → 107.39 | 118.84 → 111.14 | 165.40 → 107.20 |
| 10.32 s | 138.84 → 138.84 | 117.97 → 117.97 | 161.18 → 155.84 |

The cheek and neck darken together under the backboard and retain their earlier values outside it. Shoulder shade starts earlier and ends later. This isolates an environmental lighting error in play.

### V11-03 · A greeting stopped the facial clip

Town Square used the paused walking clock for idle playback while a walker waved or waited. The arm offsets moved, but Celia's authored eyelids and breathing stayed at a single sample. The demo now uses elapsed simulation time for idle playback and retains the route clock for walking. Pausing the simulation still pauses both. The [Town regression](../../examples/spatial/town/model.test.js) covers a repeated greeting, queue, pause and resuming the route.

The playback check used the installed 1.1.0 archive from MAV-157, WebGL2, a 1024 × 692 desktop viewport, original Celia v21, manual graphics, realistic shading, three walkers and the follow camera. Start at the first pad, select Celia at time zero, then advance 64 steps of 32 ms. In both runs Celia waved throughout the 2.048-second interval. The 67 × 21 pixel eye region at (467,312) had one unique RGBA image before and 65 after. At 512 ms the corrected clip closed the lids. The original remained open. The eye-region hash count measures change, not blink quality.

### V11-03 · Authored mouth movement

The 1.1.0 installed renderer played these Avatarium clips at 24 samples per second on WebGL2 and WebGPU. The check reads each mesh's original GLB animation times and weights, interpolates them independently and compares them with the current playback geometry. At whole seconds and the last sample it also compares every deformed vertex position across backends. The jaw moved in all three cases.

| Export and clip | Frames per backend | Weights per backend | Mesh poses compared across backends |
| --- | ---: | ---: | ---: |
| Celia v21 · face_alphabet | 313 | 17,528 | 70 |
| Maya preview · face_line0 | 93 | 1,209 | 20 |
| Benjamin preview · quietSpeech | 96 | 1,632 | 25 |

All 115 pose comparisons matched exactly. Maximum absolute weight error was below 0.00000003. Run `node packages/render3d/test/browser.mjs --render-suite=speech11` for Celia. To repeat on a private Performance 1.0.0-rc.1 preview, set `MAVERICK_SPEECH_FIXTURE` to the absolute path of Maya.glb or benjamin.glb for that process. Set `MAVERICK_RENDERER_DIST` to the installed package's dist/render3d directory. The probe requires both backends and uncompressed linear float tracks.

A separate Celia dialogue performance is needed to evaluate speech contact and gaze.

### V11-04 and V11-05 · Hover and spacing

Select Celia to wave at 0, 2, 4 and 6 seconds in desktop follow mode. The earlier build lets a walker pass through her while her walk clock is paused. Town now asks the package's `steerCrowd3D` to reserve movement. A walker who cannot move forward along the single-file ring waits in idle. Changing population spaces the formation around Celia. The camera does not hide walkers.

The [movement regression](../../examples/spatial/town/model.test.js) repeated greetings for 12 seconds with 3, 6 and 9 walkers at 12.5, 30, 60 and 72 simulation steps per second. In the baseline at eee2b5a, 3,520 of 6,282 sampled steps had at least one pair closer than 0.8 m. After the fix, zero did. Minimum centre spacing was 0.8109 m. This is a ground-plane test. It cannot rule out individual hand or garment contacts. The browser replay used fixed 80 ms steps at 1024 × 692.

Before the change, hovering replaced the shirt with yellow. After the fix the ground marker turns yellow while the authored top remains unchanged. The regression checks actor focus and the absence of a top override. Follow changes only the desktop camera, leaving head tracking, fixed trials, the parade and the board in control when active. Disable follow to restore the previous view.

Ran the spatial build audit, browser exports and gallery sync, followed by `node examples/spatial/browser.mjs --portal --detail` and `node examples/spatial/browser.mjs --portal --stereo --town-only`. Hover, three profile cycles, original-only loading, six simulated headset settings and recovery passed. The Town, audit, gameplay and guide suites passed 34 tests. Physical headset testing remains separate.

### V11-05 · Follow camera obstruction

At 16.32 seconds the Town Hall sign filled almost the entire view. The camera passed behind the panel as Celia walked around the fountain. Move the sign and its post beyond the camera's maximum Z position and scale the panel for the shorter distance from the starting pad. The route, camera framing, model and shadow settings stay unchanged.

Reproduce in Town Square with three walkers, default graphics, adaptive Celia, WebGL2 and the follow camera enabled from time zero. Keep the pointer outside the scene. Compare 45 frames from 14.96 to 18.48 seconds at 80 ms simulation intervals in a 1024 × 692 browser. Frame 204 shows the obstruction. A 100 × 100 window at (454,272) contained more than 10% sign yellow in 14 frames before the fix and zero after (8-bit R > 224, 150 < G < 206, B < 100). This colour count can miss the post and lettering. The browser test also checks the bounds of both objects against the entire orbit and clicks the sign to open Town Hall.

### V11-05 · Isolating Town detail changes

Use the installed 1.1.0 candidate, Realistic WebGL2, adaptive Celia, fixed camera, 1600 × 948 capture, follow and portrait preview off. In the QA browser advance the simulation by 80 ms per step, allowing 340 ms of wall time every third step for asynchronous loading. When the tier label changes, save the previous displayed frame and draw once more at the same simulation time. These deliberately paused captures cannot measure real-time pacing.

| Pad | Walkers | Time in seconds | Observed change |
| --- | ---: | --- | --- |
| Start | 3 | 0, 4.32, 15.12 | Initial upgrade, retreat to crowd, return to gameplay behind the sign |
| West (pad 1) | 3 | 0, 1.68, 10.32 | Initial upgrade, retreat to crowd, return to gameplay |
| West (pad 1) | 6 | 0, 1.68, 10.32 | Same sequence with extra walkers |
| West (pad 1) | 9 | 18.96 | After increasing from six to nine, gameplay changed to rts within budget |

All 762 sampled steps submitted draws. In all ten pairs the projected interaction point, picked actor ID (local0), draw count and walker count stayed the same across the swap. At 10.32 seconds the west view with three walkers shows Celia head to foot. In the 384 px square around her, mean absolute RGB change was 0.24/255 and 664 pixels changed by more than 12 in at least one channel. Her silhouette and ground shadow remained visible. The sign, crate and other walkers obscure parts of other pairs, especially the nine-walker switch. A low difference in an obscured crop cannot certify continuity.

Only Celia changes detail. The demo conservatively budgets her triangle count times the walker count. At nine walkers the crowd tier would cost 379,638 against 360,000, while rts costs 324,918. West-pad draws stayed at 1,037 with three walkers, 1,559 with six and 2,081 with nine at the sampled switches. Choosing cheaper geometry alone did not cut submissions. These are fixed-view observations of moving walkers.

### V11-05 · Moving camera and XR entry

Reproduce with the Town QA build, the installed 1.1.0 candidate and the browser test's simulated headset in normal play. Choose Compatibility at 100%, Realistic WebGL2, three walkers and no controllers. Keep both 1337 × 752 eyes, 64 mm apart, with vertical projection scale 1.55. On pad zero, sample at t = 0 through 6 seconds inclusive in 1/24 second steps. Move the viewer at world X = 3.7 m, height 1.55 m and Z = 8.45 − 2.775 × (1 − cos(πt/3)) m. Turn horizontally toward Celia's position on the route. Read the left eye after each frame. The initial X = 0.2 m trial obscured the retreat behind the ball. Preserve that trial separately.

1. **Unnecessary switches on entry.** The first east run loaded gameplay detail at frame 5, dropped it at 9, then changed at 41 and 112. With the reference space held after the first desktop draw, the browser requested gameplay before receiving any tracked view. Cancel pending choices on entry and exit while retaining the active model. The isolated retest changed only at frames 41 and 107. All 136 frames using the same tier as before had byte-identical PNGs. Loading uses wall time, so exact switch frames can vary. The regression check in `--portal --stereo --town-only` requires only the initial crowd GLB during held entry.
2. **Scenery intersecting walkers.** The crate crossed the walking circle. The basket support encroached on the 0.4 m walker radius. Move both clear of the circle and keep the support collider aligned. The first crate relocation blocked selection of the west pad. The final location restores teleportation. The basket centre, scoring plane and walker radius are unchanged. The model tests check clearance, ball deflection at the new support and passage through its old location.

The final run captured 145 frames. The two changes occurred at frames 44 (1.833 s) and 112 (4.667 s). Celia remained visible across both sampled changes. The ball obscures part of her lower body on approach. The review cannot exclude small shadow changes behind foreground objects. Physical headset qualification and owner review remain open.
