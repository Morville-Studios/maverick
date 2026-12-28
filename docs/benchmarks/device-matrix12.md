# Held-out device checks for 1.2.0

Use one plan per game build and calibration revision. Before measuring the game, record each prediction on a device excluded from calibration. Use a unique trial label without persistent hardware identifiers. Keep the authored preset, workload and graphics settings fixed. Include CPU, graphics and memory limits, cases just above and below minimum, and cold and warmed devices. Keep headset trials independent.

Save the agreed trials as a JSON array in `plan.json`. This single illustrative record shows the format.

```json
[{
  "id": "warm-01",
  "platform": "mobile",
  "limit": "graphics",
  "preset": "balanced/high",
  "prediction": true,
  "profile": {"mode":"pc","backend":"webgl2","width":1920,"height":1080,"hz":60}
}]
```

Use `desktop` or `mobile` for v1 screen mode `pc`, and `immersive` for `vr`. Set `limit` to `cpu`, `graphics` or `memory`. Record predicted minimum compatibility as true, false or null for unknown. Retain every planned row even if a run fails to start.

Save observations in a second JSON array. Each record repeats the trial's `id`, `platform`, `limit` and `preset`. Its `trace` contains the actual `profile`, `minutes` and `interruptions`. For each minute record an array of consecutive presentation intervals in milliseconds through the first sample reaching 60 seconds. Include at least 15 minutes. Record interruptions as strings, or use an empty array for uninterrupted play. Keep absent runs out of this second array.

After building the renderer, run

```sh
node packages/render3d/test/device-matrix12.mjs plan.json observations.json
```

To check an installed candidate set `MAVERICK_RENDERER_DIST` to its absolute `dist/render3d` directory. The [checker](../../packages/render3d/test/device-matrix12.mjs) calls `sustainedDeviceRun` and `calibrationErrors` from Maverick's compatibility module. Review the first and last three minutes and every intervening minute under `details`. A single failing minute loses the sustained pass. Missing, short and interrupted captures stay unknown.

Inspect sample counts, false passes, false failures and unknowns by platform, limiting resource, preset and display profile. False passes and unknowns produce a nonzero exit. Review false failures for overly conservative recommendations. A clean exit cannot establish device provenance, coverage of the approved plan, real headset comfort or owner approval. Keep physical results separate from [synthetic tests](../../packages/render3d/test/device-matrix12.test.mjs).
