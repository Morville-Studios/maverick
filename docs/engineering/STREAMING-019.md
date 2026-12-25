# 019-E1 · Camera-driven scene residency

Use `SceneStream3D` from `@morvillestudios/maverick/production` when authored mesh patches, texture pages and world data must change together. Keep `MeshClusters3D`, `WorldCells3D`, `TexturePages3D` and `WorldStream3D` for independently managed resources. The [runnable five-area fixture](../../packages/render3d/test/render-stream19.mjs) supplies complete loaders, manifests, camera updates, error handling and cleanup.

```ts
import { SceneStream3D, type SceneStreamOptions3D } from '@morvillestudios/maverick/production'

function createRegion<T>(options: Omit<SceneStreamOptions3D<T>, 'budgetBytes'>, constrained: boolean) {
  return new SceneStream3D({ ...options, budgetBytes: (constrained ? 96 : 256) * 1024 ** 2 })
}
```

1. Use the existing immutable cluster manifest with centre and radius in metres. Keep the exact same open boundary edges across all authored levels. Declare the maximum geometric error and resident bytes for each tier. Preserve authored UVs, normals and colour. No simplification, rebaking or animation changes occur.
2. Name optional `page` per tier and `cell` per cluster. Each shared ID consumes one lease. Return a live texture handle from `loadPage`, including UV crops from TexturePages3D when appropriate. Pin the handle until release. Keep the previous region’s texture bank alive during replacement. Return a lease with a measured or conservatively bounded `bytes` count from `loadCell`. A lease may hold a prepared WorldCells3D region as in the fixture.
3. Call `stream.attach(view)` once, then await `stream.update({views, seconds, maxErrorPixels: 1, lookAhead: 0.35}, signal)` when changing region or camera. Include both eye or secondary views when needed. Use display resolution in pixels. Translation since the previous successful update predicts coarse patches for prefetch. Use `lookAhead: 0` on a cut. Predicted resources stay hidden until selected.
4. Present the new camera with the returned selection and borrowed cells. While loading, keep rendering the last successful camera. Aborted or failed updates retain the old visible leases. Cancel obsolete requests and call `dispose()` on unload. Supply abort-aware loaders that release each lease exactly once.

The existing cluster selector reserves coarse coverage before spending on the largest projected errors. If coarse coverage cannot fit, update rejects. A higher priority than the pixel target is avoiding holes and respecting the memory ceiling. Inspect `selection[].errorPixels` for pressure. Each resident set including predictions can occupy half the ceiling, leaving the other half for replacement. WorldStream counts even abandoned in-flight decoders until they release. The reported peak is a sum of declared payload reservations, excluding unreported driver overhead and allocations outside these leases.

## Local evidence

The [Node test](../../packages/render3d/test/scene-stream.test.mjs) and Edge browser suite `node packages/render3d/test/browser.mjs --render-suite=stream19` exercised five authored areas, shared terrain and geometry APIs, UV-mapped textures, motion prediction, superseded loads, oversize rollback and exact return frames. Each profile checked every pixel for holes on 128 × 128 frames and compared all 65,536 returned RGBA bytes. Both released all leases. The declared upper bounds deliberately exceed these tiny test assets to exercise admission under pressure.

| Profile ceiling | Selected first level | Peak reserved bytes |
| --- | --- | ---: |
| 256 MiB | full0 | 130,024,116 |
| 96 MiB | coarse0 | 62,914,980 |

These browser limits simulate memory profiles. See [E2 texture traversal](../benchmarks/evidence-019.md) for compressed delivery evidence. This check leaves previous actor animation, seam and rapid-cut tests in place. Revert by choosing the independent resource managers.
