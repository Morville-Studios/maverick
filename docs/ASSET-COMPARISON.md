# Compare character assets and pack texture tiles

Import the tools from Maverick. The first self-contained GLB is the reference.
Give each trial a unique ID. All inputs stay in memory.

```ts
import { compareGLBVariants3D, packAtlas3D } from '@morvillestudios/maverick/production'

const rows = await compareGLBVariants3D([
  { id: 'dense', bytes: denseBuffer },
  { id: 'sparse', bytes: sparseBuffer }
])
console.table(rows)
```

A positive `savedBytes` means fewer bytes on disk. `accessorBytes` estimates
the dense arrays for geometry, morphs and animations. It excludes textures,
GPU copies, stride padding and other runtime allocations. A smaller download
can require the same storage after decoding.

For timing and fidelity, pass a second argument. Use a dedicated view and
sample the same landmarks in the same order, units and absolute frame.
The host supplies `drawAndReadPoints` to draw the actor and return a flat
array of coordinates. Include any desired GPU wait in that function.

```ts
const trials = await compareGLBVariants3D(variants, async ({ id, bytes }) => {
  await view.loadGLB(id, bytes)
  return {
    sample: () => drawAndReadPoints(view, id, 30),
    release: () => view.unloadGLB(id)
  }
})
```

`decodeMs` measures the supplied load operation. `startupMs` includes loading
and the first sample. Neither includes transfer time or the initial file
inspection. `maxPoseError` gives the largest absolute coordinate difference
from the first sample. Missing measurements stay null. The probe releases
each asset before the next trial, including on a sampling failure.

Check `unsupported` first. KTX2/Basis, Meshopt and Draco declarations are
flagged even with fallback data. The current loader has no enabled decoders
for these paths. Real compressed variants and device measurements remain
separate acceptance work. The local test in `packages/render3d/test/compression.test.mjs`
decodes dense and sparse GLBs with Three.js and compares every morph component.
The sparse fixture saves 1,012 bytes with identical deltas. Both expand to
2,304 bytes of accessor data. A changed delta produces a 0.25 error.

## Pack an atlas

Supply top-left RGBA8 pixels with the same colour space and sampling needs.
The following uses a maximum side of 2048 pixels and a one-pixel gutter.

```ts
const atlas = packAtlas3D([
  { id: 'face', width: 64, height: 64, rgba: facePixels },
  { id: 'hands', width: 32, height: 32, rgba: handPixels }
], 2048, 1)
const face = atlas.frames.get('face')!
```

Use `atlas.rgba`, `atlas.width` and `atlas.height` as one texture. Frames are
pixel rectangles excluding the replicated edge pixels. For normalized
coordinates divide x and width by atlas width and y and height by atlas
height. Adjust the vertical origin if the material flips the texture.
Increase the gutter for wider filters. The packer fills rows tallest first
and throws if the layout overflows. Split the tiles into smaller groups
or increase the limit up to 8192 pixels.

## Local 0.12.0 comparison

Run `npm run build --prefix packages/render3d` and then `node packages/render3d/test/compute.mjs` from the root with the locked dependencies installed. Set CHROME_BIN to a Chromium executable if necessary. The loopback page loads the local Amara fixture and the development tools supplied with the existing Three.js installation. These tests add no runtime dependency.

One headless Edge run used 8,549 positions from the first primitive. The input occupied 102,588 bytes. Meshopt used 71,692 bytes and returned identical bytes. Draco point cloud encoding with 16-bit quantization used 33,198 bytes and produced a maximum component error of 0.00001148 model units. Decode and readback took approximately 0.5 and 30.1 ms respectively. The second embedded PNG occupied 195,646 bytes. A KTX2 container with Zlib needed 256,068 bytes for the same 4,194,304 decoded RGBA bytes. KTX2 decoding took 25.9 ms. This does not test Basis transcoding or GPU texture residency.

A weighted translation on those vertices differed by at most 1.2e-7 between the CPU and WebGPU. The CPU loop took 1.5 ms. The cold GPU path took 24 ms including pipeline setup, transfer and readback. The harness explicitly reports unavailable compute adapters. Times vary between runs and do not establish frame budgets. WebGL2 remains the rendering path.

These measurements cover individual buffers. Full production characters still need a matched comparison of meshes, animation, textures, pose fidelity and resident memory before adopting a decoder.
