# Town Square and synchronized cameras

Use Node 22.12 or later and the repository root. The private examples pin [Maverick 0.8.2](https://www.npmjs.com/package/@morvillestudios/maverick/v/0.8.2), [render3d 0.1.0-alpha.8](https://www.npmjs.com/package/@morvillestudios/maverick-render3d/v/0.1.0-alpha.8) and Three 0.180.0. Their [lock](package-lock.json) records registry URLs and integrity. The build rejects a linked engine. The two ignored Office fixtures are also required. If missing, generate them once with `node tools/benchmarks/3d-0/fixtures.mjs <Avatarium-source-directory>` from the root. No Avatarium checkout is needed to run a built demo.

```sh
npm ci
npm ci --prefix packages/render3d --ignore-scripts
npm run build
npm run build --prefix packages/render3d
npm ci --prefix examples/spatial --ignore-scripts
npm --prefix examples/spatial run build:town
npm run dev
```

Open [Examples](http://127.0.0.1:5173/examples) and choose **VR Town Square**, or use [Town](http://127.0.0.1:5173/town/) and [Cinema](http://127.0.0.1:5173/cinema/) directly. Restart Vite after changing spatial sources. For the local Office route also build the root SDK and install and build packages/render3d.

## Headset run

Serve only the Town build with `npm --prefix examples/spatial run preview:town`. Set TOWN_CERT and TOWN_KEY to PEM file paths and TOWN_HOST to the LAN IP covered by the certificate. Use a certificate trusted by the headset. Open https://HOST:4173/ on the headset. The default binding is loopback. For static hosting serve the contents of .artifacts/spatial/town/ under /town/ with HTTPS, a trailing slash and GLB downloads enabled.

1. Fit and center the headset, adjust lens spacing on the device and recenter. Start with Full (100% + AA) before **Enter VR**. If the session returns to preview, record the displayed error. The browser always receives a 100% XR layer. Full requests up to four samples per pixel. Sharp requests two samples and renders each eye at 125% before downsampling. Compatibility draws directly at 100% without antialiasing. Balanced and Light reduce scene resolution to 80% and 65% and turn off directional shadows.
2. Walkers should move independently. Point either controller at a walker and press the trigger. Check the wave, each blue destination, ball pickup and release, stick snap turns, turn panels and EXIT. Repeat after losing tracking and reconnecting.
3. Where available check visible joints, pointing, pinch, release and returning to controllers. Record missing hand input separately. No device-name gate is used.
4. Exit and use **VR controls & fit → Save frame timings**. Each session records framebuffer dimensions, drawn frame count, any startup error, scale, shadows, input and frame intervals grouped by action and refresh rate. A spike exceeds 110% of the reported interval. Zero Hz indicates unavailable timing budget. Compare max interval and spike counts, repeat at lower scale, and check readability. Record device and browser versions, URL and build revision in [the device matrix](../../docs/ROADMAP.md#2-ship-vr-town-square-as-demo-5).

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

## Integration boundary

The current lock predates the new entry points. While it pins alpha.8, builds select the built candidate package exports for both SDKs. After updating the lock to the published pair the resolver uses the installed exports. Cinema uses /cinematic and Town uses /xr. Non-XR builds substitute an inactive manager.

The camera bank accepts a stable frame object and normalized camera rectangles. Treat a frame as immutable and replace it on a time or scene change. Reordering views, cutting or changing the look reuses the same evaluated scene. The host fixture owns the 24 fps clock, shot suggestion, override, split layout and seek. The suggested cut is scripted. The [Cinemo adapter](cinemo/README.md) connects the actual host and keeps AI direction in Cinemo.

The shared graphics dialog is opt-in. Pass the canvas, a unique storage key, supported controls and a callback for scale and shadows. Call the returned cleanup function when removing a game. The two arcade games use filtering and brightness. Office also demonstrates viewport and shadow changes. Town uses session-specific settings.
