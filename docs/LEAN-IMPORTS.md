# Smaller imports for timing, color, pose, cast and crowds

## Immutable motion in 0.14.0

Switch only the immutable binding import in Avatarium's boundMotion.js or another consumer. Both paths share the same function. To roll back, import bindPose3D from /production again. Keep editable animation and rig authoring in the host.

```ts
import { bindPose3D } from '@morvillestudios/maverick/pose'

const arm = bindPose3D({
  duration: 1,
  tracks: { beam: [{ time: 0 }, { time: 1, pos: [0, 2, 0] }] }
}, { joints: { beam: { target: 'boom' } } })
const output = arm.sampleInto(0)
arm.sampleInto(0.5, output) // output.translations[1] is now 1 metre
```

Use seconds. Each call overwrites the supplied rotation (XYZW) and translation arrays. For a bound root, use cursor().advance(seconds) for travel and events. Seek the cursor before rewinding. Pass false as the third sampleInto argument if the host handles root travel inside the pose. Never apply both.

## Other entries

Install `@morvillestudios/maverick` once. These entries let a tool use selected functions without starting the renderer. Existing imports from the root, `/cinematic` and `/production` still work.

```ts
import { Easing, TweenManager } from '@morvillestudios/maverick/tween'

const mark = { dolly: 0 }
const moves = new TweenManager()
moves.to(mark, { dolly: 8 }, 2, Easing.easeInQuad)
moves.update(1) // advance one second, dolly is now 2
```

The host owns the clock. Use one timing entry consistently within a project. The timing module is compiled independently of the root bundle, so class identity can differ across those two imports.

```ts
import { scopes, kelvinSRGB, parseCubeData } from '@morvillestudios/maverick/color'

const image = { width: 1, height: 1, rgba: new Uint8Array([255,255,255,255]) }
const { histogram, waveform, highlights } = scopes(image)
const lamp = kelvinSRGB(5500)
const lut = parseCubeData('LUT_3D_SIZE 2\n' + '0 1 0\n'.repeat(8))
```

The color entry works in a worker. `kelvinSRGB` returns three sRGB channels in the range 0–1. `parseCubeData` returns transferable Float32 RGBA data, size and domain bounds. Use `kelvin` and `parseCube` from `/cinematic` for the corresponding Three.js objects. Dispose the returned texture via the LUT's `dispose()` method.

- `/cast` exports `inspectGLB`, `castEntry`, `assetHash`, `CastLibrary3D`, `swapVariant` and `performanceTrack`. Read metadata in a worker. [Load assets with a live viewport](../packages/render3d/INTERCHANGE.md) on the rendering thread.
- `/crowd` exports `CrowdPlanner3D`, `CrowdDirector3D` and `bakeCrowdPoses3D`. Keep the route requests, authored times and gameplay decisions in the host.

## Comparison

The same probe measured cold native ESM imports in the installed 0.12.0 package and an isolated local candidate. Each row ran in a new Node 22.12.0 worker without a DOM. A separate headless Edge check loaded each entry over local HTTP in a fresh iframe with caching disabled. The browser’s decoded and gzip-encoded response body sizes matched the worker's module byte totals for all seven paths. These figures exclude source maps, HTTP headers, HTML and the probe itself. Bundlers may remove additional code.

| Import in 0.12.0 | Bytes (gzip) | New path | Bytes (gzip) | New modules |
| --- | ---: | --- | ---: | ---: |
| root | 2,735,785 (563,632) | /tween | 6,183 (1,635) | 1 |
| /cinematic | 2,419,870 (537,330) | /color | 2,881 (1,413) | 1 |
| /production | 2,637,057 (604,251) | /cast | 24,854 (7,301) | 3 |
| /production | 2,637,057 (604,251) | /crowd | 22,112 (6,822) | 2 |

All four new paths loaded zero Three.js modules. Run `node tools/qa/npm-candidates.mjs --local-only` after building to repeat the candidate check. For the reference, copy [the worker probe](../tools/qa/npm-lean.mjs) into a separate consumer with 0.12.0 installed and run `node npm-lean.mjs --baseline`. To measure browser downloads, run `node tools/qa/npm-transfer.mjs path/to/reference-consumer path/to/candidate-consumer` from the repository. Set `CHROME_BIN` to override the browser. The two directories must have the package installed in their own node_modules folders.
