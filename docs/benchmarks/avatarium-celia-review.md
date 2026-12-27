# Avatarium request for the Town Square comparison

Please export a separate review variant of Celia Leung v21 for Maverick. Reuse the existing checkpoint, identity, rig, skin weights, motion and material identifiers wherever compatible. Keep the current exports intact. No other character or product integration is needed.

Read [Maverick’s portrait contract](../CHARACTER-RENDERING.md#avatarium-export-contract) and [Town Square regression results](gameplay11.md). Use original Avatarium assets throughout.

1. Start with one gameplay GLB and its matching maps. Use the original UV0 layout where suitable. If the current solid locks cannot carry strand coverage correctly, export a separate compatible groom with a scalp underlay. Document any changed material names. Preserve the source hair as a comparison.
2. Export two lossless linear RGBA data textures. For coverage use R depth, G opacity, B distance from root to tip and A strand variation. For flow encode signed tangent direction in RG mapped to 0–1 and the two highlight masks in B and A. Keep all four channels intact, including RGB where alpha is zero. Check the direction on turned and mirrored sections.
3. Supply the version 1 portrait JSON keyed by the actual material names and a texture-ID-to-relative-file table. Include the UV0 skin detail channels, pore and wrinkle normals and two overlapping face masks described in the contract. Keep the head and neck aligned. Identify the iris, cornea, eyelid, tear line, lash and mouth surfaces that exist.
4. Provide a short repeatable motion with neutral, head turns, a blink, gaze change, smile, frown, speaking mouth shapes and a return to neutral. Supply the clip name, frame rate, event times and corresponding expression weights. Avoid two writers on any baked channel. No audio or film work is required.
5. Once the gameplay export is validated, provide the same bindings or explicit per-tier mappings for cinematic, crowd and rts. Keep optional maps separately loadable. Include the compatible device manifest, matching physics descriptors, GLB and texture SHA-256 hashes, sizes and an asset revision. Flag any tier unable to preserve a feature.

Use a new output folder alongside celia-v21-pico4-v2 and return its absolute path. Verify asset import, bindings and motion in Avatarium. Leave the game, renderer, device measurements and visual acceptance to Maverick. Do not edit Maverick or Cinemo, upgrade their packages, commit, push or publish.
