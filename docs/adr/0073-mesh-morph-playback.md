# 0073 Scoped morph playback

Accepted as additive 1.2 runtime work under F12-01 through F12-05.

Keep the asset and its target names immutable. Resolve each scoped channel against the loaded mesh table before changing either actor. Use ordered indices within one revision and unique names for transferable bindings. Preserve shared overrides, layer scoped replacements in declaration order, then add deltas and bound the result once. Reject live ownership of a reserved baked target. Report competing absolute writers separately from intentional additions. Diagnostics are opt-in snapshots of the same playback path. Facial anatomy belongs in the authored rig and shot timing in the host.

The published 1.1.0 WebGL2 fixture on Edge reported [0.5, 0.5, 0.5] for the shared jaw override. All 108 authored weight checks passed, with maximum absolute error 4.76837158203125e-7. No readMorphs method existed. Use a fixed maximum absolute error of 2e-6 for weights, positions in metres, normals and joint attachment coordinates. Require identical writer reports after recovery and identical loaded names and source bytes. Roll back by omitting all scoped fields and using the existing shared path.
