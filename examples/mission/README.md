# Dawn Relay

Carry the sun core through two floating gardens and relight the observatory. The game uses the public @morvillestudios/maverick 0.18.1 package. It needs Node 22.12 or newer and a WebGL2 browser. No IDE or other checkout is required.

Play as Celia Leung, Avatarium’s v21 cinematic template (246,154 triangles). A robot keeps the game playable while the 29 MB public/celia.glb loads or if loading fails. Maverick plays the supplied idle, walk and run clips. The export credits grab3d.com for its CC0-1.0 base mesh.

## Run

After 0.18.1 is published, run these commands in this directory.

```sh
npm install
npm run dev
```

For a local candidate, replace the install step with `npm install --no-save /path/to/morvillestudios-maverick-0.18.0.tgz`. Open the local address printed by Vite.

## Play

Follow the marker to the sun core. Pick it up and place it on the relay pad. Watch the blue courier change course around the cargo and unlock the gate. Use the gate, then confirm the crossing when loading finishes. In the observatory, activate the west and east pylons in order and reach the summit.

| Action | Keyboard | Standard gamepad |
|---|---|---|
| Move | WASD or arrows | Left stick or D-pad |
| Orbit | Q / R | Right stick horizontal |
| Interact, confirm, skip introduction or replay | E or Enter | A |
| Cancel crossing | C | B |
| Jump | Space | X |
| Run | Shift | Left stick click |
| Toggle material pulse | M | Y |
| Restore saved checkpoint | L | View |

Append `?demo=1` to watch a playthrough with checkpoint restore and cutscene skip. Add `&cancel=1` to see the crossing cancelled and retried. These routes feed the same keyboard bindings used in play.

## Explore the code

- `src/main.ts` starts the game, updates the camera and coordinates input, saving and rendering.
- `src/mission.ts` defines the objectives and uses Maverick physics, character movement and navigation.
- `src/area.ts` loads and validates the observatory data from `public/observatory.json`.
- `src/art.ts` describes the scenery, actors and material effects.
- `src/controls.ts` defines the input profile and optional guided playthrough.

## Verify

Run `npm test` for fixed-tick input replay, both routes, invalid references and optional material fallback. Run `npm run build` to typecheck and bundle. Run `npm run test:browser` for a production build and both routes in headless Chromium. Set `CHROME_BIN` to your browser executable if Edge is unavailable. The browser test saves a relay screenshot in `.artifacts/mission.png`.

