# Maverick 1.2.0 external checks

Eight of the original nine external items remain open under their [original acceptance criteria](SPEC-1.2.0.md). They do not require a manual approval in the npm workflow. Record the build, operator, date and evidence for each result. Keep the [supplemental character checks](engineering/tasks/MAV-161.md) separate.

## Headset operator and product director

Follow the [Town Square procedure](../examples/spatial/town/PICO-4.md) on the original standalone PICO 4.

- [ ] PERF-08 — Record supported features, both eyes, peripheral visibility, UI, picking and motion. Gaze needs support and consent.
- [ ] FIX12-03 — Save original and adaptive reports separately. Verify three entries per set, five continuous minutes with three original walkers at native 72 Hz, at most 1% missed refreshes and owner review of head turns and clarity.
- [ ] FIX12-04 — Verify three entries each for Full and Sharp, first visible stereo frame, actual dimensions, antialiasing and clean exits.
- [ ] FIX12-05 — Verify controllers, hands, tracking recovery and denial fallback. Save ten cycles per supported input without duplicates or stuck actions.

## Device QA

Use the [held-out device procedure](benchmarks/device-matrix12.md).

- [ ] DS12-06 — Compare predicted and actual results per platform and limiting resource. Require zero false minimum passes on the approved matrix.
- [ ] DS12-10 — Capture at least 15 uninterrupted minutes per profile. Inspect first, last and intervening windows independently.

## Visual review

- [ ] PERF-12 — Product director reviews [native, spatial and temporal playback](benchmarks/runtime-options12.md#review-resolution-changes), including motion, hair, transparency, cuts, recovery and UI.
- [ ] FIX12-08 — Avatarium supplies matching authored maps and motion references. Maverick QA and the product director reconcile the [eight character outcomes](benchmarks/portrait11.md#acceptance-review), including the ten visual decisions and device evidence.

## After publication

- [x] REL12-01 — [Automatic registry verification](https://github.com/Morville-Studios/maverick/actions/runs/52295587546/job/161734695173) completed on 2026-12-28 at 12:45:44 UTC for `@morvillestudios/maverick@1.2.1`, commit `b7092e2b5a1c5ebcb4b8c4b0956655f42e4770fe`. The job verified the manifest, uploaded one archive, waited for availability and installed the exact package using a fresh cache. The [release script at that commit](https://github.com/Morville-Studios/maverick/blob/b7092e2b5a1c5ebcb4b8c4b0956655f42e4770fe/tools/qa/npm-release.mjs) requires the [public import checks](https://github.com/Morville-Studios/maverick/blob/b7092e2b5a1c5ebcb4b8c4b0956655f42e4770fe/tools/qa/check-npm-consumer.mjs) and installed guides to pass. Recorded integrity was `sha512-a52gg3dHNAkWiWDopg4fN5gRSRJyGtJa7wopRA9SG6ewow/hOhGV59KOS/xRAFzNxLxb96VVc9dTe1uKNY0uCA==`. The 1.2.0 milestone shipped under the 1.2.1 package version. Later working-tree changes are outside this evidence.
