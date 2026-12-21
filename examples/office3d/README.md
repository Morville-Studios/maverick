# Maverick Office

An interactive 3D office demonstration driven by Maverick's `Game` fixed-step loop and the optional `@morvillestudios/maverick-render3d` viewport. One Avatarium character is controlled by the player; four colleagues walk independently. The office has four desks, computers, phones, chairs, a printer, windows and a plant. The gold square on the first desk monitor is a playable target. Click it to increase the hit counter.

From the Maverick repository root, install dependencies and start the portal:

```powershell
npm install
npm run dev
```

Open <http://127.0.0.1:5173/examples> and select **Maverick Office**, or visit <http://127.0.0.1:5173/office> directly. On a fresh checkout, first prepare the local Avatarium character fixtures and build the engine and renderer:

```powershell
npm run build
node tools/benchmarks/3d-0/fixtures.mjs D:/adoni/repos/modeler
Set-Location packages/render3d
npm ci --ignore-scripts
npm run build
```

Regenerate the fixtures if they do not include the idle, walk, run and jump clips. The fixture command reads the local Avatarium checkout and writes generated GLBs only under Maverick's benchmark data directory. Its jump clip omits baked vertical hip travel because the controller moves the character vertically.

Click the office to focus it, then use the arrow keys or WASD to move relative to the camera. Hold Shift while moving to run and press Space to jump. Scroll the mouse wheel to zoom and hold the right mouse button while dragging to rotate the camera. The gold marker identifies the player. On a touch device, hold the direction buttons. Release a button to stop. The renderer's standalone server (`node server.mjs` from `packages/render3d`) also serves the demo at <http://127.0.0.1:8123/office>.

Press **Enter** or tap **Talk** for a voiced portrait. Press **Escape** during dialogue to pause, **Enter** to open settings and **Enter** again to toggle browser speech. Back out with **Escape** twice and the portrait resumes. Close dialogue with **Enter**. Gamepad A confirms, B or Start backs out or pauses, and the directional pad moves. Speech availability depends on the browser and installed voices.

Open [/office?flat](http://127.0.0.1:5173/office?flat) for the same menu and target interaction in a 2D-only view. Both modes require WebGL2. One Maverick fixed-step loop drives the scenes. The HUD and the playable screen use the same Three.js renderer as the room. The monitor is rendered to a texture and picked through mesh UVs.

The character GLBs are generated locally from the trusted Avatarium checkout and are not included in this example. See [the fixture notes](../../tools/benchmarks/3d-0/README.md) for asset provenance and the renderer's [GLB profile](../../packages/render3d/README.md#glb-ownership-and-sampling). The player and colleagues use Maverick's 3D character controller against room, furniture and character boxes. Colleagues choose office destinations and use grid pathfinding, collision and replanning to navigate around furniture and occupied spaces. This is flat-ground navigation, not a general 3D navmesh or rigid-body simulation.

From the repository root, verify the deterministic movement and browser journey:

```powershell
node --test examples/office3d/simulation.test.mjs
node examples/office3d/browser.test.mjs
```

The browser check uses Edge on Windows by default. Set `EDGE` to another Chromium executable or `MAVERICK_ROOT` to the checkout when running it from a copied example. `OFFICE_SCREENSHOT` optionally chooses where to write the captured image.

## Startup

The HTML shell shows the Maverick mark during module loading. LoadingSession prepares Rowan and Amara concurrently, verifies animation clips and submits the first room frame under the cover. Controls and simulation start after the assets are ready and the five-second intro is complete. Retry keeps already prepared characters. The flat test scene skips both GLBs. Closing the demo releases the assets and viewport.

The Office export in examples/spatial/build.mjs combines the pinned engine and renderer with Maverick's new loading and preparation source modules. Regenerate with the spatial export audit and portal sync whenever either module changes. The browser test injects a single Amara failure, clicks Retry and verifies that only Amara was requested twice before checking movement and the UI.
