# Maverick 1.2.0 · Independent facial playback

**Planned scope only.** All five checks are open. Wait for owner authorization before implementation. The active 1.1.0 release remains unchanged.

## Problem and existing support

Cinemo's Celia X export uses the same jawOpen name on skin, teeth and tongue. A shared actor weight drives every matching target. Cinemo temporarily renames the teeth target to jawBite in a playback copy. The comparison video also includes lip corner corrections, so the video alone cannot establish a playback defect.

Reuse [facialTrack3D](CHARACTER-EFFECTS.md), its relative mode, morphMask and jointMask, Actor3D.morphs and morphOffsets, AssetInfo.meshes and readGeometry. The current track sampler supports additive contributions and masking by target name. Geometry inspection returns per-mesh names, weights, positions and normals. The gaps are independent mesh addressing, remapping and attribution of competing inputs.

## Acceptance criteria

- [ ] **F12-01 · Independent control.** On one unmodified three-mesh fixture with shared jawOpen names, set skin, teeth and tongue to 0.5, 0.2 and 0.35 simultaneously. Read back each value. Test explicit zero after a nonzero value, half strength, removal of the override, and a second actor sharing the asset. Unscoped callers retain shared-name behavior.
- [ ] **F12-02 · Runtime remapping.** Route jawBite to jawOpen on Character_teethMat alone. Keep Character_bodySkin and the tongue on their existing channels. Verify source bytes and loaded target names remain identical. Reject ambiguous or missing bindings without partially changing the active pose. Compare against a known independent dental curve.
- [ ] **F12-03 · Masked additive layers.** Combine an authored clip, speech, smile, blink and joint IK. Verify gains of 0, 0.5 and 1 against calculated weights, including overlapping channels, omitted targets and removal of a layer. Preserve the existing actor-wide path and prevent accumulation when sampling a frame twice.
- [ ] **F12-04 · Inspection.** Identify actor, mesh, authored target, remapped channel, contributing clip or layer, applied contribution and final weight. Distinguish intentional addition from competing absolute overrides. Verify reported values against readGeometry and confirm that inspection leaves playback unchanged.
- [ ] **F12-05 · Playback and migration.** Test jawOpen, mouth_O, mouth_U, smile, seal and blink at frames 425, 428, 430, 433 and 435 at 24 fps, then seek back to 430. Compare forward playback, independent seeks and repeat samples against authored fixture values for weights, positions, normals and attachment transforms. Include two actors, simultaneous layers and IK. Record tolerances before implementation and report maximum errors. Run the browser checks on supported WebGL2 and WebGPU paths using an isolated install of the packed package. Document public imports, examples, limitations and rollback.

## Ownership and compatibility

Follow [ADR 0043](adr/0043-product-ownership.md). Extend existing playback through @morvillestudios/maverick. Leave API spelling, binding lifetime and conflict precedence for design review. Preserve existing assets and APIs. Avoid a second animation system or model-specific engine code.

Cinemo can retire the dental name rewrite only after it confirms equivalent isolated vowels and keynote playback. Keep its performance timing, oralPose direction and dental weight choices. Preserve the temporary cornerMotion correction until Avatarium supplies and verifies the authored replacement. Avatarium owns facial anatomy, correctives and rig construction. Maverick uses a minimal fixture and leaves production film verification to Cinemo.

See [MAV-158](engineering/tasks/MAV-158.md) for order and verification.
