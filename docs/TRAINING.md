# Teaching Maverick 1.0.0 through game decisions

For developers, AI assistants and Cinemo instructors. Begin with the [first game](tutorial/01-quick-start.html). Each exercise asks the learner to make a choice, change one thing and check a visible result. The linked lessons and projects are starting points. The exercises describe changes for the learner to make.

[Feature decisions](AI-GUIDE.md#choose-a-feature-for-your-game) · [Exact imports](USAGE.md#choose-an-import) · [Project responsibilities](adr/0043-product-ownership.md) · [Playable examples](https://maverick.morvillestudios.com/examples.html)

## Choose a playable example

Each game has a **How Maverick powers this game** panel. Choose a feature to open its wiki lesson, or open the named source file to see how the game uses the package. Start a recording with the game visible, demonstrate an action, then return to the relevant code. All twelve examples are playable from the [demo gallery](tutorial/examples.html).

| Game | Starting action | What to explain |
| --- | --- | --- |
| [Signal Run](tutorial/signal-run/index.html) | Reach cue three with D, W and Space, then enter VR on a supported headset. | A single checkpoint survives the switch from keyboard to controller input and back. See [managed VR sessions](XR-SESSION.md). |
| [Lantern Isles](tutorial/islands/index.html) | Sail to a highlighted hex and undo the move. | Tiled map import, hex selection and changing water images without changing the route. |
| [Beacon Reach](tutorial/beacon/index.html) | Press 5, switch between graphics backends and rebuild the view. | Picking, upright panel labels, saved game state and a visible fallback when WebGPU is unavailable. |
| [Maverick Market](tutorial/market/index.html) | Start, walk to the store and collect supplies. | Grid navigation, managed UI, night lighting and persistent save slots. |
| [Dawn Relay](tutorial/mission/index.html) | Carry the core to the relay and follow the courier. | Physics, detours, model loading, crossing between islands and checkpoints. |
| [Sky Runner](tutorial/controller/index.html) | Jump through a ledge and collect a coin. | One-way contacts, input actions and pickup distance. |
| [Lantern Lake](tutorial/examples/basic/index.html) | Tap the sky, then move the moonlight slider. | Particles reflected in the lake and flat scenery combined with 3D lighting. |
| [Circus](tutorial/examples/circus/index.html) | Run and jump over a hazard. | The camera, moving scenery, animated states, landing and object reuse. |
| [Kung Fu](tutorial/examples/kungfu/index.html) | Punch from two different distances. | Animated hit regions, mirrored poses, impact audio and score persistence. |
| [Maverick Office](tutorial/office/index.html) | Approach Celia, face her and press Talk. | Character sight, actor animation, orbit controls and material styles. |
| [Town Square](tutorial/town/index.html) | Try weather, the parade and throwing the ball. | Particles, crowd movement, water, object picking, physics and headset input. |
| [After School](tutorial/cinema/index.html) | Add a local video reference and switch camera layouts. | Recorded video and live shots share a view. The muted reference plays independently and stays out of stills and test renders. |

## Beginner lessons

| Question to open with | Demonstrate | Ask the learner to prove |
| --- | --- | --- |
| Why does my score slide away? | In the [camera lesson](tutorial/05-camera2d.html), move the camera across a [sprite](tutorial/02-elements-and-sprites.html). Then put the score in the [screen interface](tutorial/10-canvas-ui.html). World objects move relative to the camera. Interface elements stay relative to the display. | Move in both directions and resize the window. The score stays readable and the sprite moves. |
| Should pausing destroy the level? | Use a [scene](tutorial/03-scenes.html) to group objects that start and stop together. Pause with a menu over the level. Use a [prefab](tutorial/04-prefabs-and-json.html), a reusable object definition, for repeated pickups within it. | Collect one pickup, pause and resume. The pickup stays collected. Restart the level and check the intended reset. |
| Why did one press cause two jumps? | Compare starting an action with holding it in [input controls](tutorial/08-input-controls.html). Map jump to a single press and movement to a held direction. In [Sky Runner](https://maverick.morvillestudios.com/controller/), show the difference between a short stick tilt and a button press. | Hold jump through landing, then release and press again. Verify each intentional press is consumed once. |
| Why does the player fall through a painted floor? | A picture supplies color. A collision shape supplies the solid boundary. Follow [collisions and physics](tutorial/09-collisions-and-physics.html) and compare the sprite edge with the contact surface. | Approach from above and from the side. Change the art without changing the collision rule. |
| Which cell did I click? | Begin with a [square tile map](tutorial/06-tilemaps.html). Compare an [isometric grid](tutorial/07-isometric-and-pathfinding.html) and the [hexagonal import recipe](engineering/TILES-019.md). The screen shape can change while the game still addresses a row and column. | Click opposite sides of an edge, then scroll the camera. The intended cells remain selectable. Freeze animated water and verify the path stays the same. |

## Intermediate lessons

| Question to open with | Demonstrate | Ask the learner to prove |
| --- | --- | --- |
| Why did the wrong coworker answer? | Start in [Office](https://maverick.morvillestudios.com/office/). Compare distance alone with the [facing and visibility checks](../examples/office3d/simulation.mjs). Use [dialogue and translation](tutorial/11-dialog-and-i18n.html) for the words shown after selection. | Turn away without moving. The same button must stop selecting the person behind the player. Change language without changing the selected target. |
| Should the effect do damage? | Use [particles](tutorial/13-lighting-and-particles.html) for sparks, [physics queries](MAVERICK-017.md#world-physics-and-camera) for a hit and [audio](tutorial/12-web-audio.html) for feedback. | Turn effects volume down and remove sparks. Confirm the same impact, damage and score. |
| Why does a saved game lose progress after an update? | Use [saved state](tutorial/14-save-system.html) for player facts and [asset versioning](tutorial/15-cache-busting-and-updates.html) to refresh changed art. Load the scene through the [loading lesson](tutorial/19-loading.html). | Save a collected item, update its artwork and reload. Verify the item remains collected. Break an asset path and show a useful retry. |
| Which setting helps a slow phone? | In Office, hold the camera fixed. Compare Balanced and Performance at High. Then keep the profile fixed and compare High with Medium. [Graphics and loading](engineering/QUALITY-019.md) explains why fewer pixels and fewer simultaneous loads solve different problems. | Record the device, backend, screen size, frame time and fine detail. Repeat a cold load separately. Avoid recommending a setting based on another device's measurements. |
| How can two people use the same model? | Use [actor preparation](engineering/ACTORS-019.md) to share the asset while choosing a different pose or clip for each actor. Avatarium supplies the rig, garment and animation. | Seek only the left actor. Check that the right actor continues playing. Compare with the same source clip before diagnosing a playback issue. |

## Advanced lessons

| Question to open with | Demonstrate | Ask the learner to prove |
| --- | --- | --- |
| What if a graphics device disappears? | Use the [graphics session example](MAVERICK-019.md#select-graphics-and-preserve-the-game). Keep inventory and position outside the view. Show a supported backend switch, then reuse those same facts in the replacement view. | Confirm the actual backend, restored score, visible actor and working pointer. Explain why a camera bank selects WebGL2. |
| Why can I see through a closed door for one frame? | Compare [loading scene data](engineering/STREAMING-019.md) with [visibility and depth queries](COMPETITOR-REVIEW-019.md#using-the-installed-package). A previous frame's hidden result can become stale after a camera cut. | Open the door, then cut to the other side. Check the first displayed frame. Keep a simple visible fallback while detail arrives. |
| When should lighting be baked? | Save static surface lighting with the [lightmap recipe](engineering/BAKE-019.md). Compare fixed walls with a moving character and a moving lamp. | Show what changes when the lamp moves. Identify which illumination must remain live and which surfaces need a new bake. |
| Is the camera playing a movie or drawing a world? | Compare [Camera Study](https://maverick.morvillestudios.com/cinema/) with [video playback](COMPETITOR-REVIEW-019.md#using-the-installed-package). A camera bank renders a world from several views. A video displays recorded frames. | Change the viewpoint. A live scene reveals new geometry. A movie retains the original shot. Seek twice to check timing. |
| Can two players claim the same reward? | In [shared play](REPLICATION-017.md), send competing pickup requests and reconnect one player. The authoritative simulation resolves the winner and sends the resulting state. | Both clients should agree on the owner. Replaying a request must not create a second reward. |
| What can a desktop headset preview prove? | Follow the [headset inspection guide](MAVERICK-019.md#inspect-a-headset-session). Show both views, entry, input and exit. Label any simulated footage. | Check desktop recovery separately. Reserve physical comfort, controller reach and text legibility for the [device test](EXTERNAL-TESTING.md). |

## Worked lesson for Cinemo and AI assistants

**How does Office decide whom to talk to?** Use a fixed camera and Celia, the stationary guide. For an exact comparison, prepare two copies of the same simulation state with different player headings.

1. Show the character facing the coworker. Press Talk. Keep the player, target and resulting dialogue visible.
2. Close the dialogue and load the second heading at the same position. Press Talk again. Pause before revealing the result and ask the viewer to predict it.
3. Explain the decision in order. The game receives an action, checks distance, checks whether the target is in front and tests for obstructions. The selected coworker faces the player. The game chooses the line.
4. Show the [actual game code](../examples/office3d/simulation.mjs) next to the observed result. Identify the imported engine queries and the game's own policy. For a coding exercise, vary only the allowed angle and repeat both cases.
5. End with a transfer task. Apply the same selection rule to a door and explain why a floor pickup might intentionally need only contact.

For each recording include the exact installed version, demo or fixture, controls, camera and graphics settings, expected result and observed result. Describe the action aloud and caption the input. Use labels in addition to color. Keep proposed exercises distinct from verified behavior. Cinemo chooses the shot list, narration, edits and output. Use the [engine evidence](benchmarks/evidence-019.md) for measured claims.

For an AI-assisted lesson, ask the assistant to identify the installed public API, show the smallest example, state the alternative and its tradeoff, then demonstrate one success and one failure case. If the API is absent from the installed version, report that before proposing a replacement.
