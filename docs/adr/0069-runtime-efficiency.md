# ADR 0069 · Runtime efficiency and migration evidence

Recorded 2026-12-27. Applies to the architecture review process from 1.2.0 onward. Existing games require no migration.

**Permanent review rules.** The owner authorized the 1.2.0 implementation, five matched pairs per profile with ≥60 s measured per arm and unchanged budgets and fidelity. Optional public extensions must preserve existing readers and the Three.js fallback. Official Rust tools may be used for isolated trials without new consumer requirements.

## Architecture review for every milestone

1. The architect proactively identifies bottlenecks, applicable browser and hardware advances, alternatives and trade-offs for the product director. Check installed APIs, integrations and rejected experiments first. Explain what has changed before repeating an experiment.
2. Remove duplicate work, transfers and allocations before changing language. Compare built-in browser services, simpler algorithms, scheduling, GPU execution and selective WASM. Include the unchanged implementation as an option.
3. Keep readable TypeScript objects for game concepts and public APIs. Use compact typed arrays, stable handles and reusable buffers where repeated numerical work benefits. One authoritative owner writes each mutable channel. Define snapshot lifetime, invalidation, synchronization and disposal. Never maintain two live simulation states.
4. Keep Three.js as the unified renderer under [ADR 0041](0041-unified-renderer.md). Share game and scene APIs across eligible WebGPU and WebGL2 paths. Preserve WebGL2 XR, camera capture and incompatible-effect fallback. Check capabilities at runtime. Keep simple games lightweight.
5. Preserve one published @morvillestudios/maverick package and [product boundaries](0043-product-ownership.md). Keep optional accelerators lazy and replaceable behind existing APIs. No required native install, Rust toolchain, special hosting headers or sibling repositories for players or consumers. Use common conformance fixtures for the portable fallback and accelerated path.
6. Protect player settings, deterministic simulation, authored appearance and [Device Score privacy](0067-device-score.md). Measure startup, download, memory, responsiveness, quality and maintenance costs alongside throughput. Seek approval for material architecture, dependency, compatibility or scoring changes.

## Mandatory before and after comparison

**Stop the migration if the original measurement is missing.** For each kernel, record A from the untouched TypeScript revision before editing that path. Archive the build, source revision, dependency lock, inputs, runner, raw results and reproduction instructions. A previous release number or a synthetic Device Score alone cannot serve as A. If work has already started, reproduce A from the original revision in isolation before continuing. If that is impossible record an evidence gap and make no migration claim.

| Arm | Controlled comparison |
| --- | --- |
| A | Current shipping TypeScript path including any existing decoder acceleration. Record actual backends. |
| B | Best maintainable TypeScript solution with the proposed algorithm and memory layout. Measure worker changes separately at one and multiple workers. |
| C | Equivalent selected kernel compiled to WASM, initially single-threaded with matching data and worker count. Rust is a candidate. Compare C to B to isolate the language contribution. |
| D | Add SIMD, shared memory, extra workers or GPU execution one at a time where supported. Compare each step to its immediate control and the final game to A. |

For other optimizations use the same A and a matched candidate. Record why any intermediate arm does not apply. Never combine unrelated feature changes with a technology comparison.

### Reproducible run protocol

- Before running, freeze the hypothesis, target metric, practical adoption threshold, error tolerances, scene and stress cases, target device classes and test order. Retain all existing budgets, including G051. Keep functional, image, device, sustained timing and matched competitor evidence separate.
- Pin build mode, browser, device, driver where known, power and background load, backend, display and internal dimensions, refresh, preset, geometry, actor count, animations, lighting, shadows, camera, seed, input replay and simulation ticks. Freeze adaptive settings for attribution. Test Auto independently.
- Approved minimum per profile is five paired launches with alternating order, separate empty-cache starts and warmed runs, identical warmup and at least 60 seconds of steady replay per arm. Keep all samples, interruptions and invalidation reasons. Repeat noisy comparisons and report uncertainty. Retain stricter existing run lengths and hardware requirements.
- Record kernel time, work per second, main-thread and worker time, data conversion, copies, synchronization, GPU time when available, frame p50/p95/p99, missed frames, input latency, startup, first use, transfer bytes, allocation pressure and peak working sets. Include WASM fetch, compilation and initialization. Unknown values stay unknown.
- Verify equivalent simulation state, contacts, poses, playback time, picking, serialized data, images and motion. Test forced fallback, cancellation and recovery. No reduction in resolution, detail or fidelity can count as an implementation speedup.
- Publish absolute values and paired deltas for each device and scenario. For time saved use 100 × (control time − candidate time) / control time. Report throughput separately. Show C versus B and final versus A, including losses. A faster kernel with no useful game benefit does not justify a migration.

### Decision record required per candidate

| Field | Required evidence |
| --- | --- |
| Identity | Milestone ID, bottleneck, owner, revision and archive hashes, toolchain, flags, commands and fixture hashes |
| Before and after | A/B/C/D raw report links, sample counts, absolute measurements, dispersion, deltas, quality and compatibility verdicts |
| Decision | Adopt, retain TypeScript, reject or defer. State the reason, affected games, total costs, unsupported devices and remaining blockers |
| Reversal | Owner approval, fallback selection, rollback steps, regression checks and trigger for reevaluation |

The approved WASM gate is at least 30% lower median kernel time against B plus a repeatable improvement in a preselected end-to-end metric, with no breached quality, frame, memory or startup budgets. Record the selected workload and end-to-end metric before each trial. Never move them after seeing results. Preserve unsuccessful experiments. A rejected candidate closes only its investigation, never a promised runtime outcome.
