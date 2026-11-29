# Circus performance baseline — capture blocked

Task: [MAV-034](../engineering/tasks/MAV-034.md)  
Date: 2026-11-29 (Asia/Manila)  
Checkout: `master` at `4eaf646991744967d8d0a59f8cfb4a60587b2780`  
Status: No browser performance result. This is a static workload inventory and a reproducibility blocker, not a benchmark.

## Intended comparison

Use the existing `examples/circus/test/stage-smoke.html?stage=4` and `?stage=5` as starting scenes, with a representative fixed input/workload and sufficient warm-up. Run each at DPR 4 and DPR 2 on an identified desktop and mobile browser/hardware class. Record the exact browser version, CSS canvas size, viewport backing size, warm-up and run length, p50/p95 frame time, update/draw split when instrumented, memory, load-to-play time, and repeated-run variation. Compare visual quality from actual captures. The current fixture pauses after 1.2 seconds, so it would need a benchmark-controlled run duration; coordinate fixture changes with MAV-026.

## Static facts verified from this checkout

| Item | Value | Source |
| --- | ---: | --- |
| Logical game viewport | 256 × 240; requested 60 FPS | `examples/circus/src/constants.js`, `examples/circus/src/main.js` |
| Current requested DPR | 4 | `examples/circus/src/main.js` |
| DPR 4 backing store | 1024 × 960 = 983,040 pixels; one uncompressed RGBA buffer is about 3.75 MiB | `src/GameViewport.ts` multiplies logical dimensions by DPR; arithmetic only |
| Hypothetical DPR 2 backing store | 512 × 480 = 245,760 pixels; one uncompressed RGBA buffer is about 0.94 MiB | Same code and arithmetic; **not run** |
| Backing pixel ratio, DPR 4 versus 2 | 4:1 | Arithmetic only; not a measured speed or memory improvement |
| Local asset files | 26 files, 5,087,211 bytes total | PowerShell `Get-ChildItem` plus `Measure-Object Length -Sum` |
| Audio and image bytes | 8 WAV files, 3,612,732 bytes; 18 sprite files, 1,474,479 bytes | `Get-ChildItem` sums by asset directory; transfer compression and decoded memory unknown |
| Stage smoke CSS canvas | 512 × 480 pixels | `examples/circus/test/stage-smoke.html` |

These values do not establish frame rate, load time, decoded memory, or an inefficient renderer. No profiling hotspot was demonstrated.

## Browser attempt and blocker

The installed Edge executable was invoked headlessly with a fresh ignored profile, `--headless=new --disable-gpu --no-first-run`, `--screenshot` to `.artifacts/mav034-probe.png`, and `about:blank`. The command exited 0 without output, but `Test-Path .artifacts/mav034-probe.png` returned `False` and no `msedge` process remained. An escalated repeat was interrupted before completion; `.artifacts/mav034-probe-escalated.png` also does not exist. No Circus scene capture or performance trace was obtained. Browser measurements, quality comparison, and load timing therefore remain unverified.

## Next run

Use a functioning local browser runner, coordinate any benchmark fixture with MAV-026, and capture Stage 4/5 repetitions at both DPR settings. Keep the same scene, input sequence, CSS size, warm-up, and device for each comparison. Report p50/p95 frame times and raw artifact paths before recommending DPR, caching, or renderer changes.
