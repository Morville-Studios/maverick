# Cinematography for Cinemo

> For current installation, rendering and compatibility see [Using Maverick](USAGE.md) and [ADR-0041](adr/0041-unified-renderer.md). Older baselines describe the project at the time of the specification.

[MAV-115](engineering/tasks/MAV-115.md) and [MAV-116](engineering/tasks/MAV-116.md) record development of the camera bank and finishing controls, available through `@morvillestudios/maverick/cinematic`. See the [integration guide](../examples/spatial/cinemo/README.md) for current usage. The baseline describes the pinned public package. The shot reviews remain production acceptance guidance.

## Start with a room at dusk

In *The Bedtime Record*, the audience should see Leo notice the children before he raises his voice. The table lamp should leave a warm highlight in his glasses while his eyes remain readable. A cooler window should separate Nana’s silver braid from the wall. Feet should appear planted, the sofa should darken where someone sits and a cut to the listener should preserve the direction of the light.

Start with a locked camera, neutral grade and no lens effects. Compare the same frame after each change. Prioritize the light on faces, believable materials and contact with the room before adding optical effects. Use a small redistributable two-actor fixture for engine checks. Keep the full episode and its editorial decisions in Cinemo.

## Public package baseline

Baseline reviewed at Maverick `86b17a5` and the public viewport contract consumed by Cinemo with `@morvillestudios/maverick-render3d@0.1.0-alpha.8`. These observations concern the exposed 3D path. They do not describe every capability of Three.js or a measured GPU limit.

| Area | Available today | Consequence for the cinematographer |
| --- | --- | --- |
| Camera | [Camera and Frame3D](../packages/render3d/src/scene.ts) accept position, target, clipping planes and perspective field of view or orthographic height. [Projection](../packages/render3d/src/index.ts) uses the viewport aspect. | Cinemo can already sample a dolly or tracking path. Its current lens, pan and tilt keys cover only part of that range. A zoom changes framing from a fixed position. Moving the camera changes perspective. The camera has no roll, focus distance, aperture or shutter input. |
| Lighting | The viewport exposes ambient intensity and one directional sun with optional shadows. The implementation sets a 1024 × 1024 sun shadow map. Lights in screen effects operate in screen space. | A visible lamp cannot independently light a passing face or cast a local 3D shadow through this interface. Cinemo also uses fixed ambient and sun values. Changing those values cannot reproduce multiple local sources. |
| Faces and sets | [Studio shading](../packages/render3d/src/studio.ts) already treats surfaces differently. GLB actors can have material color overrides. Simple scene nodes expose color, roughness and metalness on boxes and spheres. | Evaluate skin, eyes, hair and cloth under changing light. The live skin material/cel/clay choice is separate from per-camera treatment of an entire GLB set and cast. Cinemo’s placeholder furniture also needs authored geometry and textures. |
| Finishing | [Render passes](../packages/render3d/src/passes.ts) can omit marked overlays from capture. Cinemo can already encode frames. | Capture does not supply a per-camera photographic grade, lens simulation, motion vectors or a compositing pass set. Rendering successive frames alone does not certify identical performance across cameras or deterministic recovery. |

The [browser probe](../packages/render3d/test/probe.js) exercises existing depth, live shading, shadows and compositing. Keep it as regression coverage. See the task records for individual checks and limits.

## Production review in order of visual impact

### 1. Light the actors and the set together · 3D-4A and 3D-7A

- Give a window, lampshade, spotlight and broad softbox independent position, size, color or color temperature, intensity and falloff. Include spot cone and softness, flags or light blockers, shadow bias and quality controls. Let artists distinguish a glowing bulb from the light it contributes.
- Support environment lighting, reflected surroundings, controllable bounce or baked indirect light, contact shadows and subtle ambient occlusion. Compare lower-cost approximations against a reference. Avoid double darkening skin, eye sockets and sofa seams.
- For close-ups, prioritize soft skin light transport without waxy highlights, eye moisture and catchlights, transparency and directional sheen in hair, fabric weave, and glass and metal reflections. Preserve authored material maps, skin tone and wardrobe across shots.
- **Review** the lamp alone, window alone and both together. Move a hand across the key light. Check shadow direction, penumbra, grounded props, readable eyes through glasses, hair edges and dark fabric. Compare live and reimported actors under matched exposure.

### 2. Direct attention with the lens · 3D-7A and 3D-7B

- Specify sensor dimensions and focal length in millimetres, framing fit, aspect ratio, lens shift, roll, focus distance in metres and aperture in f-stops. Preserve the existing radians-based field of view path. Define precedence for conflicting inputs before adding a public API.
- Support depth of field with foreground occlusion and controlled out-of-focus highlights. Allow a focus pull independent of framing and exposure. Provide stable world-space focus targets from sampled joints. Cinemo chooses the subject, easing, focus marks and camera path.
- **Review** a locked two-shot with focus moving from the foreground speaker to a silent listener. Check sharpness at both marks, glasses, flyaway hair and foreground silhouettes for halos. Compare a zoom with a dolly at equal final face size. Verify background perspective, frame edges and eyelines at 16:9, 2.39:1 and 9:16. Cinemo draws safe-area guides outside the clean image.

### 3. Match color across cuts · 3D-7B

- Define texture inputs, linear working space, HDR processing, tone mapping and output conversion. Start with a documented SDR reference. Offer exposure compensation in stops, white balance in kelvin, tint, highlight roll-off, contrast, saturation and optional per-camera LUTs. Allow exposure and white balance to stay locked across cuts.
- Expose enough image information for Cinemo to display a waveform, histogram, clipping warnings and false color without baking aids into exports. Keep creative looks reversible and independent for simultaneous views.
- **Review** a neutral chart, varied skin tones, a bright window and dark clothes. Check neutral patches and highlight detail before and after a cut. Compare preview and captured pixels before video compression. Detect double color conversion, clipped channels and automatic exposure jumps.

### 4. Make movement hold up in playback · 3D-7B and 3D-8A

- Offer spatial and temporal antialiasing, shutter angle or exposure time and motion blur for camera moves and animated geometry. At 24 fps a 180° shutter spans 1/48 second. Define sample placement and prevent samples from crossing an edit.
- Isolate temporal history by view. Define reset or deterministic warm-up for a cut, seek, resize and restart. Never advance gameplay, dialogue or physics merely to draw another view or shutter sample.
- **Review** a fast crossing behind a speaking actor, a pan past shelves and a cut on a blink. Inspect edges for shimmer, double images, ghosting from the previous shot and loss of lip detail. Compare paused and moving frames.

### 5. Deliver repeatable frames · 3D-8A, 3D-8B and 3D-9

- Sample one performance for wide, close-up and reaction cameras. Request views in different orders with independent grades. Verify identical actor and simulation state and event counts. Include a split-screen assembled in Cinemo.
- Request offscreen frame ranges, seeded supersampling and explicit completion, cancellation, backpressure and recovery. Prioritize beauty, alpha, depth with documented units, normals with documented space and stable object IDs. Verify motion vectors and shadow mattes on continuous takes.
- **Review** the existing 240-frame, 24 fps conversation. Compare frame 120 after sequential playback, direct seek and restart. Interrupt and resume a 1080p render. Check frame order, audio alignment, transparency edges and resource release. Try 4K only on supported hardware. Report unsupported passes and limits before starting a long job.

## Optional finishing work

After the neutral reference passes, evaluate restrained bloom, volumetric light and fog, lens distortion, breathing, anamorphic bokeh, halation, grain and vignette individually. Include a clean bypass and seeded variation where relevant. Compare realistic and cel-shaded views of the same take without changing the assets. Keep each effect optional so that a director can choose a clean image.

## Evidence and ownership

For every comparison save the package versions, fixture and asset hashes, shot time, camera and light settings, effect toggles, browser, GPU, output size and quality profile. Record preview frame time, offline time per frame, peak memory where measurable and any fallback. Agree on image tolerances and visual references before scoring. Compare performance state numerically and review stills alongside motion. A still cannot establish temporal stability.

Maverick owns reusable rendering, camera evaluation and capture primitives. Cinemo owns paths, cuts, focus choices, look selection, shot overrides, scopes UI, timeline, split-screen layout, render queues, encoding and human approval. Avatarium supplies reusable assets, material data, rigs and motion. Keep existing 2D consumers and the optional viewport boundary described in [ADR-0027](adr/0027-optional-render3d.md). Resolve color standards, quality budgets, compatibility and public contract changes through the existing review process before implementation.
