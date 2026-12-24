# 0.17 lighting and programmable materials

Use the existing WebGL2 viewport, a camera bank from `@morvillestudios/maverick/cinematic` and a fresh immutable frame on every scene or parameter change.

```ts
import { diagnoseShader3D, type ShaderGraph3D } from '@morvillestudios/maverick/production'

const ripple: ShaderGraph3D = {
  parameters: { amplitude: 0.04 },
  offset: [0, ['*', { parameter: 'amplitude' }, ['sin', ['*', 6, 'x']]], 0],
  rgb: ['r', ['*', 'g', 0.85], 'b']
}
const problems = diagnoseShader3D(ripple)
if (problems.length) throw new Error(problems.join(', '))
const node = { id: 'tile', shape: 'box' as const, materialProgram: { layers: [], shader: ripple } }
const lamp = { id: 'lamp', shape: 'sphere' as const, emissive: 0xff4400 }
const settings = {
  indirect: { radius: 3, strength: 1, samples: 64, bias: 0.02 },
  contacts: 0.35,
  postShader: { rgb: ['r', 'g', ['*', 'b', 0.95]] } satisfies ShaderGraph3D
}
```

Supply `node` and `lamp` in the frame's nodes array. Place the lamp near a visible receiving surface. Use `actor.shader = ripple` on a new GLB actor descriptor to deform before skinning. Supply `settings` on the camera panel. Preserve authored lights using the existing panel lights list. Keep cinematography in Cinemo and graph editing in Maverick IDE.

The camera estimates one diffuse bounce from current panel depth and linear color. Set radius in world units and bias to reject near-coplanar samples. Higher sample counts (4–128, default 24) reduce banding. Use `strength: 0` or omit indirect lighting to retain the original shader. Screen edges, thin occluders, hidden lights and transparency limit accuracy. Use the existing reflection probe and its explicit actor contributors for off-camera reflections. Use direct lights and shadow maps for primary lighting.

Graphs accept numeric parameters, local vertex coordinates x/y/z, UVs u/v and linear color r/g/b. Operations include +, -, *, min, max, sin, cos, abs and saturate. Bind up to four existing KTX2 handles in `textures` and read e.g. `{ texture: 'albedo', channel: 'r' }`. Dispose handles after use. Expression depth is capped at 12, total scalar nodes at 96 and numeric plus sampler uniforms at 48. Use `diagnoseShader3D(graph, 'post')` for panels. Invalid graphs or disposed textures fall back to the underlying look. Offset expressions affect rendered geometry and shadows. Physics, CPU picking, baked normals and motion vectors still use the original mesh. Surface RGB applies to standard and physical materials. Replacing a graph or removing its mesh releases variants. The panel keeps a bounded shader cache until camera bank disposal.

## Reproduction and evidence

After `npm run build`, run `node packages/render3d/test/browser.mjs --light-graph`. The Edge WebGL2 test compares the 64-sample path with 128 samples at 256 × 192. The reference is higher sampling of the same algorithm. The table reports mean absolute 8-bit red differences over a fixed floor patch, x 135–163, y 104–125.

| Scene | Bounce vs off | Wall blocking | Wall moved away | Error vs reference | Difference after cut and return |
|---|---:|---:|---:|---:|---:|
| Exterior | 6.84 | 0.09 | 6.84 | 2.78 | 0 |
| Interior | 7.02 | 0.13 | 7.02 | 2.68 | 0 |

The first draw responded to movement of the emissive box, occluder and sun. With emission off, moving the sun changed the red bounce from 1.53 to 1.70 outdoors and 1.73 to 1.94 indoors. Enabling contacts changed mean red by 9.04 and 9.37. No history buffers are allocated. Three textures remained live with every setting. Local median GPU times over six samples per setting were 0.51 ms off, 0.92 ms at 32, 0.97 ms at 64 and 1.48 ms at 128. These short runs characterize this fixture only.

At 384 × 384 an offscreen actor moved the reflection centroid from x 238 to 145. The test checks both sides inside a room and outdoors, with live and GLB receivers. A skinned two-bone triangle deformed by a shader matched a translated actor with zero pixel error in depth, normal, object ID and shadow captures. Uniform updates, animation, post RGB, texture parity, invalid graph fallback and eight layout changes passed with zero retained mesh programs. Physical devices remain in [external testing](../EXTERNAL-TESTING.md).
