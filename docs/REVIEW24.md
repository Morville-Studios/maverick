# Review 24 · Facial playback in Maverick 1.3.0

29 December 2026. Cinemo 0.2.0 supplied four takes for Avatarium 0.14.0-rc.1. The [controlled comparison](benchmarks/face13.csv) found **40/40 identical RGBA captures and 1,940 matching resolved weights** between installed 1.2.1 and the 1.3.0 archive. No conflicting writer was reported. These results support retaining the current public playback APIs.

## What the footage establishes

At 24 fps the 20-second comparison starts at frame 3840. Inspect 12, 156, 316 and 352 relative to the cut. At 4156 and 4192 the revised shape retains a central opening with a visible light surface. The two sides show different authored performances on the same engine. They cannot establish a version regression. The Side and Corners camera tracks match and 111 of 480 poses differ. Across all four studies all 1,920 recorded jaw samples agree with skin, dental and tongue values. At the two named frames Side submitted 0.009476609 and 0.020976781 to each.

## How to reproduce

Run [the optional browser comparison](../tools/qa/face-review13.mjs) once per isolated consumer with Playwright available to Node. Arguments are the installation directory, authorized GLB, study root and local report path. Keep reports outside the source tree. Model SHA-256 8c25094ad5e851f50c0404605c191a1b5d039f85a6390970bfdf9414bbca153d. Use the same browser and GPU. Compare every row except elapsed time.

The minimal fixture uses the four recorded pose and camera tracks, frames 4142–4144, 4156, 4192 and 4232–4234, then seeks back to 4192 and 4156. It isolates the face in a neutral body pose with the same 960 × 540 realistic camera, 165 mm lens, sun, two point lights, ambient illumination and material inputs across both builds. No audio, venue, directed body movement or encoding. The 40 samples include repeated times. They do not reproduce the entire directed take.

Edge on RTX 3060 reported 28,723,612 geometry bytes and 106,168,320 estimated RGBA8 texture bytes in both cases. Lower median capture times were 18.0 and 10.8 ms in this single ordered comparison. This includes readback and does not qualify as a speed benchmark. The independent track check matched 186,240 scoped weights per package in forward and reverse key order.

## Integration decisions

- Cinemo can use `facialTrack3D` from `@morvillestudios/maverick/production` for authored seconds or frames. Supply the exact onset, peak, end of hold and release. Use smooth, hold or linear outgoing segments. Key anticipation on the timeline. Pause by sampling the same source time. Stretch by changing the source clock. Always start with the original actor. Preserve short closure keys and explicitly sample contact times for diagnostics when an output frame skips them.
- Use scoped `meshMorphs` for components sharing a target name. Combine relative expressions with a mesh mask and keep one replacing writer per target. With `inspectMorphs` enabled compare `readMorphs` writers, conflicts and final weights after submission with `readGeometry`. Broad contributions accumulate before reporting. Inspect writer values before clamping. Keep sparse correction handling and authored intensity in Cinemo until verified separately.
- The [independent dental test](../packages/render3d/test/contact-grid13.test.mjs) exercises four meshes, smooth attack, sustained hold, release, retiming and reverse at 24, 30 and 60 fps. The supplied model has a single dental mesh. Avatarium must supply separable geometry or authored corrective targets for additional motion. Play an authored corrective as its own channel. No dependency graph was supplied. Do not infer oral anatomy or darken enamel by name.
- Keep the existing production comparison and fallback. Matching frames do not prove ideal cavity shading, independent lateral contact, or artist acceptance. Remaining controls include the full directed pose and light and normal isolation. Generic recovery and playback checks are separate. No new workaround can safely be retired from this comparison alone.

## Additional Review 24 exports

[Per-frame results](benchmarks/face13-rigs.csv) cover another 120 matched captures. Supply the model SHA-256 as the fifth argument to shift the original camera track by a constant offset from the rig's eye midpoint. Both builds received identical target positions for each rig. These runs measure transfer of the same authored curves. They do not rate the suitability of one character's performance on another.

| Rig | Exact images | Matched final weights | Lower median capture ms, 1.2.1 → candidate | Geometry / RGBA8 texture estimate in bytes, both builds |
| --- | --- | --- | --- | --- |
| Berry | 40/40 | 1940 | 13.0 → 12.0 | 9694868 / 218103808 |
| Contrast | 40/40 | 2100 | 7.2 → 10.1 | 7876464 / 121634816 |
| LuNYX | 40/40 | 1940 | 12.5 → 12.0 | 7652496 / 155189248 |

- Berry SHA-256 da48bec005ccf22302e6e3d198defe086aeb268e563ea99e27c641883844036e
- Contrast SHA-256 a23eee90e1098d8230ee63b876e34898f01d53a7de2e3c0c9fb429a552ba3fb2
- LuNYX SHA-256 d8f90dd2be0b82a905020b6ff082ed8645839c8091ddaaf9cdb4e473a21b20a1

Including the original fixture gives 160/160 images and 7,920 final weights. The contrast rig has an extra mesh driven by the jaw. The candidate took longer on its single capture run. No optimization conclusion follows from this short test. Preserve the separate [sustained preview failures](benchmarks/camera13.md).

## Interrupted capture

Pass `--loss` to the same fixture. On both 1.2.1 and the candidate, for each of the four rigs, the test lost the WebGL2 context just before the Side capture at 4192. Each capture rejected the interrupted frame. The host discarded all 34 prior captures and restarted on a fresh viewport. All eight restarts matched the corresponding uninterrupted run across 40 frames each, including the camera, final weights, writer flags and image hashes. Reported geometry and texture estimates matched at the end. This checks full restart at a frame boundary. The separate take13 exposure test covers loss partway through a shutter.

## Lighting isolation at 4156 and 4192

The same two Side frames on the RTX WebGL2 path used the visible dental mesh ID as a mask. Run the existing face review with `--lighting`. The 860 and 1,509 selected pixels and both builds' measurements agreed. These are means of displayed RGB channel values on the 0–255 scale, without exposure compensation.

| One change at a time | 4156 | 4192 |
| --- | ---: | ---: |
| Authored lights | 97.09 | 96.69 |
| Disable shadows | 97.09 | 96.69 |
| Disable skin normals | 97.09 | 96.69 |
| Remove sun | 65.53 | 65.50 |
| Remove ambient | 52.49 | 51.71 |
| Remove point lights | 95.82 | 95.62 |

The original peaks were 120 and 126. Only the skin carried the normal texture. The teeth and tongue had neither a normal texture nor emissive output. Check light levels and authored contact before changing materials. These frames provide no basis for a global dental tint or an automatic correction to a speaker's expression.

## Orthographic restoration control

Tested the original round182 Celia (619ecd68) at 2.10 seconds and round234 Berry (b8842a89) at 1.25 seconds on face_vowelBaseline. The 360 × 360 WebGL2 session used the supplied landmark scale and the original ambient and directional lights. For each of four directions, repeat the original, in-memory dark enamel and restored original 12 times. Compare raw WebGL bytes, source-over canvas readback and replacement readback separately.

Both 1.2.1 and the clean 1.3.0 installation restored all 96 samples exactly on all three paths. Darkening changed 3,843 front-view channels for Celia and 4,014 for Berry, zero in both 90° profiles. This fixed-time test did not reproduce the reported single-level profile change. It excludes the longer preceding animation and application workload. Keep the original guard and missed-presentation reports. No authored model or cue changed.

## Additional proportion controls

The original male (48b753b1) and narrow (a271b19a) round182 exports each matched 40/40 RGBA images and 1,940/1,940 resolved weights between 1.2.1 and the installed integrated candidate. Use the optional expected SHA-256 argument to reframe these diagnostic fixtures. These comparisons add 80 images and 3,880 weights. They test transfer of the supplied curves and do not certify a character's articulation.
