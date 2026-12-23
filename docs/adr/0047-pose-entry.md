# Shared pose binding entry

MAV-146 A5 adds a public pose entry without changing the existing production entry. Reuse the engine rig math for immutable clips so loading the sampler does not import Three.js. Keep IK and blending in production. Verify against 0.13.0 using the same input clips and fitted skeletons.

This extends [ADR 0045](0045-runtime-014.md). Both public imports resolve to the same binding, using rig-math for local transforms. The sampler handles shortest-arc XYZW interpolation and returns XYZ angles for the legacy sample method. Existing Three.js IK and layer functions remain in production. See [examples](../LEAN-IMPORTS.md).
