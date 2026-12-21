# ADR-0042 · Additive runtime and development tools for 0.12.0

The owner requested the remaining engine-local roadmap work, preserving the unified renderer in ADR-0041. Reuse the existing TypeScript compiler, Three.js, GLB and project formats. Preserve existing flat rooms and bridge data. Optional deck identifiers distinguish surfaces at the same horizontal coordinate. Bind routes and collision checks to the selected surface.

Keep authored character identity, fitted geometry, wardrobes and captured tracks in the asset creator. Maverick validates bindings, streams compatible assets and evaluates playback. Keep character and terrain APIs in /production. Use opt-in profiling on an existing viewport. Report unsupported counters and stale samples explicitly. No new renderer or physics backend.

Keep timing and capture in /cinematic. Sample a take once per output frame, retain integer audio boundaries, honor backpressure, and restore control on cancellation. The movie editor owns shot selection and encoding. Instrument authored statements only during local development Play, keep production modules unchanged and limit captured values to a safe bounded snapshot.

Track product adoption, operator tests and hardware qualification independently of runnable local checks. No network monitoring or publication forms part of this work.
