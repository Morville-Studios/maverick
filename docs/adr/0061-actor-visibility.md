# ADR-0061 · Crowd visibility before shading

Owner approved the Three.js experiment for G051. Use an optional opaque depth pass on the existing WebGL2 viewport before the original materials. Reuse the exact batched skin and morph transforms. Keep cutouts, blended surfaces, unsupported skins, capture overrides and shadows on their original paths. Preserve the original color draw order and restore renderer state after errors. Report extra geometry separately and include its time. The previous default remains the rollback. Require all frozen hashes and the original p95 and p99 budgets before claiming acceptance.

## Superseded before release

The owner requested eliminating duplicate geometry processing after the experiment exceeded the frame budget on the depth pass alone. Return to single-pass batches. Send camera transforms as shared instance attributes, specialize skinning only for verified zero weights, and retain the original material order. The depth option was never released. Keep the measured failure in the benchmark record.
