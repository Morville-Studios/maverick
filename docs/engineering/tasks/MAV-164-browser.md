# MAV-164 · R13-17 installed browser regressions

29 December 2026 · Before integration, inspected the existing Node 22.12 CI runner, Playwright 1.66.1 pin, isolated npm pack step, 1.3.0 archive, renderer server, public subpaths and [M1–M7 handoff](../../HANDOFF-130.md). Existing tests run individually. The default browser matrix serves the local build. Its installed renderer override already maps the sibling ESM entry. Reuse both mechanisms. No new library, workflow permissions, test asset or technology change. Running only an export check misses incorrect frames and loading the repository build misses packaging omissions.

Require one explicit Chromium check using the already installed tarball, rejecting links back to local sources. Reuse full functional density, emission, feed, portrait, shadow and posed-contact probes. Verify a wrong live feed color order is rejected and the unchanged order passes. Use the 600-step replay and 20 restarts with its deliberate failure and restored fixture. Leave sustained playback, hardware and visual approval outside CI. Record any unavailable path explicitly.

## Local result and CI handoff

The [Node 22.12 verification step](../../../.github/workflows/ci.yml) runs `node tools/qa/browser-matrix12.mjs --installed13 /tmp/consumer` before the existing browser matrix. Replace the path with a local isolated npm consumer containing a file tarball install and its package lock. Use the same Playwright module path as the browser matrix. [Archive checks](../../../tools/qa/installed-browser13.mjs) require an installed directory, tarball provenance, matching version and public exports. The existing server maps both the root ESM and renderer modules to this install. Fixtures, Three.js 0.180.0 and Rowan are served by the repository test harness. Missing WebGL2 or any failed assertion fails this step.

Local 1.3.0 archive check passed using Chromium 161.0.8219.4 with SwiftShader. No group was skipped. GitHub-hosted execution remains unverified.

| Group | Browser fixture | Observed control |
| --- | --- | --- |
| M1 | render-density13 | Volume changed over 500 pixels, protected foreground unchanged |
| M2 | render-emission and render-feeds13 | 24 emissive frames and two changing feed colors |
| M3 | render-portrait13 | Six orbit comparisons and six identical returns for each coverage input |
| M4 | render-shadow13 and render-portrait13 | Six receiver cases plus skin and coverage checks |
| M5 | render-joint13 | 14 pose comparisons, component error at most 0.000002 |
| M6 | render-joint13 | 14 finite contact gaps and unchanged clearance after seeking |
| M7 | render-feeds13 and render-scenario12 | 36 projected markers within one pixel, installed version matched, 600 deterministic steps and 20 restarts |

The control deliberately reversed the expected order of the first two feed colors. The assertion failed as required and passed with the original reference. The replay independently located the first divergence at step 137 and no divergence after restoration. No fixture or image was written. The long two-take replay, sustained timings, physical headset, WebGPU, Firefox, WebKit and visual approval are outside this specific Chromium WebGL2 check.
