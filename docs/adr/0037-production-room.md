# ADR-0037 – Optional rooms and character runtime

Accepted by owner for 0.10.0. Keep the 2D project schema, Canvas and rendering defaults intact. A room is a versioned document with relative GLB references, an explicit camera, light, node hierarchy, collision and actor controls. Three projects can open the optional editor and run the same scene code as the exported game. Store assets separately from the JSON. Use one clock and one viewport.

Consume Avatarium's existing avatarium.glb-build v1 entries with member IDs, LOD, SHA-256, rig and clip metadata. Accept its dense and sparse facial morphs. Avatarium remains responsible for generating models, rigs, fitting, garments, motion libraries and baking. No duplicate creator, private file reads or vendored physics engine. Maverick binds clips, poses and optional P1 snapshots to instances. Hosts own session inputs, film direction and output. One simulation owner per channel. Prefer explicit baked data where provided. Runtime simulation stays independent of draw calls.

Use an additional /production entry on the existing renderer package. This avoids a new external dependency or importing new modules through Avatarium's existing allowlisted renderer root. Existing games need no migration.

The /production entry also owns TerrainGrid3D, TerrainWalker3D and CrowdPlanner3D for optional stacked navigation and bounded searches. CharacterPhysics3D and SecondaryMesh3D consume prepared data rather than fitting or authoring garments.
