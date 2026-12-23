# ADR 0054 · Garment ownership and compatibility

**Decision accepted by the owner. Migration proposed.** This clarifies [ADR 0043](0043-product-ownership.md) and supersedes the garment development assignments in [ADR 0045](0045-runtime-014.md), [ADR 0053](0053-fold-relaxation.md) and MAV-146. Specialist solver development in Maverick is paused. No removal, deprecation, dependency change or asset conversion is authorized.

## Review of the public surface

Start at [physics.ts](../../packages/render3d/src/physics.ts) for the production exports. File links below point to implementation evidence. Consumers use the published package.

| Surface | Owner and treatment |
| --- | --- |
| [ContactSurface3D and ContactGrid3D](../../packages/render3d/src/contact-surface.ts), point and triangle buffers | Maverick. Generic collision geometry and queries can serve terrain, props and characters. Keep units, transforms, error handling and disposal stable. |
| [CharacterPhysics3D, queryRigHits3D, rigPlayback3D](../../packages/render3d/src/physics.ts) and bindPose3D from /pose | Maverick. Simulate bodies, query hits and sample or replay supplied poses. Avatarium authors and bakes the motion. |
| [SecondaryMesh3D, SecondaryEnvironment3D, ClothGuide3D](../../packages/render3d/src/secondary-mesh.ts) | Mixed. Keep existing imports, buffers, fixed steps, inverse masses, edges, pins, target following, contact filters and snapshots. Generic constraints can serve a suspended sign or tether. Avatarium decides fabric response, seam joins, layer order, drape, wind tuning and cloth presets. Retain existing cloth options unchanged for compatibility. |
| [GarmentCage3D](../../packages/render3d/src/garment-cage.ts) and its options, simulation and attachment types | Preserve the public facade. Sampling, interpolation, normals and point transforms are general math. Avatarium chooses garment controls, binding, fit targets, motion constraints and accessory placement. Avoid extracting a second implementation without an independent runtime use. |
| [GarmentLayer3D](../../packages/render3d/src/garment-layer.ts), GarmentLayerOptions3D and GarmentCorrection3D | Preserve update, crossings, correct, disposal and defaults. Bounds, triangle intersections and counts are reusable. Avatarium owns garment-specific correction, fold relaxation, layering, weld selection and clearance decisions. Freeze specialist behavior including local and progressive modes. |
| [WardrobeAsset3D and swapWardrobe3D](../../packages/render3d/src/character-effects.ts), fabric materials and skinning | Maverick validates compatible bindings, joints, clips and morphs, switches exported assets and renders materials. Avatarium constructs, fits and tests the outfit. Cinemo chooses what appears in a shot. |
| [Outfit comparison](../../tools/qa/compare-garments.mjs) and [mounted details](../../tools/qa/garment-mount-case.mjs) | Historical research fixtures only. Fitted shoes, waistbands, buckles, lace grouping, specific pass schedules and conversion retries are Avatarium concerns. Keep these outside package exports, game logic and release gates. |

Internal acceleration structures and contact helpers remain private. A clothing-related name alone does not justify removing a working import or exposing private code.

## Proposed handoff

Retain all existing work. Use the [source and evidence inventory](../AVATARIUM-HANDOFF-014.md) to plan and verify a transfer before considering cleanup.

1. Record each consumer's package version, asset ID, rig binding, coordinate system, clip names, material slots and simulation settings. Preserve original assets, checkpoints and the existing playback route. No automatic rewrite on load.
2. In Avatarium, put construction, fit, garment correction, cloth behavior and baking behind its own adapter. Start with its existing implementation. During comparison the adapter may call the existing package facade with recorded settings. Keep one writer for each motion channel. No copied engine source or dependency on a sibling repository.
3. Export a fitted model and compatible animation clips using the existing supported format. Keep procedural sessions on their recorded path if their motion cannot be represented faithfully. A new vertex cache or format needs a separate agreement. Cinemo references these assets, directs shots and produces the film.
4. Test both paths on identical assets. Avatarium verifies seams, pins, contacts, drape and baked motion. Maverick verifies load, clip sampling, material output, asset swaps, frame times and disposal in a clean installed consumer. Cinemo checks the directed frames and timing. Record differences per asset. A passing collision count alone cannot establish visual parity.
5. Opt in per asset after owner acceptance. Roll back by selecting the prior adapter, package lock and original asset together. Keep the existing imports available after cutover. Any future deprecation or removal requires a separate approved compatibility plan.

## Review gate

Route requests by the failing operation. Reproduce engine defects with ordinary geometry or a provided clip, independent of any editor. Prioritize first visible frame, sustained scene frame times, repeated pose sampling, material rendering and resource cleanup. Compare the same scene, camera, assets, resolution and quality before and after. Track host fitting time and film encoding separately. Reject new garment rules, wardrobe authoring UI and film production tools in Maverick.
