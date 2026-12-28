# Room character transitions in WebGL2

This browser check covers INTEGRATION12-03 and the transition memory evidence
for FIX12-06 and V11-05a. It also exercises the shared lease failure and
cancellation cases in PERF-07. Frame timing is a separate measurement.

## Reproduce

Build the renderer from the repository root, then run
`node packages/render3d/test/browser.mjs --render-suite=room-transitions12`.
The last output line is a JSON report. Set `MAVERICK_RENDERER_DIST` to an
installed package's `dist/render3d` directory to check that build instead.
The browser harness needs local debugging access and WebGL2. Add `--smoke`
for one cycle per population, which does not qualify the ten-cycle gate.

The [fixture](../../packages/render3d/test/render-room-transitions12.mjs)
uses two independent WebGL2 views, the four existing Celia Leung GLBs in
`docs/tutorial/town/tiers` and a one-texel, four-byte test texture per
presenter. The map checks binding and ownership. It supplies no evidence
about the appearance of an authored skin or hair texture.
The [Room trace](../ROOM-CHARACTERS.md#shared-transition-trace) supplies
the camera cuts. The test overrides only the in-memory tier thresholds.
The files and device profile on disk stay unchanged.

The main camera cuts through four tiers and back. A second camera retains
a distant actor through the first camera's teardown. Each cycle rejects a
missing replacement, redraws the previous frame and checks seven successful
model loads in the main view. Each new cycle starts with an empty cast
library. In a separate overlap check, a test revision rebinds the same
verified assets. Two consumers request its replacement while the previous
revision remains active. Cancelling one requester leaves both the previous
actor and the surviving replacement drawable. This is a controlled revision
change, not an additional authored character export.

## Resource accounting

The desktop managed streaming ceiling is 256 MiB from
[019-E1](evidence-019.md). Each sample adds the two libraries' active,
idle and pending encoded payload reservations, the manifest's estimated
resident bytes for each distinct model being decoded or held per view,
and live portrait map bytes. The test samples requests, decoder entry and
completion, unload, presentation and teardown. It fails on an overrun,
duplicate decode within a view, changed retained counts between cycles,
leaked lease or surviving model reservation.

The buffer and base-level RGBA8 texture categories are components of the
resident estimates. They are not added twice. Category peaks can occur
at different samples. FrameProfiler3D independently counts the visible
scene's geometry backing stores and estimated RGBA8 textures after each
draw. Driver allocations, hidden decoder scratch, whole-process RAM and
total VRAM remain unavailable. No constrained-device qualification follows
from this desktop fixture.

## Recorded desktop run

The full suite repeated against [installed archive 794c1d0e](distribution12.md)
with `MAVERICK_RENDERER_DIST` set to its renderer. The JSON results matched
the earlier installed run across every field, including the peaks below,
per-cycle resource counts, image checks and final cleanup.

Headless Edge 159 on Windows used AMD Radeon Graphics through ANGLE D3D11
at 1920 × 1080. All 30 cycles passed, ten each for one, six and nine actors.
The main view completed 240 camera samples. The auxiliary view remained
drawable after each main view exit. All managed reservations and references
returned to zero after both consumers exited. Empty scenes on both views
reported zero geometry bytes, zero scene texture bytes, zero geometries and
one renderer texture each after every cycle. The renderer texture count
did not increase over 30 teardowns.

| Peak across the run | Bytes |
| --- | ---: |
| Total managed reservation | 132,232,889 |
| Desktop limit | 268,435,456 |
| Loaded encoded payload reservations | 16,396,280 |
| Pending encoded payload reservations | 13,186,852 |
| In-flight decode reservation | 80,729,871 |
| Resident model reservation | 109,642,089 |
| Accessor buffers across resident and decoding models | 16,843,112 |
| Base texture estimates across resident and decoding models | 69,599,232 |
| Portrait map payloads | 12 |
| Largest single visible scene geometry measurement | 6,820,360 |
| Largest single visible scene RGBA8 estimate | 54,788,096 |

The sampled reference count peaked at 11. A deliberate portrait change to
the left actor altered 5,215 left-region pixels and zero right-region pixels
outside a 320-pixel centre strip. Restoration matched all 1920 × 1080 RGBA
pixels, including the centre strip. No stale texture disposal error followed.

## Graphics recovery

Before the fix, a context loss and restore produced the same image, but
later disposal of the host's DataTexture raised WebGL INVALID_OPERATION
(1282). Three.js had attached the old context's texture cleanup listener
directly to the borrowed object. Each active portrait binding now owns
its texture handle, shares the source pixels, updates on texture version
changes and retires its handle with the actor. The host retains ownership
of the original. The test invokes WEBGL_lose_context on the first canvas,
compares every pixel after restoration and checks for errors during the
subsequent host disposal. The [ownership test](../../packages/render3d/test/portrait-ownership12.test.mjs)
also checks one map shared by two actors and a texture update.
