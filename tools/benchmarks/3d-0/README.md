# Maverick 3D-0 local trial

Run from this directory on Windows with Node 22, a built Maverick checkout and a local Avatarium checkout. Supply absolute paths if the repositories are elsewhere. Use a trusted working tree. The fixture generator executes Avatarium modules.

```powershell
npm ci --ignore-scripts --no-audit --no-fund
node fixtures.mjs D:/adoni/repos/modeler
node run.mjs D:/adoni/repos/maverick --quick
node run.mjs D:/adoni/repos/maverick
node summarize.mjs
```

Set the EDGE environment variable to override the Edge executable. The runner opens a temporary loopback server, starts headless Edge with its own disposable profile under data, captures local renders, and closes the server and browser. Use a fresh run directory or inspect exit status before reading results. Profiles, GLBs, raw pose samples and images stay under ignored `data/`. Keep this isolated package out of the runtime and apply no root dependency changes.

The quick pass checks setup only. Full runs write `data/results/runs.json`, six PNGs and `2d.json`. The summarizer requires all 18 cases and compares every pair of renderer outputs at four clip times with a 1 mm tolerance. Compare the generated summary, device, fixture hashes and frames with the [reference report](../../../docs/benchmarks/3d-0.md). Rerun after any shader, camera, dependency or driver change. Timing thresholds are hardware dependent.

Only use trusted local fixtures. The custom decoder assumes the current Avatarium exporter layout. The GLBs are regenerated locally to avoid bundling model dependencies. Do not include benchmark inputs or profiles in published packages.
