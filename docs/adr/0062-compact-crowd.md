# ADR-0062 · Compact crowd drawing in Three.js

Approved by the owner for G051. Extend the existing opt-in batchActorSkins path within the same WebGL2 viewport and package. The host keeps the same asset, actor and motion APIs.

Cache linear transforms, ordered translation contributions and morph weights by exact motion sample, rotation and scale. Recompute each instance's translation in the same arithmetic order as Three.js. Do not quantize time, drop geometry, substitute materials, change visibility or lower resolution. Keep original rigs for queries and unsupported passes. Limit resident pose data to the existing batch capacity and release it with the batch. Preserve transparent object ordering. Restore temporary changes on errors.

Keep ordinary rendering available through batchActorSkins false. Use the original traversal for incompatible frames, including capture overrides. Gate adoption on the unmodified [P16 criteria](../SPEC-018.md) and report every miss. Compare with the [prior archive](../benchmarks/full-detail-018.md#instance-tint-package-rerun).
