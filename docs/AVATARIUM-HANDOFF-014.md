# Preserving the garment work for Avatarium

**Keep all working implementations, tests, fixtures and original assets.** The [ownership decision](adr/0054-garment-ownership.md) pauses specialist development in Maverick. It does not authorize cleanup, deprecation or a cutover. This is a handoff inventory. No code has moved to Avatarium.

## What Avatarium can reuse

| Work preserved in Maverick | Where to inspect | Migration responsibility |
| --- | --- | --- |
| Control cages, pinning, deformation, normals and attachment sampling | [GarmentCage3D](../packages/render3d/src/garment-cage.ts) and [secondary mesh](../packages/render3d/src/secondary-mesh.ts) | Call the existing public surface for compatible sessions. Keep garment binding, drape and motion presets in Avatarium. |
| Full triangle tests, obstacle ordering, welds, self-contact and fold strategies | [GarmentLayer3D](../packages/render3d/src/garment-layer.ts), [fold correction](../packages/render3d/src/garment-fold.ts), [bounds](../packages/render3d/src/garment-bounds.ts) and [contacts](../packages/render3d/src/cloth-contact.ts) | Preserve the recorded behavior for replay. Compare Avatarium's existing fit against the results before moving any specialized rules. Keep general geometry queries in Maverick. |
| Combined fit, shoe and band guides, split passes and panel checks | [Comparison driver](../tools/qa/compare-garments.mjs), [stage checks](../tools/qa/garment-stages.mjs) and [residuals](../tools/qa/garment-residuals.mjs) | Research code for an Avatarium adapter. Preserve case ordering, topology and the independent audit. Never import this driver into a shipping application. |
| Bind-space conversion, rigid components, flexible trim, laces and placket | [Mounted case](../tools/qa/garment-mount-case.mjs), [snapshot driver](../tools/qa/garment-mounts.mjs) and [editor views](../tools/qa/garment-editor-views.mjs) | Avatarium owns attachment weights, fitted offsets, inverse conversion, fit checks and baking. Compare each restored pose with the input fixture. |
| Shape, fabric response, worker throughput and visual evidence | [Study and reproduction](GARMENT-SHAPE-014.md), [fabric controls](../tools/qa/compare-fabric-response.mjs), [shape metrics](../tools/qa/garment-metrics.mjs), [worker trial](../tools/qa/garment-concurrent.mjs) | Use the recorded trade-offs and failures when choosing between native and candidate behavior. Offline throughput does not establish interactive latency. |
| Regression cases | [Secondary contacts](../packages/render3d/test/secondary-contact.test.mjs), [physics](../packages/render3d/test/physics.test.mjs), [wardrobe playback](../packages/render3d/test/rig-wardrobe.test.mjs), [outfit](../packages/render3d/test/avatarium-outfit.mjs) and [fabric](../packages/render3d/test/avatarium-fabric.mjs) | Retain engine compatibility tests here. Avatarium should own its fit and bake acceptance suite. |

## Evidence at the pause

The existing trial used Node 22.24.0 and local archive 75, identified by SHA-512 beginning 6V7TN+35. This is a local build identity. A version number alone cannot identify the fixture. See the [sequence procedure](GARMENT-SHAPE-014.md#full-sequence-mounted-outfits).

- Each wardrobe produced 540 distinct panel hashes. Cold and prepared panel hashes, mounted results and contact records matched. Both had zero residuals in the tested game-body panel and mounted checks. Six inverse conversion retries occurred in the newer wardrobe and three in the original. Maximum panel coordinate error was below 0.00000012 m.
- The independent audit covers panels, body, mounted items against panels and their immediate parent, and lace self-contact. It does not cover every pair of separate accessories. The uncut authoring body still has contacts.
- Keep the earlier four-tick material comparison distinct from the full-sequence test. The follow-up editor comparison with the full-sequence setup stopped on a mounted hash mismatch. The original native strain control also failed its contact assertion. Preserve these cases. Visual parity and live fitting speed remain unproven.
- A private preservation bundle in the working machine's Maverick artifacts contains a source snapshot, the measured archive and selected diagnostic records. It is excluded from npm and Git. Do not distribute private data. The source paths above remain in the working tree for the owner's commit. Preserve new files as well as tracked modifications.

## Cutover checklist for the owners

1. Avatarium inventories its existing garment code against this table. Record which features already work better, which can call a public Maverick API and which specialized logic merits migration. Avoid copying a parallel engine or keeping two active writers.
2. For any approved transfer, preserve provenance and tests. Port only the missing specialist behavior through Avatarium's own fitting interfaces. Keep old saves and the original package lock available. No dependencies on Maverick source paths.
3. Reproduce difficult poses, full sequences, uncut and exported meshes, editor views, seek, bake, GLB reimport and live latency. Compare each contact class, hashes, shape and pictures independently. Record differences and owner acceptance per feature.
4. Maverick verifies generic rendering, playback, collision queries and performance with exported assets. Cinemo checks the same assets in directed shots. Keep original paths usable for rollback. No retirement without a separate owner decision.
