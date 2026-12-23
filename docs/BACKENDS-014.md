# 0.14.0 asset and renderer evaluation

Keep WebGL2, the current GLBs and their original textures as defaults. No dependency, backend switch or decoder adoption is proposed. Maverick's `compareGLBVariants3D` already reports unsupported compression. The following isolated QA probe measures alternatives outside that supported path.

Run from the repository root with the locked development dependencies, Node 22 and Edge installed. First install the verified package in examples/spatial using npm --prefix examples/spatial run install:candidates. The server resolves the public production entry there. Set `EDGE` to override the executable.

```sh
node tools/qa/compare-backends.mjs
node tools/qa/compare-backends.mjs --amara
```

The script generates variants in memory, serves only local test modules and fixtures over loopback and uses a temporary browser profile. No CDN, network decoder, modified game or host repository is needed. It reports measurements as JSON. Check the native backend flag before interpreting GPU results. Lack of hardware support can select the WebGL fallback automatically.

## Compression

Windows, headless Edge 159, AMD Radeon Graphics, Three.js 0.180.0. Results below are one session per character with concurrent rendering elsewhere. Treat times as observations only. The alternatives run after first shader use. First draw includes readback and excludes transfer. The six parses alternate original, compressed, compressed, original, original, compressed. Each loads the same base pose and samples each of four animations at 37% duration. Compare 320 × 180 RGBA and 24 material signatures. Heap values are the largest sampled JavaScript heaps after parse or capture, including earlier allocations and test buffers. They exclude GPU memory, unsampled spikes and native image storage.

| Character | Original → meshopt bytes | gzip bytes | Median parse ms | Median first draw ms | Peak sampled heap MB |
| --- | --- | --- | --- | --- | --- |
| Rowan | 18,621,812 → 16,772,780 | 15,458,102 → 15,415,444 | 196 → 225 | 890 → 755 | 273 → 188 |
| Amara | 18,101,052 → 16,345,776 | 15,192,582 → 15,158,566 | 333 → 429 | 942 → 1,042 | 130 → 176 |

The test uses EXT_meshopt_compression with unchanged vertex order, lossless four-byte groups and only smaller, aligned non-image views. It leaves PNGs intact. The development tree already has meshoptimizer 0.22.0. Its decoder module costs 24,848 bytes or 6,503 gzip and took 8.1 / 13.8 ms to load and initialize. Three's loader rejected the required extension without a decoder. Every compressed render matched the first original exactly. One repeated original Amara capture changed three channels. Inspect the per-frame values even when the compressed comparisons pass. Require error-free runs and a material improvement on target devices before reconsidering an opt-in decoder. Production bundles contain loader hooks but no bundled meshopt decoder implementation in the inspected tutorial builds.

### Texture alternatives

| Character | PNG → WebP bytes | Total bitmap decode ms | Mean absolute RGBA error / 255 | Peak sampled test heap MB |
| --- | --- | --- | --- | --- |
| Rowan | 14,611,189 → 3,642,780 | 310 → 539 | 0.779 | 443 |
| Amara | 14,245,876 → 3,461,390 | 550 → 1,540 | 0.763 | 281 |

The browser re-encoded all embedded images at quality 0.90. Built-in WebP requires zero extra decoder downloads. Canvas pixel readback found zero changed alpha channels but maximum RGB error 255 on both characters. WebP still expands to full-size pixels in memory. These measurements cover individual images. Keep lossless data for normals, masks and trim. Limit any future lossy trial to reviewed color maps with PNG fallback. KTX2/Basis GPU texture compression remains unmeasured because no encoded pair and encoder were available in this trial.

### Animated models with WebP color maps

The second study changes only base color images, excluding shared normal, occlusion, emissive and roughness maps. Three.js loaded the temporary GLBs using EXT_texture_webp in Edge. The installed Maverick comparison accepted each original and flagged both required extensions (WebP and meshopt) as unsupported. The temporary models were rendered directly by the comparison harness to evaluate possible future support. No compressed asset or decoder was added to a game.

| Model | Converted maps | GLB bytes | Median parse original / WebP ms | Median through first draw ms | Peak sampled heap MB | Max channel change |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Rowan | 9 | 7,067,728 | 201 / 171 | 738 / 815 | 166 / 186 | 30 |
| Amara | 8 | 7,244,564 | 178 / 167 | 564 / 643 | 99 / 110 | 50 |

Each of three alternate captures per model preserved all 24 material signatures and the texture count. Across the rest pose and four motion samples, Rowan changed 2,198 RGBA channels and Amara 2,610 out of 1,152,000 per model. Both studies reproduced these counts. Mean absolute changes were 0.00456 and 0.01620 on a 0–255 scale. Original and meshopt captures matched exactly in this repeat. The session overlapped a film export. Smaller payloads did not improve time through first draw here. Keep the lossless originals as the supported path.

## WebGPU

The same 25 objects render as planes, orthographic boxes, perspective boxes and boxes with a sprite. Each sample includes a CPU canvas capture. Three warmup frames precede 20 measurements. Values show median / p95 ms from the Amara session.

| Scene | WebGL2 | Native WebGPU | WebGPU renderer forced to WebGL | Changed channels on native |
| --- | --- | --- | --- | --- |
| 2D | 3.6 / 5.1 | 4.9 / 6.4 | 4.8 / 18.3 | 1,710 |
| Isometric | 3.3 / 4.9 | 5.2 / 6.9 | 4.7 / 10.9 | 0 |
| 3D | 4.0 / 4.6 | 5.1 / 7.8 | 5.3 / 20.1 | 0 |
| Mixed | 3.9 / 9.5 | 5.0 / 13.6 | 4.4 / 7.1 | 0 |

The forced fallback matched the simple scenes. A GLSL ShaderMaterial drawing solid green to a target followed by a texture copy read back green in WebGL2 and black on both alternative paths. This blocks direct migration of GLSL passes like cinematic optics, paint and XR smoothing. Destroying the native test device invoked the loss callback. The animated test below checks a replacement renderer. Production recovery and custom shader restoration remain unverified. Immersive VR was unavailable. An XR session method alone does not establish headset support.

The minified Three renderer modules cost 338,908 bytes for WebGL versus 579,780 for WebGPU (79,328 versus 160,183 gzip), plus the common core of 381,124 bytes (101,305 gzip). These are module sizes before application tree shaking. Keep alternate imports confined to QA. Revisit after custom passes, ortho edge coverage, recovery, actual headset rendering and cinematic readback can match the existing renderer on target hardware.

### Animated scene recovery

The extended offline test loads one character at a time into a Three.js Scene with an opaque background. It keeps the same camera, model, textures and animation mixer through device loss. It compares the resting pose and the idle, walk, run and jump clips at 37% of their duration. Each capture includes 230,400 RGBA channels at 320 × 180. These are direct Three.js comparisons. Maverick still uses WebGL2.

The first attempt disposed shared materials after disposing the renderers. Both models failed during cleanup because material disposal notified renderers that had already cleared their state. The corrected test disposes shared assets first. Using the GLTFLoader group alone also gave inconsistent background alpha. The measurements below use an explicit Scene.

During the walk, the test records an uninterrupted frame and its successor 1/24 s later. It returns the mixer to the first time, destroys the test device, waits for the loss callback and initializes a replacement renderer. It checks the held pose and advances the existing mixer by 1/24 s. It also repeats the five-pose sequence and the four simple scenes. The harness checks for native WebGPU on the replacement so a fallback cannot count as native recovery.

In Edge 159 on AMD Radeon Graphics, all 55 joint world matrices and all morph weights matched exactly for both characters. Each renderer produced the same pixels when redrawing at the same time. The replacement native renderer matched its predecessor on the paused walk, its next frame and all five sampled poses. Loss through the two recovered captures took 1,112 ms for Rowan and 1,026 ms for Amara in one run each. The cost includes creating the second renderer and its first uploads.

| Changed channels from WebGL2 | Rest | Idle | Walk | Run | Jump |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rowan native WebGPU | 6,523 | 10,230 | 10,936 | 10,733 | 9,840 |
| Amara native WebGPU | 6,769 | 10,224 | 11,338 | 11,324 | 10,191 |
| Rowan forced fallback | 87 | 8,909 | 10,388 | 10,584 | 10,033 |
| Amara forced fallback | 77 | 9,023 | 11,007 | 11,216 | 10,390 |

A second draw temporarily zeroed morph weights on 12 Rowan meshes and 10 Amara meshes. The walk still differed from WebGL2 in 10,932 and 11,326 channels respectively on native WebGPU. The test restores every weight before continuing. The differences persist with identical joint poses and with morph targets disabled. The precise rendering cause is unresolved. The replacement renderer still returned black on the green GLSL test. Retain WebGL2 for Maverick.

### Candidate repeat · 168

The two commands above ran sequentially on Edge 159 and AMD Radeon Graphics with the Town Square installation matching the 0.14.0 archive beginning `sha512-V0praDFo`. Both comparisons used native WebGPU and exercised forced fallback. Recovery took 1,131 ms for Rowan and 1,075 ms for Amara. Both the held and advanced walk frames matched their pre-loss WebGPU references exactly. The WebGL2 comparisons reproduced every changed-channel count in the table above. The green shader probe still returned black after recovery.

Meshopt produced zero changed channels with the test decoder. Without the decoder, loading explicitly failed. Color-only WebP produced 6,594 changed channels for Rowan and 7,830 for Amara summed across all comparison frames and repeats. The installed comparison API reported both required extensions as unsupported. Keep original assets and WebGL2. Immersive XR was unavailable. No KTX2 encoder or matched KTX2 files were found in the three local project trees.
