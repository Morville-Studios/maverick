# Cinemo optics and material controls for 0.14.0

## What explains the highlight count

The two [Night Desk measurements](RENDER-COMPARISONS.md) are reproducible on the same PC. Changing only the ANGLE rendering backend in the isolated Cinemo study reproduced both counts on published Maverick 0.13.0 and Edge 159.0.4402.78. The recorded renderer strings identified Radeon D3D11 and Vulkan SwiftShader. This isolates a backend-dependent difference. It does not identify the particular shader instruction or driver behavior.

At movie time 6.1 s (Report time 4.5 s), the test uses detail on, raw temperature 0.62, practical 15, rim 1.65 and exposure −0.16. Count all pixels with each RGB channel at least 150 in the 20 × 50 rectangle beginning at (725, 110) in the 1280 × 720 canvas before encoding.

| Control | Radeon | SwiftShader |
| --- | ---: | ---: |
| Bright | 237 | 28 |
| No practical | 237 | 25 |
| No rim | 0 | 0 |
| Only coilMat anisotropy disabled | 0 | 0 |

Keep Cinemo’s selected material and shot settings. Pass the per-material override through the existing cinematic panel as `surfaces: { coilMat: { anisotropy: 0 } }` when requested. No global lighting adjustment is necessary. The Last Stand armor shot at 58.5 s was byte-identical with and without this override on Radeon.

## Focus and transparency

All 14 Bedtime Record focus frame hashes matched the saved C reference on Radeon. With `depthAwareFocus: true` at 4 s, 2.12 m focus and 2.10 aperture, mean absolute RGB error relative to the sharp control was 0.47923875432525953 on the glasses and 16.19333333333333 on the wall. At 3.95 and 4.05 s the two focus modes differed by 8.464 and 7.825 levels respectively in the same temple and hairline crop. These are mode differences, not an improvement score. Use the saved native frames for visual inspection. The separate transparent pane with depth writes disabled gave (48, 103, 127), distinct from opaque (72, 161, 188) and removed (35, 66, 90). The character's eyewear itself is opaque.

The 0.14.0 candidate beginning `sha512-V0praDFo` reproduced these measurements and all eight highlight counts on Edge 159.0.4402.78. The software comparison used SwiftShader on the same PC. Use a matched rendering backend for each reference.

## Repeat privately

1. Use separate disposable snapshots of the current Cinemo working tree with the same three editable projects and assets. Record the package integrity, browser, Three version and ANGLE backend. Use only the installed public package. In the disposable controls harness enable the modern cases for the candidate as well.
2. Run Cinemo's `studies/maverick13/controls.mjs` with the filter `desk|bed|stand` and `glass.mjs` in a fresh REVIEW_OUT folder. Repeat the desk controls with the additional browser flag `--use-angle=swiftshader` in another folder. Preserve native PNGs, raw canvas hashes and the renderer name. Use the unmodified director settings for saved output.
3. From Maverick run the following with FFmpeg available. Supply paths to the original Radeon C control JSON, fresh Radeon frame folder, fresh glass JSON and optional fresh SwiftShader frame folder. The comparison is strict for the saved reference device. On another device establish paired references before interpreting results.

```sh
node tools/qa/compare-optics.mjs controls-C.json hardware hardware/glass.json swift
```

The comparison checks hashes of the named controls, every second pixel of the original glasses and wall regions, both moving frames, all four hair conditions, armor equality and pane separation. It does not test an entire film. Keep new looks separate from this compatibility check. To roll back the local look, clear the material override or disable the shot's depth-aware setting. Preserve the director's original data.
