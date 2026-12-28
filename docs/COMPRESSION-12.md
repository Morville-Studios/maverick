# Browser compression checks

Use `@morvillestudios/maverick/production` to select and decode an existing variant. The game decides which assets to request. Avatarium supplies authored model and texture variants. No packer, encoder or production asset is added to the runtime by these tests.

## Choose a path

- **Rigged GLB.** Give `resolveGLBVariant3D` an ordinary loader and an optional Meshopt loader for one stable asset ID. It checks decoder availability before requesting the encoded file. A malformed file, cancellation or a budget breach propagates. Handle those failures explicitly. A successful decode restores dense data, so compressed file size is a poor estimate of final memory.
- **Quantized motion.** Evaluate the Meshopt EXPONENTIAL filter separately for geometry and translation tracks. After decoding, pass the dense buffers to `compareGLBVariants3D`. The first entry is the reference. Supply a decoder and a sampler of corresponding points at fixed times. Compare the largest absolute coordinate difference against the game's precision needs. The 16-bit filter is distinct from required KHR_mesh_quantization, which this preflight does not support.
- **Native textures.** Pass only supported formats to `selectTexture3D`, include a compatible fallback and supply the device texture limit and byte budget. `loadKTX2Texture3D` accepts native BC3, ETC2 RGBA and ASTC 4×4 blocks. Color-space support can differ. Dispose a texture handle after its last user exits.
- **Portable texture delivery.** Use `loadBasisTexture3D` with a trusted transcoder directory and a conservative RGBA budget. Compare a compressed device target against `forceRGBA: true` on the same payload. A texture can save storage at rest yet cost more to transcode at first use. Never infer total device memory from resident block bytes.
- **Brotli.** The HTTP server handles content encoding. Browser fetch delivers decoded bytes. Compare actual encoded and decoded body sizes before enabling Brotli on precompressed assets. Keep byte-range and cache behavior with the hosting application.

## Reproduce

Build the renderer first. For an installed comparison, point `MAVERICK_RENDERER_DIST` to the selected package's absolute `dist/render3d` folder. Use the existing test dependencies in this repository. Set `MAVERICK_KTX_FIXTURES` to the [approved G091–093 controls](engineering/tasks/MAV-150.md) for the Basis run only.

```sh
node --test packages/render3d/test/compression12.test.mjs
node packages/render3d/test/browser.mjs --render-suite=basis --native-only
node packages/render3d/test/browser.mjs --render-suite=basis --native-only --software-textures
node packages/render3d/test/browser.mjs --render-suite=basis --brotli
```

The synthetic rig reuses the existing test triangle, two joints and translation clip with 241 input keys. Sample 481 times, including the in-between poses. A lossless decoder must match exactly. Test geometry-only, motion-only and combined 16-bit filtering with maximum coordinate error under 0.0001 m in this small fixture. The native texture check compares a known opaque red block in all four channels at a tolerance of two levels. A device lacking a format must reject the native upload and select RGBA8 when offered. The Basis check retains the existing RGB mean absolute error limit of three levels against forced RGBA and verifies byte-identical HTTP decompression.

These are functional checks with capture diagnostics. A single decode time includes setup and cache effects. It cannot establish a speedup or justify a change of runtime defaults.

## Rig results

The installed 1.1.0 control and intermediate 1.2.0 archive (SHA-256 `3300887418a1ae67803c0c115fd35c06c192731b1692c36d0dbaeb326e56714c`) produced identical file sizes, pose errors and estimated decoded storage. Node timed one resolution per variant, including decoder startup on first use. The payload columns measure in-memory file lengths before transport overhead. The timing columns exclude Brotli inflation, Three.js parsing and pose sampling. The test emits each stage separately.

| Representation | File bytes | Brotli bytes | Maximum error, mm | Resolve ms 1.1.0 | Resolve ms 1.2.0 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ordinary | 5,084 | 1,321 | 0 | 2.39 | 2.39 |
| Meshopt lossless | 3,276 | 1,119 | 0 | 43.86 | 45.44 |
| Meshopt positions 16-bit | 3,280 | 1,141 | 0.00191 | 2.18 | 2.84 |
| Meshopt translations 16-bit | 3,048 | 1,127 | 0.06080 | 1.53 | 1.83 |
| Meshopt both 16-bit | 3,052 | 1,130 | 0.06080 | 1.06 | 1.57 |

Each path occupied an estimated 3,952 bytes of dense accessor data. For this clip the lossless Meshopt variant gave the smallest Brotli payload and exact poses. Check real assets separately before choosing a variant. The Meshopt startup cost can outweigh a small first download.

## Texture results

Both installed archives passed all three Edge commands. The desktop WebGL2 device accepted BC3 with zero channel error. It rejected the unsupported ETC2 RGBA and ASTC 4×4 native paths and selected the 64-byte RGBA8 fallback. Software WebGL2 accepted all three blocks. Maximum channel errors were 0 for BC3, 2 for ETC2 RGBA and 0 for ASTC 4×4. Each KTX2 control used 180 file bytes and 16 resident block bytes. These software checks do not qualify a physical phone or headset.

| Basis input | Response body bytes | Brotli body bytes | RGB mean absolute error | Transcode ms 1.1.0 | Transcode ms 1.2.0 |
| --- | ---: | ---: | ---: | ---: | ---: |
| ETC1S | 71,716 | 68,979 | 0.970 | 625.4 | 172.0 |
| UASTC | 171,119 | 167,679 | 0.171 | 283.7 | 190.0 |

The browser reported the same encoded and decoded HTTP body sizes on both runs. The encoded payloads decoded byte for byte. Each Basis texture occupied 1 MiB of target blocks versus 4 MiB with forced RGBA. The RGB errors matched across versions. Cancellation, denied byte budgets and cleanup passed. Transcode timings include decoder setup and reflect only one run per input. No default was changed.
