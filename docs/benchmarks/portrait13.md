# Moving portraits and local shadows · M3/M4

## Decision evidence · 2026-12-28

The installed runtime uses Three.js 0.180.0. Keep alpha to coverage on multisample targets. Test cast shadows separately because their cutout threshold differs from filtered display coverage.

- Three's standard PBR path already handles roughness and normal variation. A second rendering library would create another shading and texture ownership path. Full supersampling adds pixel cost and history-based filtering needs motion vectors and cut invalidation. Evaluate optional local footprint filtering on the existing portrait program first. Preserve source texture handles, color, geometry, default variants and the legacy missing-map path.
- Reuse Three's [shadow cameras and bias controls](https://threejs.org/docs/pages/LightShadow.html). Character focus can clip an overhead caster along the light axis. Extending just that axis trades a little depth precision for coverage while retaining lateral resolution. Independently test local shadows with the directional sun disabled. No new solver, persistent render target or external dependency.
- Before adoption, compare 1.1.0 with the installed candidate and disabled controls on the same hardware. Reject any lost repeated crop, changed disabled fallback, persistent shadow after caster removal or camera-state leak. Preserve the existing flat shadow tolerances. Roll back the optional controls independently. Artistic approval and sustained timing remain separate from deterministic fixture results.

## Using the controls

Use the WebGL2 viewport and the existing `resolvePortrait3D` export from `@morvillestudios/maverick/production`. The actor owns the returned descriptor and the caller owns the loaded linear UV0 textures. Keep the original descriptor for older readers, which reject unknown fields.

```js
const portrait = resolvePortrait3D({
  version: 1, quality: 'quality',
  materials: {
    [materialName]: {
      role: 'hair', coverage: 'strands', flow: 'tangents',
      coverageFilter: 1, specularFilter: 1
    }
  }
}, { strands: coverageTexture, tangents: directionTexture }, asset.materials)
const actor = { ...sourceActor, portrait }
```

Start with both fields omitted. If cutouts crawl in motion, increase `coverageFilter` from 0 toward 1 and inspect the silhouette on an MSAA target. Four rotated subpixel opacity tests estimate the covered fraction before alpha to coverage. Single-sample targets cannot represent the same fractional coverage. Keep linear filtering and suitable mipmaps for production textures. For sparkling direct highlights on balanced or quality realistic hair use `specularFilter`. It averages the light response of four neighboring directions instead of averaging opposing vectors. It does not create a specular lobe on cel surfaces. Positive controls add texture reads and can select a new shader variant. Prepare the intended profile before a take. Neither field adds a history buffer or changes the mesh. Missing coverage or direction textures still select source hair. Depth, ID and shadow passes keep their cutout tests. A fractional beauty edge need not be identical to a single shadow texel.

For overhead occluders beyond the focused directional shadow, extend `frame.sun.shadowFocus.casterReach` toward the light in metres. For example `{center: [0, 0, 0], size: 1.4, casterReach: 1.5}` retains the 1.4 m lateral footprint. Use the shortest reach that covers the caster to conserve depth precision. An object outside the lateral footprint still requires a wider focus or another light. Omit the field to restore the original cube. Explicit point and spot lamps with `shadows: true` now activate shadow mapping for their panel even without sun shadows. Both the object and receiver must participate. Disable casting on each lamp to restore the prior unshadowed image in scenes relying on that omission. Area and sky lamps do not provide this shadow path. Compare normal bias, depth bias and actual bounds separately.

## Functional results

Compared installed 1.1.0 against the isolated local renderer on Windows, Edge 159, WebGL2, ANGLE AMD Radeon Graphics 0x1638 D3D11, driver 31.0.12027.9001, Three 0.180.0, DPR 1, exposure 0. Run `node packages/render3d/test/browser.mjs --render-suite=portrait13` and repeat with `--render-suite=shadow13`. Set `MAVERICK_RENDERER_DIST` to the absolute baseline package's dist/render3d directory and append `--baseline11` for old controls. Reset the variable before checking local output. Keep `material11` and `shadow12` as independent guards.

The synthetic card deliberately alternates directions and alpha at high frequency with nearest sampling. Compare the same surface samples in five orbit frames at indices 4198–4202 on a 24 fps clock. Count red channel changes over 32/255 among 32,768 reprojected frame-to-frame comparisons. The 720p frames are reduced to 960 × 540. The probe isolates fragment aliasing, without motion history or emitters.

| Render size | Look and source | 1.1.0 | Candidate off | Candidate on |
| --- | --- | ---: | ---: | ---: |
| 960 × 540 | Cel coverage | 14,785 | 14,785 | 11,927 |
| 960 × 540 | Realistic coverage | 14,494 | 14,494 | 11,093 |
| 960 × 540 | Realistic directional specular | 16,394 | 16,394 | 1,220 |
| 1280 × 720 | Cel coverage | 14,706 | 14,706 | 6,982 |
| 1280 × 720 | Realistic coverage | 14,274 | 14,274 | 5,935 |
| 1280 × 720 | Realistic directional specular | 10,751 | 10,751 | 423 |

Native specular peak fell from 188 to 169 red levels. No measured clipping. Run the candidate with `--baseline11` to preserve the original sequence for the disabled column. With interleaved filter changes its reduced realistic coverage control gave 14,243 outliers. The small sequence dependence after downsampling remains unresolved. Do not infer byte parity from reduced captures. Six repeated 1080p seeks per coverage mode were identical. On the curved scalp fixture, 1,624 samples darkened under a solid card, 952 under cutouts, zero after removal on both builds. Skin sweeps held albedo constant. Front red p95 was 173 at baseline, 178 with higher gloss and 185 with reduced roughness. Pore contrast rose from 2 to 9 levels. Backlit p95 rose from 84 to 95 with lower thickness. Side p95 changed from 94 to 85 with scattering disabled and 70 under reduced fill. Both versions matched and no tested crop clipped.

The 400 × 400 curved receiver test used both lamp directions and five positions each. On 1.1.0 the central 12 × 12 patch had zero samples darkened by over 15 levels for either local light with the sun absent. The correction darkened all 144 in every frame. Directional near contacts retained all 144. The overhead control outside focus gave zero until the 1.5 m extension restored all 144 in both directions. Removing the caster or disabling reception left zero unexpected changes. Keep the flat edge and motion limits in [MAV-163](../engineering/tasks/MAV-163.md).

An additional read-only check used a Studio export with SHA-256 `ca61682cec472b61fd2e19d47b787d319775d1e60f350d06af4ba8749fb9d326`, matching 128 × 128 maps and idleListen. A 1080p engine orbit sampled the [ten times](../ROADMAP.md#cinemo-hair-coverage-investigation), resetting camera history before each capture. All six repeated frames matched exactly per look on solid coverage and a disposable linear opacity taper over the final quarter of the root-to-tip gradient. With filters enabled, the tapered cel image differed from the solid control by 6,059 channel values at time zero. Seven supplied archives had solid opacity only. This does not reproduce the original partial map, historical 141-channel discrepancy, production camera or artistic review. Keep the approved fallback until those inputs are matched. No speed claim is made from these captures.

See [the recovered input and direct capture comparison](coverage13.md) for the subsequent Studio check.
