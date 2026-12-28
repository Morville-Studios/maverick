# PERF-04 · Pose blending trial protocol

The screening command is `node packages/render3d/test/kernels12.mjs .artifacts/v120/original`. Timed calls use the isolated published package. The inputs differ, so ranking per call is a starting point only. A world step and a convex hull cost more per call than a pose in this run. A scene may blend a hundred poses for every world step and builds hulls only during loading. Measure the pose loop as a recurring candidate. Meshopt already decodes through Three.js WASM. Keep that path untouched.

Use the original 1.1.0 blendInto baseline with 100 named joints, float32 inputs, mixed rotations and reusable output. Preserve input validation, normalization, shortest-arc interpolation, rotation output, masks and arbitrary layouts. Isolate contiguous translation blending for identical unmasked joint layouts. Other layouts stay on A. Test 1, 12 and 100 actors, different amounts including 0 and 1 and non-vector-aligned tails. Compare every output float to A. Same-thread B uses a direct typed-array loop. C runs scalar Rust with explicit copies. D adds wasm SIMD exclusively. Include fetch, compilation, copies and output loads separately. Use an isolated compiler and no shipped binary.

Selection requires five alternating pairs of 60 seconds each, 30% lower median kernel time against B and repeatable lower whole-game p95 frame time in a fixed 100-character gameplay replay. Preserve every previous startup, fidelity, memory and timing gate. First reject candidates that cannot win after boundary costs. A microbenchmark cannot authorize a migration. Reject unsupported builds, interrupted trials and non-identical translations. No change to the public pose binding or game dependencies until these gates are met. Fallback and rollback use the original TypeScript path.

## Reproduce the isolated comparison

Install the 1.1.0 archive under a disposable directory called original inside the trial folder. Compile tools/qa/pose-trial12.rs with rustc 1.101.0 for wasm32-unknown-unknown. Use `--crate-type cdylib -C opt-level=3 -C panic=abort -C strip=symbols` and set `-C target-feature=-simd128` for scalar.wasm and `-C target-feature=+simd128` for simd.wasm. Place both files directly in the trial folder. Run `node tools/qa/pose-pairs12.mjs TRIAL_FOLDER NEW_OUTPUT_FOLDER` from the checkout. Append `--read` to validate saved runs without measuring again.

Node 22.12.0 screening of published entry points gave the following times in milliseconds per call. Different kernels perform different amounts of work. The complete pose call includes rotations and validation. Only the common translation component enters the B/C/D comparison.

| Kernel | Median | p95 |
| --- | ---: | ---: |
| Physics | 0.167925 | 1.027645 |
| Geometry | 0.153770 | 0.307255 |
| Decompression | 0.072925 | 0.138665 |
| Blending | 0.062245 | 0.162470 |
| Collision | 0.061905 | 0.238510 |
| IK | 0.056565 | 0.186880 |

Rust provided a dependency-free build and explicit SIMD operations. C or C++ with a standalone WebAssembly target would incur the same explicit input and output copies under this interface. No timing claim is made for another compiler. The player never needs a compiler.

## Decision

Retain TypeScript. [Five rounds](pose-trial12.json) of 60 seconds or longer per implementation produced median paired savings against the typed-array control of −10.72% for scalar WASM and +20.17% for SIMD. SIMD saved 23.77% over scalar. Only one round reached 30% against the typed-array control. All translations matched exactly. Each WASM call copied 360,000 bytes including output. The isolated binaries were 358 and 554 bytes. Local file reads cannot estimate a browser's network cost.

The first gate failed, so no migration proceeds to a whole-game qualification run. No new binary enters the archive. Keep the existing pose binding and reconsider only if a measured game bottleneck justifies testing a different boundary or storage strategy. Local raw samples remain under .artifacts/v120/pose-trials-01.
