# Cinemo migration for screen graphics

## Exposure timing

The published 0.13.0 controls used the same 1280 × 44 ticker strip at y=654 in Night Desk and Night Desk – Cel. At 4.125 and 6.46 seconds, the ticker was identical. Elsewhere, multi-sample frames changed by 100–198 RGB channels, up to five levels. In the original path the engine blends the overlay and rounds each sample to bytes before summing in linear color space. Final composition blends after that sum is encoded. Rounding and color conversion make these different operations.

For the original result, compute the layers once and pass them to the camera bank from Cinemo's viewport expose method. Use the existing index, clock, count, seed, signal and reusable target. Keep the sampler's motion evaluation, views and attachments unchanged.

~~~ts
await bank.expose({
  frame: index, rate, count, angle: 180, seed: 12, signal,
  finalScreen: layers, screenTiming: 'sample',
  target: { width, height, rgba: exposure.data }
}, sampleWithoutDuplicatingLayers)
~~~

In sample timing the engine appends the list after any frame overlays before each sample readback. Remove only the repeated addition of these same layers in the callback. Retain the shot's existing timing choice. For shots already using final composition, keep the default timing or set it to 'final'. It still submits the graphics once. For graphics that must change at shutter times, keep producing them inside the callback. Do not submit a layer through both paths.

## Text and borrowed images

Import screenTextRuns and snapshotScreenImage from @morvillestudios/maverick/render3d. In graphics.ts, load the selected font first. Replace the local Array.from split loop for a moving label with the following.

~~~ts
const segments = screenTextRuns(text, value => measureText(font, value))
~~~

Advance by run.width and draw run.text with the original clip and 2048-pixel label. The defaults cap each run at 256 graphemes and 2046 measured units. A cluster wider than the limit raises a RangeError. Preserve host decisions about typography, line direction, speed, clipping and spacing. Run boundaries prevent splitting emoji and combining sequences. Independent runs cannot guarantee shaping across every script boundary.

A decoded source can be overwritten when sampling another offset from the same video. Snapshot each borrowed frame that must survive reuse before requesting the next offset.

~~~ts
const retained = await snapshotScreenImage(source, signal)
try {
  await drawUsing(retained)
} finally {
  retained.close()
}
~~~

For a cache, transfer ownership to the cache and close displaced or discarded bitmaps after use. An aborted transfer closes an undelivered bitmap. The decoder owns the source. Retain Cinemo's decoder, cache policy and the decision about which clips share a source. The snapshot helper is optional when a source is immutable through the last draw.

## Verification

In an isolated Cinemo study on Radeon D3D11 and Edge 159, a packed 0.13.0-based candidate with the screen changes matched all twelve saved legacy exposure hashes and both caption controls. Both looks used 1/2/8 samples and a 180° shutter. The study replaced local segmentation, selected sample timing for the comparison branch and preserved the original layer path for the reference branch. Capture both branches under the existing control names. Run the full desk sequence in its original order. In a shortened cold run that omitted preceding desk controls, three frames at 6.46 s differed from the saved references by 6, 5 and 43 color channels. See the isolated comparison below.

~~~sh
node tools/qa/compare-screen-timing.mjs controls-C.json controls-deskcel.json
~~~

On Edge 159.0.4402.78 with Radeon D3D11, the 0.14.0 archive beginning `sha512-V0praDFo` matched all twelve saved exposures, both captions and both eight-sample cut controls at 4.759 s. The disposable host used screenTextRuns for segmentation and screenTiming set to sample on the finalScreen branch. The comparison now checks movie time, shot, sample count and every shutter timestamp as well as full raw canvas hashes including the complete ticker band. It rejected a one-millisecond shift in a cut sample even when the frame hash stayed unchanged. The legacy reference for this specific comparison is the branch ending in -0. Keep the normal branch ending in -1 unchanged during the separate full-film compatibility run. The isolated comparison did not replace a full-film check.

### Shortened Night Desk sequence

On the same Radeon candidate, start a fresh viewport and skip the controls before the first exposure. At 6.46 seconds both paths differed from the full sequence by 6, 5 and 43 channels at 1, 2 and 8 samples. The maximum changes were 1, 3 and 7 levels respectively. No changes occurred in rows 654 through 697. The legacy and sample-timed images matched each other byte for byte even in the shortened sequence.

A single preceding draw at 6.10 seconds reproduced the discrepancy. Fourteen draws at that time also left the one-sample discrepancy. In contrast, drawing the ordinary 6.35-second picture once before the sequence reproduced all 16 reference images and shutter times, including both branches at the cut. The same time with anime enabled also restored the one-sample reference in a separate viewport. Lighting changes alone at 6.10 seconds did not. These probes establish an order dependency outside the ticker. Keep the complete control sequence for regression checks. Do not add a hidden preparatory shot to films.

### Stable clip order for a fresh seek

Maverick samples motion at an absolute time. The mixer combines active clips in the order each actor first used them. Floating-point rounding can change if an earlier shot introduced some clips first. In the 6.46 s control the scene made the same 129 draw callbacks in the same order. Leo's bone matrices differed by up to 5.961 × 10⁻⁸. Reordering only his four simultaneous motions on the first draw reproduced the reference matrices and pixels without a warm-up draw. A four-clip list alone changed the two cut controls. Keep the complete order for each take, actor and model.

For repeatable seeks, record each distinct clip name in first-use order during the reference run. Save the order with the take. Before the first weighted sample on a fresh actor, include the inactive clips at zero weight. Use the original seconds, weights and loop flags for active clips. Later frames can use their normal motion lists.

~~~js
function firstWeightedSample(actor, order) {
  if (!actor.motions) return actor
  const active = new Map(actor.motions.map(m => [m.clip, m]))
  const names = new Set(order)
  if (active.size !== actor.motions.length || names.size !== order.length ||
      actor.motions.some(m => !names.has(m.clip))) {
    throw new Error('Check the clip order for this actor and take')
  }
  const motions = order.map(clip => active.get(clip) ?? { clip, seconds: 0, weight: 0 })
  return { ...actor, motions }
}
~~~

Use this only with weighted motions. Start from a fresh actor after switching models or restoring a take. An existing mixer retains its registration order. Keep only clips used in the take because each registered clip adds work. Rebuild the record after changing animation cues. To roll back, recreate the actor with the original motion list.

In reverse sequence, ordinary playback differed on four of the sixteen Night Desk captures. The cel take matched. Supplying each take's own order once on each fresh actor matched all 32 images and timestamp arrays across both looks with no extra draw. Never reuse the other take's list. This is a local comparison with the 0.14.0 candidate. Check edited takes and the complete film before changing a host default.

For the optional third argument to compare-screen-timing.mjs, supply a reverse-run JSON containing deskOrdered.frames and celOrdered.frames under the same control names. Include both -0 and -1 branches.

### Text and image checks

Four screen text and ownership tests passed. The renderer delivery browser check passed sample equivalence, output buffer reuse, cancellation, a borrowed canvas overwritten between two offsets, a real VideoFrame and portrait fit. A separate 360 × 640 host probe loaded a font from a private local HTTP route, measured 4,096 code points of mixed text including emoji and combining marks into 52 bounded runs and rendered a clipped run plus portrait caption. It found 1,545 bright pixels inside the clip, zero outside on those rows and 741 in the lower caption area.

Roll back by restoring the original per-sample overlays, local segmentation and image snapshot handling together with the previous package pin. Existing saved film settings require no migration.
