# Browser game comparison after the first 0.18.0 audit

The starting archive was @morvillestudios/maverick 0.18.0 (720381 bytes). The [original 111 findings](ENGINE-GAPS-018.md) retain their IDs, 104 active criteria, thresholds and seven exclusions. This review adds five browser gameplay outcomes. It also reopens defects under existing IDs. Published manuals establish feature availability. They supply no matched performance scores. P13 remains parked, and native deployment, product editors and physical device certification remain outside this work.

## Additional browser requirements

| ID | Rival references | Maverick at review | Required local proof |
|---|---|---|---|
| G112 | [Unity circles](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics2D.CircleCast.html) and [boxes](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics2D.BoxCast.html), [Godot ShapeCast2D](https://docs.godotengine.org/en/stable/classes/class_shapecast2d.html), [Unreal traces](https://dev.epicgames.com/documentation/en-us/unreal-engine/traces-in-unreal-engine---overview) | Box raycasts and discrete 2D shape tests leave a gap for moving colliders. Unreal traces are a 3D analogy. | Sweep a circle, rotated box, polygon or segment along a straight path against a fixed target. Verify first impact within 1e-6 of analytic examples, initial overlap, tangency, thin obstacles, concavity, filtering, end contact, misses and no mutation. |
| G113 | [Unity timeScale](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Time-timeScale.html), [Godot time_scale](https://docs.godotengine.org/en/stable/classes/class_engine.html#class-engine-property-time-scale), [Unreal time dilation](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Utilities/Time/SetGlobalTimeDilation) | The game loop can pause but has no global speed control. | At 60 Hz, 120 frames at 0, 0.5, 1 and 2 times speed give 0, 60, 120 and 240 fixed updates. Keep draws and FPS on real time, five-step cap, pause and debugger stepping. Reject negative and nonfinite rates. |
| G114 | [Unity local joining](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.14/manual/PlayerInputManager.html), [Godot device events](https://docs.godotengine.org/en/stable/classes/class_input.html#class-input-signal-joy-connection-changed) | Per-index gamepad reads lack player assignment. | Four simulated pads, sparse indices, one player per pad, rising-edge join, capacity limit, disconnect, leave and reassignment without stale input. |
| G115 | [Unreal input contexts](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine) | Profile replacement and scene dispatch lack prioritized bindings. | Layer menu and vehicle controls over gameplay. Verify priority, shared controls, unaffected actions, held keys and out-of-order removal. |
| G116 | [Unity screen projection](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Camera.WorldToScreenPoint.html), [Godot Camera3D](https://docs.godotengine.org/en/stable/classes/class_camera3d.html#class-camera3d-method-unproject-position), [Unreal projection](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Camera/ProjectWorldtoScreen) | Office computes projection by hand. | Public perspective and orthographic projections and picking rays agree within 1e-6 across view offsets, zoom, rotation and vertical views. Reject points behind the camera. Use in Office. |

## Defects in existing criteria

Recheck G001 when a sleeping body's floor is removed, G009 for stacked surface impact order, G044 for walkability on each edit, G048 for partially keyed animation clips, G061 and G062 for vertical sound and cover, G066 for stale registration handles, G071 for rejected checkpoint recovery, G083 for delayed pointer lock and G110 for a projection change on the first frame. Keep G051 open until all four [unchanged budgets](benchmarks/full-detail-018.md) pass.

## Compatibility and verification

Maverick owns all five generic features. Use the public root and spatial package entries. Add no dependencies or services. Defaults stay unchanged. Restore the previous engine and game together to roll back. Test headless fixtures, the packed archive, and affected browser demos. Check each acceptance condition independently of the documentation.

## Verification results

The [candidate guide](MAVERICK-018.md#gameplay-and-camera-controls) describes the public calls. Tests ran against the local npm archive installed under the package name. The [installed runtime runner](../tools/qa/installed-runtime018.mjs) copies the tests into its consumer and resolves these features through public package exports.

| ID | Result and evidence |
|---|---|
| G112 | [2D sweeps](../test/shape-cast.test.ts) passed for circles, rotated rectangles, polygons and segments. Fixed orientation only. |
| G113 | [Clock tests](../test/loop-and-input.test.ts) passed for four speeds, pause, single stepping and invalid rates. |
| G114, G115 | [Synthetic controller and binding tests](../test/input-contexts.test.ts) passed. Device certification stays separate. |
| G116 | [Projection tests](../packages/render3d/test/camera-screen.test.mjs) passed against Three.js. Office uses the same camera for Celia and her marker. |
| G009 | [Swept surface tests](../packages/render3d/test/surface-sweep.test.mjs) passed for the first obstacle in either order. A moving shape uses a fixed orientation during the sweep. |
| G044 | [Terrain tests](../packages/render3d/test/terrain-runtime.test.mjs) passed with rotated meshes, two ray probes per collider and actual walkable points for each cell after each edit and reload. |
| G048, G061, G062 | [Masked pose blending](../packages/render3d/test/motion-runtime.test.mjs) and [vertical obstruction tests](../packages/render3d/test/navigation-runtime.test.mjs) passed. |
| G066, G071 | [Stale registrations](../test/gameplay018.test.ts) and [invalid reconnect checkpoints](../test/network018.test.ts) passed without disturbing newer state. |
| G001 | [Sleeping bodies](../test/runtime2d-018.test.ts) wake when support is removed. The packed physics tests passed. |
| G083 | [Pointer lock](../tools/qa/browser-controls018.mjs) passed in the browser, including delayed grants, blur and disposal. |
| G110 | [Camera tests](../packages/render3d/test/camera-director.test.mjs) passed for switching projection on the first frame. |
| G051 | [Passed locally](benchmarks/full-detail-018.md#local-shape-cache). All four full-detail cases passed p95 and p99 with unchanged geometry and 72 image hashes. |
