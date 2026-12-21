# Cinemo integration

The adapter builds a separate working copy of Cinemo. Use a fresh destination outside the input. The source editor, project archives, movies, credentials and uncommitted originals remain in place. The adapter copies the current src, assets, public, build configuration and scripts. It checks package pins and applies host edits to the copy. If a source anchor has changed, inspect it before updating the adapter. Never use a partially generated tree after an error.

From Maverick on Windows with Node 22.12 or later and a local Cinemo source folder, run

```powershell
node examples/spatial/cinemo/integrate.mjs ../cinemo .artifacts/cinemo-review
Set-Location .artifacts/cinemo-review
npm ci --ignore-scripts
npm run build
npm run test:cinema
npm run dev
```

Use **The Follow-Up**. Pick a shot, open **Cinematography**, then try **Dusk**. Select **Second camera**, choose a different angle and switch to **Right keys**. Choose **Cel** and adjust exposure. Each panel has independent settings. **Neutral** removes the selected treatment. Save a new project and reopen it. Existing projects use the original look until edited. Lock a shot to protect its camera from direction suggestions. The existing editor owns script interpretation, cut times, layout, overlays, audio and encoding.

With renderer alpha.10 or newer choose **Anime** under **Shading**. Set **Paint bands** to three for broad areas of color. Use **Ink width (px)** for line weight and **Brush texture** for painted variation. Choose an **Ink color** and a **Shadow tint** independently for each camera. Switching to Cel or Realistic hides these controls and keeps the saved values for reuse. Alpha.9 hides the Anime option and rejects incompatible settings when loading projects.

## Runtime and handoff

Pin the exact published 0.9.x or 0.10.x engine and 0.1.0-alpha.9 or newer renderer alpha in the host before staging. The adapter imports /cinematic and uses the viewport directly. Remove any older engine copies and interception plugin. For packed rehearsals only, install the tarballs in a temporary host and pass the corresponding release.json as the third argument. The adapter validates both package hashes.

The editor samples performanceAt once and derives camera views from that same sample. The mug follows the current left hand before drawing. The pinned viewport exposes joints but has no public node handles. Binding uses the unique top-level prop group matching the authored scale and child count. Ambiguous or absent matches fail explicitly. Revisit this when public node handles exist.

The app and encoder both call viewport.draw. Camera paths and edits are independent of the actor simulation. A split retains the original center crop. Time is in seconds, roll in degrees, shift in fractions of the image and focus in metres. A positive aperture enables lens blur. Focus interpolates between start and end marks over the active shot. A supplied physical focal length in mm takes precedence over vertical FOV in the projection helper.

## Rendering and capture

Without settings the camera uses the direct viewport. The graded path uses linear RGB, half-float when color-buffer support is present and RGBA8 otherwise. The shader performs a single display conversion. White balance, contact shading, bloom and depth blur are screen-space approximations. Lighting includes a warm point light, rectangular window, sky bounce and shadow-casting spot. Shading choices preserve the original materials after each draw.

Capture works on an unmounted WebGL canvas. captureRange awaits each sink before proceeding. End is exclusive. A cancellation returns the next unwritten index. Pixels are top-down RGBA bytes. Beauty includes the chosen look. Alpha is a grayscale coverage mask with a transparent scene background. Normals are in camera space mapped from [-1,1] to [0,1]. RGB object IDs use the accompanying label table for the same scene hierarchy. Multisampled boundaries can mix neighboring values. Depth uses Three RGBADepthPacking. Unpack it to d and reconstruct positive camera distance in metres as near * far / (far - d * (far - near)). Data passes use geometry and omit creative effects. They do not resolve individual hairs or transparency layers.

The shutter helpers sample a pure time function within a single cut and accumulate in linear light. Never invoke gameplay or emit dialogue cues for these samples. They are optional tools for integration, separate from the editor's real-time preview. The browser tests exercise actual frame pixels, clip sampling, independent panel edits, project persistence and locked direction. They do not certify a device performance target.

## MAV-116 finishing

Stage into a **new** directory each time. Compare the staged changes with the current editor before merging. Keep current host edits, including any newer controls or project migrations. If the editor already has the adapter, merge cinematic.ts, Cinematography.tsx and the checks manually. Do not run the patcher against an already patched tree. Run npm run build, npm test, npm run test:cinema and the host movie export check in the integrated editor. Keep npm versions pinned as above.

The exported Panel and Settings types describe per-panel settings and runtime resources. Use the same evaluated frame and panel list for preview and export. Save asset references and numerical settings in the host. Recreate textures on load and dispose them when replaced. Leave camera layout, editorial decisions and encoding in Cinemo.

- Use track with actor, joint and optional world-space offset. Omit boom for a stationary camera or supply a world-space vector from the tracked target to the camera. focusOn tracks distance to a joint independently. Set aperture above zero for visible focus changes.
- Turn on detail for Avatarium materials. Match original material names in surfaces. Skin supports UV-aligned cosmetics (sRGB RGBA), wrinkles (linear red mask), makeup and crease weights from zero to one. Use lightMap and bounce for indirect illumination, emission and intensity for glow. Assign a Three environment texture to the panel or use settings.environment for the built-in sky intensity. hour sets the sun, cascades selects three realistic shadow ranges. flags are invisible world-space box blockers. volume uses the spotlight.
- Use breathing, distortion, squeeze and halation independently. For a linear RGB .cube file call parseCube(text) from the cinematic entry, assign the result to panel.lut and set settings.lutMix from zero to one. Red changes fastest. Supported sizes are 2 through 65 with optional domain bounds. Call lut.dispose() after use. Use scopes(pixels) and safeAreas(width,height,aspect) for overlays outside the export canvas.
- Set transparent on a panel for beauty with background alpha. Capture shadow for grayscale receiver coverage from the scene shadow lights. For motion, obtain previous = bank.reference(previousFrame, previousViews) on the same viewport before calling bank.capture(frame, views, 'motion', {previous}). Use matching panel IDs and continuous mesh topology. Discard references at cuts. Decode RG as (byte / 255 * 2 - 1) times panel dimensions in pixels, positive right and down. This is 8-bit displacement with roughly one byte of quantization error. Skip uncovered pixels. Motion is computed per vertex after skinning, before optical distortion.
- For offline antialiasing and motion blur call bank.expose({frame,rate:24,start,end,count:8,angle:180,seed:42}, seconds => ({frame:sample(seconds),views:cameras(seconds)})). Use integer shot boundaries with exclusive end. Provide fresh immutable samples. Samples stay inside the shot and accumulate in linear light without previous-shot history. Use angle zero for spatial sampling alone. The host selects its own export quality and frame sink.
