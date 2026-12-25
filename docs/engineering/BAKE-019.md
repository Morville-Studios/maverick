# G121 · Runtime lightmaps for static geometry

Maverick owns lighting evaluation and the resulting runtime texture. Supply an indexed mesh in world coordinates with an existing non-overlapping UV chart. The asset author owns unwrapping and chart layout. Use the WebGL2 camera bank and its existing material override. The engine keeps one renderer.

## Acceptance

- Bake two triangles covering a square. Check all texels against the analytic finite-radius diffuse response within 0.1% after half-float encoding. Test a back-facing light, half transmission, full shadow, and an irradiance probe.
- Change a light or move a blocker, rebake and return to the original state. Require exact repeat output, reuse one texture and leave the previous bake intact after invalid input.
- In the browser capture a front-facing surface with no direct lighting. Require a red contribution on the lit side, reduced light behind the blocker, unchanged unshadowed pixels and the original image after restoration. Detach the override, release the map and verify the original texture count.
- Run the renderer unit tests and `node packages/render3d/test/browser.mjs --render-suite=bake19` against the installed candidate. Keep the shader-based receiver lighting as the fallback for moving geometry or lights.

## Use a baked surface

Use `StaticLightmap3D` during loading or at a scene transition. Give it the world-space positions, indices, UVs and optional world-space normals of one static material. The input follows `ClusterGeometry3D`. A missing normal array selects the geometric face normal. Choose the same UV channel on the destination mesh. The channel argument defaults to zero.

```ts
import {StaticLightmap3D, type ClusterGeometry3D, type ReceiverLighting3D}
  from '@morvillestudios/maverick/production'

function bakeWall(wall: ClusterGeometry3D, lighting: ReceiverLighting3D) {
  const bake = new StaticLightmap3D(128, 128)
  const lightMap = bake.bake(wall, lighting)
  return {
    surfaces: {Wall: {lightMap, bounce: 1}},
    update(next: ReceiverLighting3D) { bake.bake(wall, next) },
    dispose() { bake.dispose() }
  }
}
```

Attach the returned `surfaces` to the camera panel that views material `Wall`. Exclude the baked sources from live lighting on this receiver to avoid counting their contribution twice. Keep dynamic lights live. Remove the override from all panels before calling `dispose()`. A primitive with an unnamed material uses the empty string key. Materials sharing a key receive the same map.

The baker evaluates the existing finite-radius diffuse lights, axis-aligned blockers and optional probe at its supplied anchor. It stores linear irradiance in a half-float texture. Albedo stays on the material. World-space lighting data from [scene lighting](LIGHTING-019.md) can be reused. Cloud shadows still require the live shader. The CPU pass is synchronous and explicit. Re-bake after changing geometry, lights, blockers or probe data. A failed update preserves the last successful upload. The engine does not infer changes to borrowed arrays.

Each dimension supports 1–1024 texels. The mesh limit is one million vertices and one million triangles. The baker limits the sum of triangle pixel bounding areas to 16,777,216. Use smaller charts to bound the cost of many lights and blockers. Provide non-overlapping charts within [0, 1] and extend the authored chart beyond visible seams for bilinear filtering. Uncovered texels are dark. Only overlaps at sampled interior texels are detected. This is diffuse lighting for supplied static receivers. Geometry generation, UV unwrapping, multi-bounce path tracing and animated relighting are outside this pass.
