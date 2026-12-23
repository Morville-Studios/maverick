# ADR 0055 · Reusing actor materials

MAV-146 section 3. The 200-actor mixed crowd issued 5,200 draws. In an isolated CPU sample, Three.js program setup accounted for around half of render time. Reusing opaque materials warrants an opt-in trial. Equal-depth opaque surfaces may sort differently when material IDs change, so keep existing playback and defaults.

Expose shareActorMaterials on createViewport and mountViewport. Pool only eligible opaque standard materials within one loaded GLB and one viewport. Preserve material identity by source object. Isolate tints, transparent layers, studio hair fringes, material animation, skeletons and morphs. Release shared resources on unload and context reset. Verify switches, independent poses and cleanup. Compare matched pixels, timing and submission counts from the installed package.
