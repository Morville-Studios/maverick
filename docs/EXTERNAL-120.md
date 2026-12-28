# Maverick 1.2.0 external checks

These nine open items retain their [original acceptance criteria](SPEC-1.2.0.md). They do not require a manual approval in the npm workflow. Record the build, operator, date and evidence for each result. Keep the [supplemental character checks](engineering/tasks/MAV-161.md) separate.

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

- [ ] REL12-01 — Release owner records the [automatic registry verification](engineering/npm-release.md) for the published version, including the tested archive integrity, fresh install, public imports and installed guides.
