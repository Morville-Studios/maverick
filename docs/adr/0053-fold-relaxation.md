# ADR 0053 · Local fold relaxation

The [owner clarification](0054-garment-ownership.md) supersedes the garment work assignment. Preserve the behavior below for compatibility.

MAV-146 A1–A4 requires full-resolution correction and measured alternatives for interactive workloads. Follow [ADR 0045](0045-runtime-014.md). Keep the existing solver, pin and weld rules, contact checks, pass limit and public entry. The application selects a relaxation strategy per layer. Avatarium owns the garment presets.

Add an optional `foldRelaxation` to GarmentLayer3D.correct when selfContact is enabled. Omission and `progressive` preserve existing results. With `local`, perform more smoothing sweeps around the crossing before expanding into the surrounding mesh. Reuse the same displacement cap and full residual checks. Reject unknown settings before modifying the layer. This changes how cloth settles, so compare shape as well as timing. Do not switch saved simulations between strategies during replay.
