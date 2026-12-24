# Repeated skinned actors in 0.17

Use the existing `@morvillestudios/maverick/render3d` viewport. Two independent options default to false.

```ts
import {createViewport} from '@morvillestudios/maverick/render3d'

const canvas = document.querySelector('canvas')!
const view = createViewport(canvas, {
  studio: true,
  cacheActorPoses: true,
  shareActorMaterials: false
})
```

- Enable `cacheActorPoses` to reduce GPU upload traffic on held poses and repeated camera views. Test your own device and shot first. With a single moving view, every pose still needs an upload and the comparison adds CPU work.
- `shareActorMaterials` pools eligible opaque materials. Independent tints remain private. Sharing can reorder equal-depth opaque surfaces. Keep it off when their order matters.
- To roll back, create the next viewport with the option omitted. No asset, clip, costume, camera or timeline change is required. Avatarium supplies models and motion. Cinemo chooses its cameras, motion timing and final quality.

A repeated single clip with unchanged name, time and loop setting can reuse its previous mixer result. Weighted blends, named layers, explicit clip order and pose or morph adjustments continue to sample normally. Actor placement, material and attachment updates always run. Each cloned skeleton compares its world and inverse bind matrices before skipping a palette update. Replacing the palette or texture invalidates the snapshot. The extra snapshot storage is 256 bytes per joint, or 168,960 bytes across twelve 55-joint Rowan rigs, plus small per-instance bookkeeping. Removing the actor releases the clone. No camera or actor shares another actor's clock.

## C2 evidence

[Browser comparison](../packages/render3d/test/repeated-cast.mjs) and [engine tests](../packages/render3d/test/skin-cache.test.mjs) use repository fixtures only. The 640 × 360 hardware test ran in headless Edge on AMD Radeon Graphics via ANGLE D3D11. Rowan walked at independently offset times or held a pose. One camera used the full frame or two cameras split it equally. Each material mode ran 2 → 6 → 12 → 2 actors, with caching both off and on.

- All seven pass captures, pass labels, actor palettes and two-sample shutter output matched exactly with caching toggled. Each browser run checked 58 comparisons across the two material modes, including an overlapping translucent layer and independent actor tints. Removing ten actors returned to the original two-actor beauty image. Tests also checked attachments, local overrides, inverse bind changes, pose seeks on a mutated input object and cleanup.
- A separate mixer counter measured 288 evaluations for twelve held actors over 24 updates without caching and zero after warmup with caching. Changing each clock triggered all twelve evaluations.
- Two-view moving uploads fell from 16,384 → 8,192 bytes at two actors, 49,152 → 24,576 at six and 98,304 → 49,152 at twelve. Held uploads fell to zero after warmup. One moving view still uploaded 49,152 bytes at twelve actors. Counts are Float32 texture payloads submitted through WebGL, excluding driver overhead.
- At twelve actors both modes still drew 624 calls and 1,362,624 triangles across two cameras. The four warm configurations each held 40 textures and 25 geometries, returning to 30 textures and 25 geometries at two actors.

### Cost at twelve actors and two views

All times below are milliseconds. Each pair shows cache off → on. The [complete measurements](benchmarks/repeated-actors-017.csv) include both actor counts of two, both panel counts, CPU submit, GPU coverage, readback, combined time, resource counts and p95.

| Materials | Motion | CPU submit without readback | GPU without readback | CPU submit with readback | Readback alone | Submit + readback |
| --- | --- | --- | --- | --- | --- | --- |
| Isolated | Moving | 8.8 → 6.6 | 6.74 → 5.23 | 5.6 → 6.2 | 2.6 → 2.9 | 8.3 → 9.1 |
| Isolated | Held | 8.2 → 6.4 | 6.29 → 5.05 | 5.6 → 5.3 | 2.7 → 2.8 | 8.5 → 8.4 |
| Shared | Moving | 5 → 7.1 | 4.36 → 5.95 | 4.9 → 5.1 | 3.7 → 3.9 | 8.9 → 9 |
| Shared | Held | 5.7 → 5.3 | 4.78 → 4.39 | 4.5 → 4.1 | 3.5 → 4 | 8.3 → 8.2 |

Upload traffic fell consistently. End-to-end time was mixed. For example, isolated moving actors took 8.3 → 9.1 ms with readback. These results do not justify changing defaults. They describe a local fixture and provide no basis to retire a downstream workaround without comparing the same assets and device.

### Reproduction

After the root build, run from `packages/render3d` in a clean checkout. Set `EDGE` if needed.

```sh
node --experimental-websocket test/browser.mjs --repeated-actors
node --experimental-websocket test/browser.mjs --repeated-actors --no-readback
```

Each command ran three times, adding `--reverse` on trial two to measure caching first. Eight warmup frames preceded 24 timed frames per case. The CSV reports medians of the three per-trial nearest-rank medians and p95s. Coverage counts represent GPU samples out of 72 per row. The no-readback benchmark flushes every four draws and yields for pending GPU queries. It excludes pixel copies in its timed loop. The other benchmark synchronously reads all 640 × 360 RGBA pixels after each submit. GPU time overlaps CPU work and readback. Combined time sums the paired submit and readback per frame before calculating percentiles.
