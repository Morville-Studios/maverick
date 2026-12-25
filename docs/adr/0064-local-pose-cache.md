# 0064 · Local shape cache for crowd rendering

Approved and implemented for G051 and F1. The [isolated 0.18.0 archive](../benchmarks/full-detail-018.md#local-shape-cache) passed the original gates. The design and estimates below record the proposal before testing. Keep [0062](0062-compact-crowd.md), the original G051 gate and the default viewport.

The [local pose measurements](../benchmarks/evidence-019.md#local-pose-reuse) show substantial reuse before skinning. Earlier reuse of world-space results changed pixels. The proposed opt-in experiment would evaluate relative position morphs in Three.js once per new pose row into a bounded floating-point render target. Reuse the existing pose table and source geometry. Preserve the original channel order, vertex precision, normal and tangent handling, per-instance joint translation, world placement, sorting, material and camera operations. Never share final positions. Any different rounding is grounds to reject the trial.

The mixed fixture alternates two sets of 100 phases per asset. Retain both sets to allow reuse two frames later. The repeated fixture needs 200 phases. The body, top and swimwear have 1,615 / 1,989 / 1,382 affected vertices for Rowan and 1,615 / 2,007 / 1,382 for Amara, counting nonzero source deltas in any position channel. At 200 rows per asset and 16 bytes per position, the mixed payload alone needs 31,968,000 bytes. Cap total additional graphics storage at 48 MiB per viewport including padding, lookup tables and staging. Avoid depth attachments and mipmaps. Reserve before allocating. Use the existing path for insufficient capacity, unavailable floating-point targets, unsupported attributes or passes and low reuse.

Key by asset, part and exact pose residency. Invalidate before slot replacement. Test animation changes, eviction, camera changes, loss, unload, disposal and failure recovery. Restore render state after the offscreen step. Count all extra work and retain ordinary draws for comparison. Require 720 identical frames, original 72 hashes, unchanged source geometry, stable allocations and all four original timing cases before adoption. Roll back by removing the opt-in experiment.

## Capacity check before implementation

[Full fixture trace](../benchmarks/f1-pose-window-019.json) confirms 200 distinct pose rows per asset suffice for the observed reuse distances. The engine reused pose slot numbers 46 times per asset in mixed and 47 times in repeated. A slot number alone cannot identify a valid result. Check residency identity and invalidate on replacement.

The original Radeon WebGL2 capture reported floating-point targets, 16,384 maximum texture size, 16 vertex samplers and 16 vertex attributes. Six arrays of 2,048 × 200 RGBA32F texels would use 39,321,600 bytes, including horizontal padding for all observed parts. This leaves 11,010,048 bytes within 48 MiB for all other additional allocations. These are payload calculations. No allocation, throughput, shader equivalence or fallback is certified. Do not rely on a spare vertex attribute. Verify the actual program limits before admitting a mesh.

## Implemented design

One nearest-filtered RGBA32F target per eligible batch holds up to three large sets of position morphs. A single instanced point draw fills newly occupied rows. The path is internal to the existing batchActorSkins option. For at least 64 compatible translated actors, require 75% pose reuse within two frames before allocation. Keep one cohort if the last frame alone suffices, otherwise two. Retain the cache through short seeks, and fall back on sustained low reuse, incompatible poses, missing floating-point support or insufficient space.

For dense parts the shader indexes the row directly by vertex ID. Sparse parts use a compact index for affected vertices only. The renderer owns the lookup buffers and target. Restore previous target, face, level and clear settings. Clear material bindings and release the reservation on loss, unload and disposal. No new package dependency or public scene setting.

See the [row and resource tests](../../packages/render3d/test/actor-shape.test.mjs) and [browser comparison](../../packages/render3d/test/render-shape-life.mjs). The original implementation remains available with batching disabled.
