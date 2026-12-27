# Optional fallback for static props · B11-13

Prefer authored levels. They let a player download less on the first visit, including the Celia levels in Town Square. If a third-party static prop only has one high-detail level, the optional worker can produce a simpler surface while the original remains visible. Schedule this from a loading task. Never wait for a simplification inside frame drawing.

Use one indexed, closed mesh with Float32 positions and one plain untextured MeshBasicMaterial. Keep its material and transforms on the original object. Anything involving rigging, animation, morph targets, vertex colors, UVs, normals, submeshes or intentional seams needs an authored level. The caller must exclude externally animated objects and supply only static geometry. The worker checks closed edges, duplicate positions and index integrity before and after reduction. Review silhouettes at the intended distance before enabling a fallback for a game.

The worker uses the existing Three.js r180 SimplifyModifier, which collapses edges and merges vertices. The strict input limits avoid trusting that merge to preserve seams or skinning. There is no additional library or renderer.

Create a dedicated worker entry in the game.

```ts
// detail.worker.ts
import {installStaticDetailWorker3D} from '@morvillestudios/maverick/production'
installStaticDetailWorker3D()
```

Keep the cache alive across requests. Build worker files with the game's bundler and allow them under its content security policy.

```ts
import {StaticDetailCache3D} from '@morvillestudios/maverick/production'
const cache = new StaticDetailCache3D(
  () => new Worker(new URL('./detail.worker.ts', import.meta.url), {type:'module'})
)
const level = await cache.prepare(mesh, {keep:0.5, signal, authored:offlineGeometry})
// Swap only while the request still owns the prop. Save the original for rollback.
const original = mesh.geometry
mesh.geometry = level.geometry
// When leaving the level
mesh.geometry = original
if (level.source !== 'authored') level.geometry.dispose()
cache.clear()
```

Omit authored when no exported level exists. Handle rejection by keeping the original. Process one request at a time. An abort terminates its dedicated worker. The worker has a 15-second limit, 8–16,384 source vertices, at most 32,768 triangles and a keep fraction from 0.25 to 0.95. The cache holds up to 4 MiB of generated geometry by default, evicts oldest entries first and skips oversized results. Pass a byte limit as the second constructor argument. Reuse is per cache instance and depends on the source positions and indices, effective removal count and algorithm revision. No source file changes or persistent storage writes occur.

## Browser evidence

Run `node tools/qa/browser-static-detail11.mjs` after the renderer build. The 1.1.0 candidate ran locally in headless Edge using a closed icosphere, a 192×192 flat white silhouette and the same 40 steady frames after five warmup draws per level. Inputs are synthetic JSON geometry on a loopback server. Timings are observations from this fixture only.

| Path | Input bytes | Startup ms | Triangles | Geometry bytes | Mean draw ms | Changed pixels |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Source | 119,376 | 6.1 | 2,880 | 51,864 | 0.0875 | 0% |
| Offline | 50,279 | 5.3 | 1,280 | 23,064 | 0.0375 | 0.163% |
| Generated | 119,376 | 261.9 | 1,438 | 25,908 | 0.0400 | 0.266% |

The first request added 255.8 ms including startup, with 59.8 ms inside the worker. A second request took 0.3 ms without launching a worker. Changed settings and changed source positions each required a fresh build. Source, returned copy and cache together account for 103,680 bytes of geometry. At 10 ms sampling intervals the page and worker peaked separately at 5,397,958 and 6,036,959 bytes of JavaScript heap plus backing storage. Samples can miss short peaks and exclude GPU and native memory. Physical headset performance and operator visual approval remain separate.

A repeat under concurrent test load recorded 732 ms cold, 377.3 ms in the worker and 0.5 ms warm, with the same triangle counts and pixel differences. Treat startup as device and load dependent. Keep a usable original visible throughout.
