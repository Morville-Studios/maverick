# Try Maverick 1.3.0 in five examples

Open **How Maverick powers this game** on each page for the lesson and the source file. These links target the public gallery once the candidate ships. For local checks use the same paths from the rebuilt gallery.

| Example | Try this | Watch for |
| --- | --- | --- |
| [Town Square](https://maverick.morvillestudios.com/town/#engine-guide) | Open Town Hall with M, choose rain, then snow. Approach Celia and check the model detail under VR controls & fit. In a supported headset, enter VR and end the session. | The weather changes in place. Distance controls the detail tier when adaptive models are active. The flat view resumes and offers Enter VR again. |
| [Office](https://maverick.morvillestudios.com/office/#engine-guide) | Select Realistic, zoom near Celia and toggle Portrait lighting. Compare Shadows on and off at her feet. Press V and walk. Enable Live monitor and approach the front right desk. | Skin highlights change while her hair retains the supplied texture. The floor receives shadows. The player’s braid follows movement. The desk screen shows the overhead view while the timing game stays on a separate screen. |
| [Practice Room](https://maverick.morvillestudios.com/office/?room=1#engine-guide) | Choose Try Room checkpoints in Office. Move the left character, choose Save position, walk away and choose Restore. | Two actors share one model. The patrol, player and spinning beacon resume together at the saved update. This checkpoint lasts for the page session. |
| [Signal Run](https://maverick.morvillestudios.com/signal-run/#engine-guide) | Change Graphics → Shading before entry. Follow D, W and Space, releasing each. Enter VR, follow a cue with the stick or trigger and exit using the controller menu. | Compare the outlines in the selected look. The third cue establishes a checkpoint. The flat view resumes without a page reload. |
| [Controller Playground](https://maverick.morvillestudios.com/controller/#engine-guide) | Select Record new run, move right and jump through a ledge. Choose Replay. Release the controls. | The same inputs drive the platform physics again. Recording starts a fresh run and captures up to 600 updates at 60 per second. Replay returns to live control at the end. The device report remains live throughout. |

## Choosing an engine API

- Use the [camera bank](CAMERA-FEEDS-13.md) for the same world seen from another camera. Office requests one 256 × 144 feed on demand. Use a canvas screen for interactive 2D artwork. The Office timing game uses this path.
- Use [portrait controls](benchmarks/portrait13.md) only with matching material roles. The demo’s Celia export has a hair color texture. It cannot demonstrate coverage or flow filtering without the authored maps. The moving accessory uses `Wearable3D` independently.
- Use [Room snapshots](ROOM-SNAPSHOTS.md) to restore the simulation. Practice Room uses the existing flat `starterRoom` and one Rowan asset. The painted terrain and traffic checks run in the linked automated tests.
- Use [resolved input replay](HANDOFF-120.md) to repeat game actions. The playground records keyboard and pad actions with `captureInputFrame` and `FixedReplay`, retaining both analog triggers and the selected stick pairs. The ordinary game update runs `KinematicBody.step` for live and replayed actions. Use `Game.beginReplay` for controlled stepping in a paused scenario debugger.
- Use [XR session management](engineering/tasks/MAV-160.md) for entry and recovery. Town supports teleportation. Signal Run uses a stationary spectator camera. Physical headset clarity, comfort and delivery timing require separate checks.
