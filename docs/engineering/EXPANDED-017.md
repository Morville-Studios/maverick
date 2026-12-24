# Expanded 0.17.0 verification

[Acceptance criteria](../SPEC-017.md) · [Runtime guide](../MAVERICK-017.md) · [Original baseline and feature cases](RUNTIME-017.md) · [External testing](../EXTERNAL-TESTING.md)

## Local package

Windows x64, Node 22.12.0, AMD Ryzen 7 5700G and Radeon integrated graphics. This is a local candidate. The installed archive contains 227 files in 587,650 bytes. Only Three.js 0.180.0 is required at runtime. The optional PC build uses Go at packaging time.

```text
@morvillestudios/maverick@0.17.0
sha512-gu1vuTE7wr2GM2bDO/WsP+mbtgABUh9eWBQdYfRf0OwtghtC19K6sQpeCjdnekfOBjSmCsH20RtmuYJpWn+34g==
```

A second offline pack matched this archive byte for byte. The preceding 587,626-byte archive supplied the runtime performance, mission and demo measurements. Comparing all 227 installed files by SHA-256 found exactly one difference, tools/desktop/launcher.go. The Windows launcher now looks for Chromium before Edge. The runtime, type declarations and CLI entry are identical. No publishing, partner actions or downstream adoption are part of this report.

## Evidence by criterion

| AC | Evidence and limits |
|---|---|
| 1 | [Source, owner and test inventory](RUNTIME-017.md), [five-engine review](../ENGINE-COMPARISON-017.md) and [architecture decision](../adr/0059-expanded-runtime.md). The comparisons address specific capabilities. |
| 2 | [Physics controls](../benchmarks/physics-017.md), [known navigation routes, slope, width, detours and unreachable cases](../../packages/render3d/test/navigation-mesh.test.mjs), [extended independent controls](../benchmarks/continuous-017.md). Both solvers stopped the fast box from crossing. Rapier rebounded on the zero-restitution fixture. Maverick met the independent stop target. |
| 3 | Packed starter and room games validated and rendered, including fallback, materials, structured data and behavior checks. [Working example](../../examples/mission/README.md). |
| 4 | Reused the original clean-project brief and [Dawn Relay replay](../../examples/mission/tests). A fresh temporary project containing the mission and the installed tarball passed typecheck, simulation and browser completion on normal and cancelled-load routes. Requests stayed within the game. |
| 5 | [Consumer checks](../../tools/qa/npm-candidates.mjs) passed in isolated installations. [API comparison](../../tools/qa/compare-public.mjs) preserved all 14 import paths and 1,398 runtime names and methods from 0.16.0. ESM and CommonJS declarations compile. Presence alone cannot establish behavioral equivalence. |
| 6 | [Host migration guide](../MAVERICK-017.md), [reflection and draw recovery](../RENDER-017.md), [joint playback](../MOTION-017.md) and [repeated actors](../REPEATED-ACTORS-017.md). Host assets, shots and adoption remain with their owners. |
| 7 | Replayed the [existing coverage](RUNTIME-017.md). Edge and Firefox passed save slots, corrupt data, nested focus and resizing. Headless Edge passed remounts, accessible controls, subtitles and spatial audio. Physical controls and headset checks are separate. |
| 8 | See the [expanded performance report](../benchmarks/expanded-017.md) alongside the [original controls](../benchmarks/runtime-017.md). Separate the stress workload from gameplay. |
| 9 | Local build and package checks below. Restore the previous project, content, saves and exact package together on rollback. Do not connect incompatible simulation versions. |
| 10 | [Indoor and outdoor light measurements](../benchmarks/light-graph-017.md). Response in the next draw, no residual difference on returning after cuts. The method is screen-space and the reference uses more samples of the same algorithm. |
| 11 | [Mesh clusters](../WORLD-017.md) streamed against a 504-byte live budget and 9,216-byte full mesh. The replacement peak was 864 bytes. Maximum measured RGB error was 2/255 over 18 views. |
| 12 | [Gameplay test](../../tools/qa/gameplay-017.mjs) with 12 full GLBs and 200 animated distance-tiered test actors together at 1920 × 1080. [Timing and visual results](../benchmarks/expanded-017.md). |
| 13 | [Continuous motion](../benchmarks/continuous-017.md), rotating sweeps, stacks, moving platforms and deterministic worker replay. The packed browser probe verifies three cube impacts in one step. |
| 14 | [Typed shader graphs](../benchmarks/light-graph-017.md) for vertex, surface and post stages. Depth, normal, shadow and ID passes matched the translated animated reference exactly. Invalid layouts fall back. |
| 15 | [World regions](../WORLD-017.md). Tested 64 cells under a three-cell limit, navigation seams, interrupted loads, rebased physics and saved entity state. Four terrain images matched after rebasing at cell magnitude 2⁴⁵. |
| 16 | [Two players and an authority](../REPLICATION-017.md) in separate workers converged at tick 200 after 115 drops, 174 duplications and 164 reordered arrivals. No duplicate gameplay events. The app supplies transport and identity. |
| 17 | [PC and mobile delivery](../GAME-DELIVERY-017.md). Windows and WSL Linux embedded assets passed. Edge confirmed graphics, input, audio activation, saves, visibility pause and resume, and offline mobile-emulated reload. Steam preview files were checked locally. |
| 18 | [GPU preview](../GPU-017.md). CPU and GPU pose pixels matched. Five particle presets, CPU sampling, fallback and context restoration were exercised. See [upload and readback results](../benchmarks/expanded-017.md). |
| 19 | [Trace regression tests](../../test/runtime-trace.test.ts) detected a stall and retained texture in 3,600 ticks. [Device checks](../../tools/qa/check-gameplay-017.mjs) evaluate raw traces. Missing GPU samples stay null. |

## Verification commands

Run from the root after installing the locked dependencies. On Windows use npm.cmd to preserve double-dash forwarding.

```sh
npm run typecheck
npm test
npm --prefix packages/render3d test
npm --prefix packages/physics-contract test
npm --prefix packages/physics-contract run test:consumer
npm run check:circus-bundle
npm run verify:npm -- --local-only
npm --prefix examples/spatial run install:candidates
node tools/qa/compare-public.mjs
node tools/qa/game-delivery.mjs .artifacts/npm/morvillestudios-maverick-0.17.0.tgz
npm --prefix examples/spatial run audit:exports
npm --prefix examples/spatial run test:portal
```

The exact local-only npm verification command passed. Comparing its result to the earlier hash detected the Windows launcher change. A new pack and a file-by-file comparison confirmed the difference above. The [multiplayer](../REPLICATION-017.md), [GPU](../GPU-017.md), [shader](../benchmarks/light-graph-017.md) and [physics](../benchmarks/continuous-017.md) TypeScript snippets compiled against installed declarations with strict checking and no ambient type packages.

The browser export audit passed for Circus, Kung Fu, Office, the cinematic demo and Town. All 79 generated portal files matched the audited output. The portal test passed managed scene recovery, 4K capture, desktop interactions, emulated stereo and missing-frame recovery. Standalone Office, GLB actors, repeated casts, delivery, lighting and shader checks passed against the installed renderer. To repeat, set MAVERICK_RENDERER_DIST to the installed package's absolute dist/render3d path. Run node packages/render3d/test/browser.mjs separately with --actors, --repeated-actors, --delivery and --light-graph. Use MAVERICK_TEST_GPU=hardware for hardware actor checks. Set OFFICE_RENDERER to the same path for node examples/office3d/browser.test.mjs.

The counted Node suites passed 653 cases with zero skips. They include 194 core, 42 example game, 40 generator, 294 renderer, 45 physics contract, 27 release and audit, and 11 Town cases. The build, typecheck, browser, archive and independent consumer checks are additional. Headless template synchronization and the license inventory passed.

The first merged build exceeded the 110,000-byte physics import limit. Production staging prints compiled JavaScript without duplicate comments and retains typed declaration documentation. The measured import is 102,843 bytes over 17 modules, 31,474 bytes individually gzipped and zero Three.js modules. The original size checks remain active. A second failure involved suspended mobile audio after touch start. A completed tap now retries activation and cancellation does not. Browser emulation passed after the fix.
