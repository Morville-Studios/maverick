# Town Square and synchronized cameras

Town Square and Signal Run use [Maverick's VR session manager](../../docs/XR-SESSION.md) for entry, focus changes, stereo frames and recovery. The game keeps its own scene, controls and checkpoint.

Use Node 22.12 or later and the repository root. The examples share @morvillestudios/maverick and Three.js. Local Vite can use the root build linked by npm ci. The release audit requires an installed archive or registry version. The demos use Rowan and Amara from docs/tutorial/office and Celia Leung from docs/tutorial/models.

Town Square now starts with the 42,182-triangle Celia from docs/tutorial/town/tiers. Use **Compare original models** or append `?models=original` to load the baseline. See the [adaptive guide](../../docs/HANDOFF-110.md).

Avatarium’s **Celia Leung v21 cinematic** export has 246,154 triangles and weighs 29,014,940 bytes. Find her under the gold ! in Office, select the first walker in Town Square to see her wave, or change **Listener** between Celia and Amara in Camera Study at the same frame. Compare close-ups under Graphics → Shading. The three demos enable authoredCel on the viewport so painted colors and transparency survive cel shading. The hosted demos share one losslessly compressed model at `models/celia.glb.gz` to stay within the Cloudflare Pages 25 MiB per-file limit. The gallery build compresses `examples/mission/public/celia.glb`. Maverick’s `prepareGLB` accepts both raw GLB and gzip bytes. The portal audit verifies the decompressed SHA-256 against the original. Each independent export contains its own copy.

The GLB identifies the grab3d.com base mesh as CC0-1.0. SHA-256 is 1b5025406521112875666417610d4d9ee315b28a08c56a509e2f1340ad587522. Keep the independent Dawn Relay copy in sync when replacing this asset. The engine package contains no demo models. No other checkout is needed.

Use the candidate archive before the unified release is available on npm. The build checks installed versions and integrity against the release manifest.

```powershell
npm ci
npm ci --prefix examples/spatial --ignore-scripts
npm run verify:npm -- --local-only
npm --prefix examples/spatial run install:candidates
npm --prefix examples/spatial run build:town
npm run dev
```

Open [Examples](http://127.0.0.1:5173/examples) and choose **VR Town Square**, or use [Town](http://127.0.0.1:5173/town/) and [After School](http://127.0.0.1:5173/cinema/) directly. Refresh after editing Town or After School. Restart Vite after changing the installed engine.

## Headset run

Serve only the Town build with `npm --prefix examples/spatial run preview:town`. Set TOWN_CERT and TOWN_KEY to PEM file paths and TOWN_HOST to the LAN IP covered by the certificate. Use a certificate trusted by the headset. Open https://HOST:4173/ on the headset. The default binding is loopback. For static hosting serve the contents of .artifacts/spatial/town/ under /town/ with HTTPS, a trailing slash and GLB downloads enabled.

1. Fit and center the headset, adjust lens spacing on the device and recenter. Follow the [original PICO 4 protocol](town/PICO-4.md). Start with Auto (100% native) before **Enter VR**. If the session returns to preview, record the displayed error. The browser always receives a 100% XR layer. Full and Sharp apply FXAA in the eye presentation shader. Sharp renders each eye at 125% before downsampling. Compatibility draws directly at 100% without antialiasing. Balanced and Light reduce scene resolution to 80% and 65% and turn off directional shadows.
2. Walkers should move independently. Point either controller at a walker and press the trigger. Check the wave, each blue destination, grip pickup, throw, bounce and stick snap turns. Open Town Hall with A/X, the sign or M on desktop. Check weather, style, effects, walkers and quality while still in VR. Select Exit VR from the board. Repeat after losing tracking and reconnecting.
3. Where available check visible joints, pointing, pinch, release and returning to controllers. Record missing hand input separately. No device-name gate is used.
4. Hide the session for at least ten seconds, then return. Confirm that rendering resumes. If the visible headset stops delivering tracked frames for ten seconds, Town Square should return to the desktop with a diagnostic. Retry from Enter VR and check that the old message clears.
5. Exit and use **VR controls & fit → Save frame timings**. Keep a separate report per device. Rejected entry records the requested preset, error and zero draws. Read failedPhase to distinguish permission (request), device initialization (setup), waiting for a tracked frame (first-frame) and failure after a draw (drawing). The readyMs and firstDrawMs fields measure elapsed time from pressing Enter VR. An absent value means that milestone was never reached. Device initialization and the first tracked frame each have a separate ten-second timeout while visible. For each live change, compare preset with applied scale, direct rendering, antialiasing, shadows and successful draws. Dimensions describe the browser framebuffer. The first interval across a change counts only in the session total. The per-action key ends with the reported refresh rate. overBudget counts intervals longer than 1000 divided by that rate, while spikes counts intervals over 110% of budget. A zero rate means the budget is unknown and overBudget is null. Record visual clarity, tracking and exit behavior separately in the [device checks](../../docs/EXTERNAL-TESTING.md).

## Verification and packaging

Install the Circus and Kungfu example dependencies and build the root engine for the export audit. Browser tests use Node 22+, Edge on Windows or EDGE set to a Chromium executable. With TOWN_CERT and TOWN_KEY the automated browser uses HTTPS and accepts a test certificate only in its temporary profile.

```sh
npm --prefix examples/spatial run test:town
npm --prefix examples/spatial run audit:exports
npm --prefix examples/spatial run sync:portal
npm --prefix examples/spatial run test:portal
npm --prefix examples/spatial run build:cinema
npm --prefix examples/spatial run test:cinema
npm --prefix examples/spatial run package:desktop -- town
```

The audit rebuilds five exports and records output paths, SHA-256, module IDs and observed startup requests in .artifacts/spatial/inventory.json. It scans lazy chunks too. The request trace covers exercised paths only. Rebuild the audit before staging or packaging changed content. Cloudflare Pages serves docs/tutorial. The gallery cards live in examples.html. After changing any 3D demo, run the export audit and sync:portal, then include docs/tutorial/office/, docs/tutorial/town/ and docs/tutorial/cinema/ in the portal commit. The test:portal command serves the static files without the dev plugin and checks all three 3D scenes. For a separate preview, stage:gallery prints a new .artifacts/gallery-* directory to overlay on the existing tutorial site at its domain root. Preserve the site's /examples to examples.html routing, existing Basic demo, previews and shared styles. Review asset redistribution rights before hosting. No deployment occurs.

The Windows x64 wrapper requires Go to build and Edge on the target. Choose circus, kungfu, office or town. It serves the embedded audited files on loopback ports 49370–49373 and uses a separate profile per game. The Windows build runs --probe automatically. Append the real Steam app and depot IDs as two decimal arguments for a [SteamPipe](https://partner.steamgames.com/doc/sdk/uploading) preview VDF alongside content/. The generator never invokes SteamCMD. Signing, Steam client launch and depot verification require the release environment.

## Teaching and browser examples

The [eleven-game gallery](../../docs/tutorial/examples.html) includes four additional playable lessons. [Beacon Reach](beacon/README.md) teaches WebGPU selection and picking. [Dawn Relay](../mission/README.md) demonstrates loading and navigation. [Maverick Market](../management/README.md) covers isometric paths and saves. [Lantern Isles](../../docs/tutorial/islands/index.html) uses the same browser bundle as the wiki.

After School accepts an optional local video through GameVideo. Select a file, press Play and compare the muted inset with the live shot. Seeking the camera does not seek the reference. Remove video releases the local clip. Still capture and test rendering omit the reference.

Follow the [gallery rebuild procedure](../../docs/engineering/npm-release.md#rebuild-and-review-the-playable-gallery) when changing a game. The lesson build shares installed runtime modules and the hosted Celia download. Keep the game rules in their respective examples. Update feature notes and the matching wiki links together, then run the guide tests.

## Integration boundary

The spatial build uses installed package exports. Office, After School and Town use /cinematic. Town also uses /xr. Non-XR builds substitute an inactive manager.

The camera bank accepts a stable frame object and normalized camera rectangles. Treat a frame as immutable and replace it on a time or scene change. Reordering views, cutting or changing the look reuses the same evaluated scene. The host fixture owns the 24 fps clock, shot suggestion, override, split layout and seek. The suggested cut is scripted. The [Cinemo adapter](cinemo/README.md) connects the actual host and keeps AI direction in Cinemo.

Use the [shared game window](../../docs/GAME-DISPLAY.md) for graphics controls. The arcade games expose filtering and brightness. Office and Town remember desktop settings. After School can restore the authored looks for each shot.
