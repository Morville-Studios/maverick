# Presentation and material checks

These checks use the pinned Three.js 0.180.0 renderer. They cover FIX12-07,
RENDER12-05 and RENDER12-06. No change to the shipped presentation path is proposed.

## When upgrading the renderer

The WebGPU bridge uses the primitive pipeline hook described in
[ADR 0068](adr/0068-webgpu-presentation.md). The public material side setting
selects faces but does not independently select winding for only the display
draw. Changing it would also affect shadow and offscreen draws. The public
framebuffer texture and fullscreen mesh provide the display copy. Prefer a
future supported per-pass winding option when it preserves these controls.
Recheck each proposed Three version in isolation against the pinned build before
switching. Removing the internal winding hook must keep Auto usable on WebGL2
and make an explicit WebGPU request fail with an explanation.

Use a secure context in a GPU-capable browser. Set MAVERICK_RENDERER_DIST to
the installed renderer directory. Each fixture runner creates a new output
directory and keeps raw measurements. It writes no artwork.

```sh
node packages/render3d/test/verify-render12.mjs NEW_OUTPUT
node packages/render3d/test/matched-variants12.mjs DIST DIST TRIAL --presentation
node packages/render3d/test/summary-variants12.mjs TRIAL --presentation
```

The first command checks both backends, three diagonal edge controls, resize,
screen orientation and picking, shadow and overlay parity, fixed and moving
eye regions, hair sorting and silhouette behavior. Require every one of 12
tracked and 12 fixed eye means and the whole-frame RGB mean to remain within
2 out of 255. At most 1% of pixels may differ by more than 12 in any channel.
The stereo fixture repeats both eyes at 25 angles over light and dark backgrounds.

The [installed package checks](benchmarks/parity12.json) used the pinned
renderer. All three edge controls matched exactly. Maximum eye error was
0.946 for 12 tracked regions and 1.531 for 12 fixed regions, in 8-bit channel
units. Maximum frame mean was 0.569 and the largest fraction over 12 was
0.220%. All 100 stereo views passed. Removing the hook triggered the expected
Auto fallback and explicit WebGPU refusal. No Three.js upgrade was proposed.

## Presentation cost protocol

The two DIST arguments must refer to the same build. Each of five alternating
pairs uses fresh Edge launches with the same 1920 × 1080 camera, one
ambient-lit box, 60 warmup frames and at least 60 seconds of steady rendering.
Arm A bypasses presentation for diagnosis in a disposable page. Arm B executes
the actual aligned projection and fullscreen presentation. The bypass is never
offered to games. Require at most one extra color texture and one extra draw,
and an actual destroy call on the replaced copy at 1280 × 720. Repeat timing
for at least 120 frames after resize. Require p95 frame intervals ≤16.67 ms
and p99 ≤25 ms. Record missed limits as failures.

Display copy bytes use actual destination texture dimensions, format,
mip count and sample count. They exclude driver overhead and the display
attachments common to both arms. Count encoded draws before timing so that
instrumentation does not add per-draw timing overhead. Report whole-render CPU
submission and frame intervals separately. Collect a separate GPU timestamp
series where supported. A paired difference includes scheduling noise and
cannot isolate a single GPU instruction. Missing timestamps stay unknown.

### Measured presentation cost

The [five pairs](benchmarks/presentation12.json) each added one draw and one
copy. The replaced texture was destroyed at resize and the final texture was
destroyed at disposal. Each row shows median paired differences in p95 times
and the slowest aligned frame percentiles among five runs. All times are in ms.

| Size | Extra bytes | CPU submission | GPU rendering | Frame interval change | Worst aligned p95 / p99 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920 × 1080 | 8,294,400 | +0.7 | +0.4588 | 0 | 8.6 / 8.8 |
| 1280 × 720 | 3,686,400 | +0.3 | +0.1966 | 0 | 8.6 / 8.8 |

At 1080p the first control lacked enough valid GPU timestamps. The GPU
median uses four pairs there and five after resize. The first instrumented
render at 1080p took 35.6–56.4 ms for A and 41.7–63.8 ms for B. These results
apply to this simple scene on the recorded browser. Evaluate representative
game content separately.

## Transparent layers

The fixed-coverage proxy counts visible pixels in a single card multiplied by
the measured number of transparent draws. The fixture overlaps 1, 4 and 8
copies of a named material with and without the portrait hair program. It
holds the projected silhouette constant and checks back-to-front order in
each eye. Inspect material names and submitted layers before changing assets.
Alpha-to-coverage, early rejection, MSAA and GPU-specific shading cost can
change actual fragment work. This proxy cannot predict frame time. Preserve
authored cutouts, coverage, sorting and cast shadows when changing a material.

Across [24 combinations](benchmarks/parity12.json), the material named
`card` covered 4,656 pixels in each eye for each background. The proxy rose
from 4,656 to 18,624 to 37,248 pixel-draws as the card count rose from one to
four to eight. Both material variants preserved draw order. The fixture
isolates the contribution of overlapping cards. Equal proxy values do not
establish equal shader execution time. No material change was made.
