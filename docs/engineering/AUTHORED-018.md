# G035 and P25 authored style regression

Run from the repository after installation of the [immutable reference](EXPANDED-017.md) and the candidate in separate clean consumers. Both arguments identify the installed package directory, including the package name.

```sh
node tools/qa/authored-018.mjs /baseline/node_modules/@morvillestudios/maverick /candidate/node_modules/@morvillestudios/maverick
```

Omit the second argument to compare local build output. The runner checks the reference version and the SHA-256 of all installed renderer JS files in sorted path order. It checks the two original GLBs in `docs/tutorial/cinema` by hash. It bundles the same demo functions against both versions, serves only the generated entries and GLBs over an ephemeral loopback port and writes a JSON report under `.artifacts/authored018`. Use `MAVERICK_MASK_INSPECTION=1` only to inspect subject labels. Inspection omits the pass result.

## Source and measurements

- [Office](../../examples/office3d/office.mjs) uses the original room, desks, player and roster at a fixed initial pose with the roster selector held at 0.5. Distances are 5, 11 and 18 metres on the normal gameplay orbit. Transient attachments and HUD are excluded.
- [Camera study](../../examples/spatial/cinema/main.js) uses the indoor set, original actor motion and reaction at frame 84. Camera Z is 3, 4.5 and 7 metres. A 120-frame anime pan tracks motion and highlights over frames 12 through 131 at 24 fps. The transparent pass uses the demo's 1.45-radian wide lens.
- [Capture](../../tools/qa/authored-captures018.mjs) freezes 480 × 270 and 960 × 540, one physical pixel per CSS pixel and the same realistic, cel and anime panels for each engine. The 36 stills and 120 pan frames are captured with the reference first, before drawing the candidate. The reference digest covers the ordered pixel hashes. GPU and browser variation requires a fresh paired capture on each host.
- [Comparison](../../tools/qa/authored-check018.mjs) derives masks from reference object IDs and the authored node and character names. It requires nonempty Amara skin, hair and prop masks, zero changed IDs, maximum RGB error of 3 and at least 95% retention of detail pixels per capture. Details include phone, keyboard, screen, books, lamp, brass, marker, eyes, buckle, glasses, zip pull, knot, eyelets and cord tips. Retention requires both matching ID and RGB tolerance. Every pan frame is tested against its matching reference within 3 RGB units.
- The outline sample uses both ends of each subject's widest contiguous horizontal span at least 30 pixels wide. Smaller elements remain in the detail-retention test. Only anime adds ink by default. Compare with ink disabled on the same panel. For a mean darkening above 32 RGB units measure the shortest distance to an uninked interior pixel, avoiding the overestimate from measuring diagonals horizontally. Limit that distance to 10% of span width. The result applies to these sampled features.
- Compare explicit zero ink and zero outline with the same neutral studio settings, and independently with the prior version's disabled output. Omitting settings entirely selects a different lighting path. The normal realistic view is also compared exactly to its original equivalent. Alpha must match exactly on the transparency pass.

## Local result

Edge 159 on Windows, immutable 0.17.0 against local development output. Reference digest `a5948c3d9f3efb416ae1870dddf6f61cf17b99278b7a41d20874388bdc75f41a`. All 36 stills and 120 pan frames matched. Maximum subject and pan RGB errors were zero. The 9,337,032 identified pixels included 14,523 dark-skin and 25,965 hair pixels. All 399,936 marked detail pixels survived. The largest sampled ink ratio was 6.05% rounded up across 160 measurements. Alpha and disabled effects matched exactly. These automatically derived masks are documented for review. No human art approval or downstream product test is implied.
