# Maverick Office

An interactive 3D office demonstration driven by Maverick's `Game` fixed-step loop and its shared Three.js viewport. One Avatarium character is controlled by the player; four colleagues walk independently and Celia Leung stands beside a desk. The office has four desks, computers, phones, chairs, a printer, windows and a plant. The gold square on the first desk monitor is a playable target. Click it to increase the hit counter.

Choose **Graphics → Shading** to switch between **Realistic**, **Cel** and **Anime**. Maximize with the square button. In fullscreen, open **Maverick** to adjust settings or choose **Windowed**.

After preparing the builds below, start the portal from the repository root.

```powershell
npm run dev
```

Open <http://127.0.0.1:5173/examples> and select **Maverick Office**, or visit <http://127.0.0.1:5173/office> directly. The demo uses Rowan and Amara from docs/tutorial/office and Celia Leung v21 from docs/tutorial/models.

```powershell
npm ci
npm run build
```

Click the office to focus it, then use the arrow keys or WASD to move relative to the camera. Hold Shift while moving to run and press Space to jump. Scroll the mouse wheel to zoom and hold the right mouse button while dragging to rotate the camera. The gold marker identifies the player. On a touch device, hold the direction buttons. Release a button to stop. The renderer's standalone server (`node server.mjs` from `packages/render3d`) also serves the demo at <http://127.0.0.1:8123/office>.

Face a coworker within 1.5 metres and press **A / Cross**, **Enter**, or tap the character. Talk shows the closest coworker within 45 degrees of the hero’s forward direction on either side. Furniture and intervening people block the interaction. Both participants face each other while talking. Roaming coworkers also pause to chat with one another. The four roaming coworkers have different heights, hair and outfits chosen on each visit from variations of two models. They tell random work jokes. Press **B / Circle** or **Backspace** to leave a conversation.

Find **Celia Leung** under the gold **!**. Talk to her, then press **A / Cross** or **Enter** again to open the monitor. Press it when the gold square crosses the white line, or tap the square to score. **B / Circle** or **Esc** returns to the room. **Menu / Options** pauses. Press **A** in the pause menu for voice settings. Speech depends on browser support.

Open [/office?flat](http://127.0.0.1:5173/office?flat) for the same menu and target interaction in a 2D-only view. Both modes require WebGL2. One Maverick fixed-step loop drives the scenes. The HUD and the playable screen use the same Three.js renderer as the room. The monitor is rendered to a texture and picked through mesh UVs.

The three character GLBs are bundled Avatarium exports. Celia retains the cinematic mesh and original material colors. See [the fixture notes](../../tools/benchmarks/3d-0/README.md) for asset provenance and the renderer's [GLB profile](../../packages/render3d/README.md#glb-ownership-and-sampling). The player and colleagues use Maverick's 3D character controller against room, furniture and character boxes. Colleagues choose office destinations and use grid pathfinding, collision and replanning to navigate around furniture and occupied spaces. This is flat-ground navigation, not a general 3D navmesh or rigid-body simulation.

From the repository root, verify the deterministic movement and browser journey:

```powershell
node --test examples/office3d/simulation.test.mjs
node examples/office3d/browser.test.mjs
```

The browser check uses Edge on Windows by default. Set `EDGE` to another Chromium executable or `MAVERICK_ROOT` to the checkout when running it from a copied example. `OFFICE_SCREENSHOT` optionally chooses where to write the captured image.

## Startup

The HTML shell shows the Maverick mark during module loading. LoadingSession prepares Rowan, Amara and Celia concurrently, verifies animation clips and submits the first room frame under the cover. Controls and simulation start after the assets are ready and the five-second intro is complete. Retry keeps already prepared characters. The flat test scene skips all three GLBs. Closing the demo releases the assets and viewport.

The Office export in examples/spatial/build.mjs uses the [installed engine package](../spatial/README.md) for loading, preparation and camera looks. Regenerate with the spatial export audit and portal sync whenever either module changes. The browser test injects a single Amara failure, clicks Retry and verifies that only Amara was requested twice before checking movement and the UI.

Use the D-pad to walk or tilt the left stick farther to run. Move the right stick left or right to orbit the moving hero, up to zoom in and down to zoom out. X / Square jumps.
