# R13-08 / CF12-02 · Recovered coverage, 29 December 2026

**Keep the shipped solid fallback.** Input recovery is complete. The first reverse seek reproduced the symptom on three packages. The magnitude differed from the original 141 changed channels with a maximum difference of 50. No engine shader substitution is justified by that symptom.

## Matched inputs

Cinemo's read-only recovery check passed under Node 22.12.0. Model SHA-256 ca61682cec472b61fd2e19d47b787d319775d1e60f350d06af4ba8749fb9d326. Coverage SHA-256 039574829c9e37076e391a716cedec24be9d1fe795e660fc7b8feb35befab859. Only green changed, from 255 to 0–252. All 16,384 linear UV0 texels matched the other archived channels and every flow byte. Use the unrounded strand value.

Mount each variant separately with the original Presenter edit, first shot, camera, exposure, lighting, rig and quality profile. Keep the [original timeline and crop](../ROADMAP.md#cinemo-hair-coverage-investigation). Reset history on discontinuities. Test the host draw and [camera bank control](../../packages/render3d/test/profile-controls13.mjs) separately. Supply the original solid profile on both mounts and pass the recovered base64 string as coverage only on the partial bank run. Record all six comparisons including failures. [Per-frame counts and SHA-256 hashes](coverage13.json) cover first occurrences in time order. Studio and copy are host paths. Direct and soft are bank capture paths.

## What changed the result

Edge WebGL2, ANGLE D3D11, RTX 3060 driver 32.0.16.2147. At 1920 × 1080, crop (1210,118) size 480 × 576, the first return from 7.4 to 1.3 s changed 401 channels by up to 57 on 1.1.0, 1.2.1 and the 1.3.0 candidate. Solid had zero at this return. With replacement compositing all three partial runs returned exactly at 1.3 s. Other times still differed, including 20 channels by one level at time zero.

A normal source-over draw preserves part of the previous image beneath translucent pixels. Resetting the scene history does not clear a host canvas. Cinemo should replace a complete base frame on a dedicated, unclipped same-size canvas, then draw overlays normally. Preserve source-over for intentional layers.

~~~js
ctx.save()
try {
  ctx.resetTransform()
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'copy'
  ctx.drawImage(surface, 0, 0)
} finally {
  ctx.restore()
}
~~~

For exact comparisons use camera bank capture before canvas compositing. Keep the original map and antialiasing. Disabling alpha-to-coverage in a local control worsened the first return to 598 channels, maximum 177. A fixed width still changed 218. Neither trial shipped.

## Raw camera bank results

| Renderer | Package | Partial exact | Solid exact | Motion outliers partial / solid |
| --- | --- | --- | --- | --- |
| RTX | 1.1.0 | 6/6 | 6/6 | 11251 / 10777 |
| RTX | 1.2.1 | 6/6 | 5/6 | 11251 / 10777 |
| RTX | 1.3.0 | 6/6 | 4/6 | 11251 / 10777 |
| SwiftShader | 1.1.0 | 6/6 | 6/6 | 12317 / 11845 |
| SwiftShader | 1.3.0 | 6/6 | 6/6 | 12317 / 11845 |

The RTX solid misses were one channel by one level each at 7.4 s and 1/24 s. Disabling dithering did not reliably fix them. Keep the zero tolerance. Motion counts are absolute changes above 32 between the first two samples. Neither variant added outliers against its own baseline. First and second frame hashes match 1.1.0 for each variant and differ between variants. Later timestamps differ between package versions. The partial map remains visibly distinct numerically, with tip appearance pending owner review.

At 960 × 540, 1.3 s, the candidate used filters 0,0,1,1,0,1,0,1. All six repeated comparisons per variant were exact on both renderers. Switching filters changed 606 partial and 286 solid channels on RTX, 756 and 441 on SwiftShader. Keep this separate from the full-size repeat verdict.

## Dedicated offline export · 29 December 2026

Installed 1.3.0 archive SHA-256 `82bb51502cf2054ad9c44b656587c3c2c5ef76958386cd6d729b5586b672ec8e`. RTX 3060, original export, same times, crop and threshold as above. Each output averaged four spatial samples. All six full-size repeat comparisons passed for each coverage input. Partial had 6,367 motion outliers and solid 5,887. Both are below the respective ordinary 1.1.0 counts with different sampling. This comparison does not isolate a shader change. At half dimensions all six repeats per input were exact, with 615 partial and 281 solid channels changing between filter settings. Tip appearance still needs visual review. Keep the original ordinary WebGL2 findings and the fallback separate.
