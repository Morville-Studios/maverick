# WebGL2 material and lighting trials

RENDER12-01 and RENDER12-04. [Decision and predeclared gate](../adr/0081-static-lighting-variants.md) · [Usage and rollback](../STATIC-RENDERING-12.md) · [Per-launch measurements and raw file hashes](variants12.json).

## Controlled comparison

The original 1.1.0 package held one procedural material program. Switching between two prepared layouts forced ten additional links in ten switches. The candidate kept both programs and linked zero times during the same switches. Ten changes to uniform values within one layout caused zero additional links on both builds. Readback verified distinct images when changing either the layout or its color. The program count alone would have missed the original repeated relinking.

With lighting fixed for 120 frames, the original ran 120 shadow updates and drew 720 cube faces. The candidate refreshed neither after the initial draw. The first frame after changing the caster, light, receiver, reflected subject and camera independently matched the uncached frame byte for byte. Every launch checked the return to the original appearance. Each of 26 sampled frame hashes matched across all ten launches. Program, texture and geometry counts held steady after warmup within each launch.

## Paired timing

Each cell gives original A then candidate B, regardless of launch order. Times are milliseconds except replay duration. First submission includes opening both fixture views after the functional checks. It excludes process launch and package download.

| Pair | Order | Seconds | Frames | Submit p95 | Submission saved | Frame interval p95 | First submission |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | A then B | 60.9941 / 60.8438 | 4680 / 7200 | 16.2 / 1.3 | 91.9753% | 16.9 / 8.6 | 131.4 / 125.2 |
| 2 | B then A | 60.8689 / 60.2103 | 4800 / 7200 | 15.5 / 1.3 | 91.6129% | 16.9 / 8.6 | 110.2 / 112.3 |
| 3 | A then B | 61.1522 / 60.1104 | 5280 / 7200 | 15 / 1.2 | 92% | 16.9 / 8.6 | 83 / 112.7 |
| 4 | B then A | 60.6522 / 60.077 | 4560 / 7080 | 16 / 1.3 | 91.875% | 16.9 / 8.6 | 140.4 / 631.5 |
| 5 | A then B | 60.9771 / 60.0687 | 4800 / 7200 | 14.9 / 1 | 93.2886% | 16.9 / 8.6 | 114.5 / 120.4 |

Submission improved in 5 of five pairs. The median paired savings were 14.2 ms for p95 submission and 8.3 ms for p95 frame interval. The fixture met its adoption gate. Keep the options disabled by default.

First submission varied considerably. Pair four reached 631.5 ms on the candidate compared with 140.4 ms on the control. This outlier remains in the evidence. No startup improvement is claimed. The combined workload measures both options together. Individual timings cannot be attributed to either change alone. Each replay ran complete 120-step loops for at least 60 seconds, so the frame totals differ. GPU samples are sparse per-view timer queries. Driver memory, end-to-end input latency, power, other processes and driver version are unknown. This result does not qualify a whole game, headset, mobile device or other browser.

## Reproduction

Use Node v22.12.0 on Windows with headless Edge. The trial used separate fresh browser profiles and default GPU selection. Compare the published 1.1.0 renderer directory to the isolated development renderer directory using the same harness for both. The linked evidence fingerprints both renderer module sets, browser harness and fixture. The candidate is an intermediate build. Repeat functional checks against the final packed package.

```sh
node packages/render3d/test/matched-variants12.mjs CONTROL_DIST CANDIDATE_DIST RESULTS
node packages/render3d/test/summary-variants12.mjs RESULTS
```

Local raw directory for this run is `.artifacts/v120/facial/results12-resume/`. The previous incomplete run in `results12/` ended after one control. It remains separate because the device session changed. The fresh series started from pair one.
