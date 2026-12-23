# ADR 0051 · Stacked room traffic

MAV-146 section 3 requires independently moving actors to share a terrain grid. Existing rooms allow coincident spawns and patrol stops. Preserve this default. Supply an optional third argument to createRoomSimulation for painted rooms. Reject overlapping spawns in this mode. Flat rooms use separate continuous motion and are outside this option.

Reserve swept upright bounds for a whole cardinal edge before walking it. This conservative test uses TerrainGrid3D.clearance and avoids simultaneous swaps or mid-edge deadlocks on ramps. A purely horizontal reservation would also block actors underneath bridges. Reuse TerrainWalker3D for interpolation and findPathIncremental for detours, checking each new edge against current reservations. Prefer waiting where no detour exists. Preserve fixed-step ordering and authored patrol stops. No room schema or dependency changes. Removing the option restores old behavior.

Acceptance requires separate floors, crossing, opposed traffic, stairs, narrow waits and recovery, with the existing landscape tests unchanged.
