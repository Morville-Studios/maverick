# Parallel job checks

PERF-03 uses BrowserJobPool and runBrowserJobs from the installed engine. Inputs are deterministic. Pin the engine package, test host, fixed job count and payload size for each comparison. No runtime optimizations, dependency changes or production worker defaults are proposed here. Keep the existing synchronous implementation as the reference. Verify identical results before any timing claim.

Check six independent workloads through public entry points. Use the main thread, then one, two and four workers. Verify copy, transfer and, on isolated pages, shared memory with atomic readiness. Count bytes for the numeric job payload separately from serialized message headers and results. Exercise reordered completion, failures, cancellation and unavailable workers. Explicitly retain nonisolated compatibility. Reserve sustained measurements and speed claims for the matched trials under [ADR 0069](adr/0069-runtime-efficiency.md).

## When to use a worker

Use `runBrowserJobs` for independent work with a serial fallback. Use `BrowserJobPool` for repeated batches. Keep side effects and authoritative state on the owner. Return a result from each job and apply it in the order of the returned map. The pool restores original task order even when completion order differs. A failed, aborted or disposed graph clears its worker channels. Rerun a failed graph from an independent input snapshot. A successfully posted transfer detaches the sender's buffer even if the job later fails.

Use a copy when the sender must retain a mutable buffer. Transfer a dedicated buffer when the recipient can own it. Share memory only when `crossOriginIsolated` and the platform expose the required features. The test writes each input first, publishes a ready flag with `Atomics.store`, checks it with `Atomics.load` and posts the result after publishing completion. No blocking wait runs on the main thread. The engine does not require isolation for ordinary games.

## Reproduce

Set `MAVERICK_RENDERER_DIST` to the absolute path of the installed engine's `dist/render3d` folder. The test uses Vite to resolve public entries from that package. The same temporary in-memory module runs on the page and in each worker. No worker fixture is distributed to players.

```sh
node packages/render3d/test/browser.mjs --render-suite=workers12
node packages/render3d/test/browser.mjs --render-suite=workers12 --isolated
```

Each batch uses four jobs per family. RigidWorld2D settles a moving circle against a fixed circle. GridPathfinder routes around a barrier. sampleSpriteSkin2D plays a baked pose. steerCrowd3D resolves two moving agents. StaticChunks3D queries spatial visibility candidates. parseCubeData decodes an in-memory color lookup table. Mobile image or mesh decompression needs its own measurement.

The smoke check exercises an initial round and a second round on each existing pool. One round has 24 × 4,096 bytes of declared inputs. Compare detached buffers for transfer, unchanged inputs for copies and completion flags for shared memory. The counters exclude message headers, return objects and browser implementation overhead. Copy and transfer have three pool sizes each. The isolated run adds three shared-memory cases. Match every result and map position against the serial reference. A separate controlled callback delivers result 2 before 1. Intentional worker failure and cancellation must leave an empty pool capable of a clean retry.

## Cancellation regression

The intermediate archive accepted a job even after its worker factory had aborted the graph. The reproducer sent one message, incorrectly resolved successfully and retained the worker. The corrected pool checks cancellation after acquisition and before posting a selected transfer. Serial fallback checks cancellation before entering the delayed callback. The two new [regression tests](../test/worker-abort12.test.ts) and six scheduling checks passed in the isolated TypeScript build.

## Functional evidence

Both Edge profiles passed on the intermediate 1.2.0 installed archive with SHA-256 `d9505e4078da29df6c1c90960dc29dcda0920dbb17f38c55d859055a402bdaae`. The ordinary page exercised 288 worker jobs and 1,179,648 bytes of declared inputs. The isolated page exercised 432 jobs and 1,769,472 bytes. Both returned completion order 2 then 1 in the controlled reordering case. The serial result digest in both profiles was `ec513731fc51485e6dab91da59d6150ab672804b0c6b0953f3488e2ebdfb5e2e`. All worker lanes matched the reference exactly. These checks cover the intermediate archive's ordinary in-flight cancellation path. Repeat on the final package containing the additional cancellation fixes. No sustained speed comparison or migration is claimed.
