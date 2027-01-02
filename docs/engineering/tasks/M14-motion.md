# CIN-MOTION-01 and CF-MAV-ANKLE-01

31 December 2026 · [M14-05](../../SPEC-1.4.0.md#m14-05) and [M14-06](../../SPEC-1.4.0.md#m14-06) · Candidate engine checks, with visual and consumer gates open. This continues the [four-product checkpoint](CONSUMER-CHECKPOINT.md) and [ankle request](CF-MAV-ANKLE-01.md). The 1.4 planning IDs carry into the breaking renderer release.

## Decision and delivery

Use the existing Three.js 0.180.0 math, `bindPose3D`, `bindLoadedMotion3D`, `evaluatePose3D`, `facialTrack3D`, `constrainLimb3D` and `limitJointRotation3D`. The [upstream release list](https://github.com/mrdoob/three.js/releases) showed r188. [Quaternion](https://threejs.org/docs/pages/Quaternion.html) and [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) already cover normalized rotation math and clip evaluation. [CCDIKSolver](https://threejs.org/docs/pages/CCDIKSolver.html) adds an iterative chain solver but does not certify sole support or resolve authored signed terminal limits after layering. Changing the renderer dependency would affect every consumer without resolving these two gaps.

The reviewed OpenRigLogic MIT C++ evaluator separates controls, joint groups, blend shapes and corrective calculations. The current inputs contain GLB rigs and authored tracks. No approved compatible DNA fixture or measured benefit warrants an additional host, conversion step or dependency. Keep capture processing and corrective authoring in Avatarium. Keep the timeline, grips, layer intent, paths and shots in Cinemo, game-specific support choices in the game and generated preview tooling in Maverick IDE.

Use the public `@morvillestudios/maverick/production` entry point.

- Supply `plantFoot3D(pose, {...target, endLimit})` when an authored terminal range exists. Use its metre `error` against the blended reach target and radian `alignmentError` against the ground normal. Reject a required full plant if either exceeds the supplied tolerance. Keep a deliberate toe pivot or release under host control. No built-in human angles. Missing range means unverified. Weight zero preserves the input and emits no offsets.
- Supply `evaluatePose3D(info, actor, sample, {seconds, layers, constraints, limits, diagnostics:true})` to apply a joint-to-limit map after all contributors. Return a fresh absolute pose from the same sampler each time. Use the resulting actor for drawing. Inspect writer IDs, effective weights and final transforms. Conflicting active IK writers are reported together. Baked and exclusively masked clip channels stay protected. A correction can move a descendant, so inspect the resulting support and grip again.
- Use `inspectJointPath3D(times, time => localXYZW(time), {limit, tolerance, maxTravel})` on increasing seconds including authored keys, extrema and fractional samples. Angles use radians. Set `shortest:true` only on a directed single arc. An explicitly authored turn can require more travel. A sampled result says nothing about omitted turns between identical keys. Missing ranges stay unknown.
- Use `measureSupport3D(windows, times, (time,id) => stagePoint(time,id))`. Supply metre positions from final geometry or sockets, one closed interval per intended support, explicit plane anchor, normal, tolerances and optionally a conservative stage-space speed bound in metres per second. Report maximum tangent slip, signed clearance extrema and first sampled failure. Missing windows or insufficient between-sample bounds leave continuous contact unknown. This diagnostic never changes the pose.

## Independent checks

Node 22.12.0, isolated TypeScript output, no shared build. After a regular renderer build the same checks run with

```sh
node --test packages/render3d/test/motion14.test.mjs packages/render3d/test/support14.test.mjs packages/render3d/test/pose-evaluation.test.mjs packages/render3d/test/joint-limit13.test.mjs
node packages/render3d/test/motion14-replay.mjs "<licensed fixture>/Production/Native"
```

13/13 unit cases passed. Fixed synthetic checks use 1e-6 radian/metre comparison allowance for Float32 transforms, 1 mm bounds on fixed stage witnesses and deliberate 25 mm displacement or ±5 mm clearance failures. These are regression controls only. The generic actor exercise covers additive and masked turns, a constrained hold, a separate oscillating joint, a protected channel, 10 ms mouth envelope, eye and expression changes, absolute seeks, pause, reverse and reopened inputs at 24/30/60 Hz with half frames. Root extraction retains 0.81 m over one second and repeated reads consume no extra travel. The long-turn control detects a forbidden full turn and distinguishes a keyed 270° path from a 90° alternate.

Both mirrored 420 mm chains matched the unbounded 1.3.1 offsets exactly. With the producer's −30° test cap, `plantFoot3D` now agrees with the bounded reach. The remaining angular gaps explicitly reject two impossible flat contacts on each side.

| Hip height | Previous pitch | Constrained pitch | Alignment gap |
| --- | ---: | ---: | ---: |
| 800 mm | −17.75° | −17.75° | 0° |
| 500 mm | −53.47° | −30° | 23.47° |
| 240 mm | −73.40° | −30° | 43.40° |

The independent read-only replay verified the QA040 surface and VR130/121 and 130 copies by SHA-256. The recorded 1.3 s in-place stride follows the original 0.81 m/s direction with unchanged marks, offsets and headings. At 24 fps with half frames through frame 32, the two actors' left/right low-vertex observations were 67.36/207.31 and 102.50/105.53 mm. Four injected 25 mm shifts failed. No stance events were transferred from another motion. The records show 441 and 417 head overlaps, 107 photographer hand frames and 55 stride/jab channel overlaps on frames 638–647. Those counts identify review points only.

In a separate CPU-only probe the candidate loaded all four unchanged GLBs, skipping texture decode. A synthetic masked control changed exactly the head rotation in all 260 samples. All 260 reverse pose palette reads matched exactly. The single control run took 48.7–118.3 ms per actor for 65 comparisons plus reverse reads. Retained palette arrays were 228,800–386,880 bytes per actor. These exclude loading, textures and renderer costs. There is no rendering performance or perceptual claim.

## Remaining acceptance and rollback

- Avatarium, Cinemo and IDE have 1.3.1 installed. Cat Fighters has 1.2.1. Leave installed products unchanged. Do not retire their workarounds until isolated installed checks and product-specific approval. Omitting the new limits preserves prior offsets.
- SLW-04 remains high priority. The existing source lacks approved contact intervals. Avatarium must supply the versioned heel and forefoot windows, limits, travelling reference and geometry for each footwear and rig. Cinemo must confirm intentional pivots and directed travel. Do not freeze the feet, reinterpret low vertices as soles or accept a reversing root.
- SLW-05 and the recorded-face gate still require the approved take with independent mouth, eye, gaze and head references, protected writers and tolerances. Compare native, exported, installed runtime, IDE, reopened timeline and delivered output at the same times. Record first differing transform and skin/contact errors. Check final visible frames against intermediate poses at normal speed, slow playback and stepped views.
- Cat Fighters retains the current two-fighter, four-tier real delivery and pinned-sole negative control. Repeat the crouch, attacks and transitions with actual geometry. Keep the unrelated calf deformation with Avatarium. These external visual checks and package verification are separate from the synthetic passes above.

### M14-05 · near-stationary rotations, 2 January 2027

The installed clip25 path checker reported 3.5762786865e-6 radians of travel for 121 identical readings of normalized XYZW (29, 2, 3, 4), failing a zero-travel limit with tolerance 1e-6 at sample 34. It also missed a sequence of actual 1e-9 radian steps. Three.js 0.180.0 and the [upstream Quaternion.angleTo implementation](https://github.com/mrdoob/three.js/blob/dev/src/math/Quaternion.js) use the arccosine of the absolute dot product, which loses precision near one. A fixed dead zone would hide small authored changes. Preserve the Three.js types and limits. Measure rotation with the shorter unit-quaternion chord, treating opposite signs as the same orientation. For swing correction when the scalar part rounds to unity, derive the half angle from the vector magnitude and scalar using atan2. Keep ordinary swing limiting unchanged.

The portable negative controls failed twice before the change in .artifacts/motion27-before.log. Afterward all five motion14 tests passed including the sign-flipping hold, cumulative small rotations, locked, partially limited and unrestricted local swings, full turn and detour checks. Repeat with the actual installed Rowan fixture at all half frames, backwards playback and cuts. Keep creator assets, authored poses and the original external gates unchanged.

Installed motion27 on Edge 159. The Rowan fixture covered 1,473 intermediate reads and 498 presented poses at 145 distinct times. All 353 returns matched within the unchanged 1e-6 tolerance. Maximum measured difference 1.1102230246251565e-16. The test now evaluates every half frame at 24, 30 and 60 Hz, reopens the facial channels from JSON, reverses the full sequence, then replays the original pause and cut controls. This technical result does not certify a captured production take or physical contact.
