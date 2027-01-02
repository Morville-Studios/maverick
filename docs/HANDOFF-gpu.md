# GPU rendering handoff

**M14-GPU-01 and SC-MAV-PRISM-01 · 2.0.0 candidate.** The milestone IDs still refer to the [1.4 planning specification](https://github.com/Morville-Studios/maverick/blob/master/docs/SPEC-1.4.0.md). Use a disposable install for evaluation. Keep the last working published dependency and project revision until a released package passes the project's own comparison. The [migration table](HANDOFF-200.md) lists removed interfaces.

## One surface for gameplay and UI

Mount the game once. Use `game.Viewport.Three` for persistent GPU resources. Submit the world with `game.Viewport.draw3D(frame)`, then issue `game.Viewport.Draw` commands. The game flushes after drawing. A standalone application can use `createNative2D(canvas)` from `@morvillestudios/maverick/render3d` with its own clock, call `resize(logicalWidth,logicalHeight,dpr)`, then `draw3D`, `draw` commands and `flush({tint:'#fff',glow:0,vignette:0})` once per frame. Dispose the surface when leaving. Never attach another renderer to that canvas.

### M14-GPU-01 · circular portraits and scrolling

The IDE reproduced a circular path rejection in ANIKRA's brand header on 1.2.1 and 1.3.1. Both releases already accept an ellipse in `ScreenItem.masks`. Use this declarative form for a fixed portrait inside a scrolling panel. The candidate also maps `Draw.arc` followed by `clip()` to an analytic ellipse mask.

```ts
import type { Frame3D, ScreenMask } from '@morvillestudios/maverick/render3d'

export function panel(portrait: HTMLImageElement, scroll: number): Frame3D {
  const masks: ScreenMask[] = [
    { x: 8, y: 8, width: 184, height: 80 },
    { shape: 'ellipse', x: 16, y: 16, width: 64, height: 64 }
  ]
  return {
    camera: { kind: 'perspective', position: [0, 0, 4], target: [0, 0, 0], fov: .8 },
    nodes: [{ id: 'object', shape: 'box', color: 0x1c9daa }],
    overlays: [{ width: 960, height: 540, items: [
      { image: portrait, x: 16, y: 16 - scroll, width: 64, height: 96, masks }
    ] }]
  }
}
```

Use `Draw.save()`, `beginPath()`, `arc(cx,cy,r,0,Math.PI*2)`, `clip()`, image commands, then `restore()` for an immediate drawing section. Define the clip before translating the content. The candidate supports full ellipses, rounded rectangles, triangles and convex quads. A mask stack accepts up to eight intersections including inverted masks. Use image alpha for an irregular contour. Arbitrary browser paths, SVG path handles and automatic hit-area clipping are outside this API.

### Choosing a space

| Need | Operation |
| --- | --- |
| World geometry | Choose perspective or orthographic in `Frame3D.camera`. Use `screens` bound to a node for world panels subject to occlusion. |
| Independent display order | Use `overlays` in painter order. HUD passes ignore world depth. Use `capture:false` to omit an overlay from a clean capture. |
| Pointer transfer | Use viewport logical input and test HUD hit areas first. For a world panel call `Three.pickScreen(x / width, y / height)` on the last presented scene. Use `screenProjection3D({camera,width,height})` from `/production` to project a point or construct a ray. Recompute after camera, viewport or safe-area changes. |
| Batching | Submit adjacent sprites from one atlas with the same blend and masks array. Use `drawNineSlice` from the root for scalable panels. Keep crops inside the source. High-quality mipmaps apply to whole images only. |
| Text | Load licensed fonts before measuring. Use `screenTextRuns` and `layoutScreenText` for grapheme-safe splitting and wrapping. Bounded glyph runs are rasterized on demand and composited by the GPU. Check actual CJK glyphs and line breaks on target devices. This path provides no bundled fonts or distance-field font atlas. |
| Reusable groups | Cache a `Three.createScreenImage(pixelWidth,pixelHeight)` and call `render({width,height,items})` when contents change. The pass dimensions are logical. For a pause effect use `Draw.snapshot({mipmaps:true})` after the world is ready. Dispose cached images and snapshots on replacement. |

### Transparent control layers

Use `Draw.paintLayer` to cache a panel or supply a transparent image to a relief shader. It records into an existing `ScreenImage` on the same view and leaves queued world and HUD commands untouched. It clears the layer on each call. Pass logical dimensions when they differ from the target's pixel size.

```js
export function makeBadge(view, draw, portrait) {
  const target = view.createScreenImage(128, 128)
  try {
    const image = draw.paintLayer(target, pen => {
      pen.beginPath()
      pen.arc(32, 32, 30, 0, 2 * Math.PI)
      pen.clip()
      pen.drawImage(portrait, 0, 0, 64, 64)
    }, 64, 64)
    return { image, dispose() { target.dispose() } }
  } catch (error) {
    target.dispose()
    throw error
  }
}
```

Create the badge when the portrait changes. Draw `badge.image` at the desired logical size and dispose it after its last submitted use. Each callback starts with fresh drawing state. Use the supplied brush synchronously, including for nested layers with distinct targets. A layer cannot sample itself or capture the visible surface. Recreate it on context restoration. GLSL consumers sample premultiplied RGB with bottom-left UVs.

## SC-MAV-PRISM-01 · reflective and selective finishes

Export self-contained GLB 2 with an approved base material and optional `KHR_materials_iridescence` and `KHR_materials_clearcoat` under `extensionsUsed`. Direct loading still rejects required extensions. Check the exported fallback with the author before changing any required extension. The [portable import check](https://github.com/Morville-Studios/maverick/blob/master/packages/render3d/test/actor-materials.test.mjs) verifies three independently named slots, 40 mm surface separation and preservation of the 120–410 nm coating range. Those fixture dimensions have no role in runtime defaults.

Use authored GLB material slots for physical thickness, rounded geometry, separate front, back and rim materials, normal maps, clearcoat and iridescence. Inspect the actual export. A plain box does not generate those features. Use reflection probes for scene reflections and material layers for simple color operations. The candidate's validated material graph adds fragment-only `facing`, `lightFacing`, `normal.x/y/z`, `view.x/y/z`, `light.x/y/z` and `light.r/g/b`. Directions use camera coordinates. The first directional light supplies direction and linear intensity, or zero when absent. These inputs are unavailable to vertex displacement and panel post effects. Check the graph with `diagnoseShader3D` from `/production`.

```ts
import type { Node3D } from '@morvillestudios/maverick/render3d'

export const lens: Node3D = {
  id: 'lens', shape: 'sphere', roughness: .2,
  materialProgram: { layers: [], shader: {
    rgb: ['facing', 'lightFacing', ['saturate', 'light.r']]
  } }
}
```

For an authored geometric effect or masks beyond the graph, use trusted WebGL2 GLSL ES 3 and a same-view render target. This minimal JavaScript example tints the marked regions of a prop. The caller supplies immutable image assets and a normalized light vector. The stylized response is illustrative. A production physically based finish needs calibrated materials.

```js
export function makeCoating(view, artwork, mask) {
  const effect = view.createShaderImage({
    width: 512, height: 512, count: 3, composite: true,
    vertex: `out vec2 uv;
      void main(){
        vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        uv=vec2(p.x,1.-p.y);
        gl_Position=vec4(p*2.-1.,0.,1.);
      }`,
    fragment: `precision highp float;
      in vec2 uv; uniform sampler2D sheet,foil;
      uniform vec3 lamp; out vec4 result;
      void main(){
        vec4 base=texture(sheet,uv);
        vec3 n=normalize(vec3(uv-.5,1.));
        vec3 band=.5+.5*cos(12.*dot(n,lamp)+vec3(0.,2.1,4.2));
        result=vec4(mix(base.rgb,band,.65*texture(foil,uv).r),base.a);
      }`
  })
  return {
    image(lamp) { return effect.render(artwork, { foil: mask, lamp }) },
    dispose() { effect.dispose() }
  }
}
```

Create once, then pass `coating.image([0,0,1])` to `Draw.drawImage` or a screen item. Keep a target for each output you need simultaneously. Submit queued draws before overwriting or disposing a target. Use `renderGroup([{source,uniforms}, ...])` for multiple placements of one program with a single clear, shared depth and ordered submission. Each entry must supply the same uniform names, including on later frames. Supply depth and transforms in the vertex shader. Use `composite:true` for straight-alpha fragment blending. Omit it for raw replacement writes. Sampling coordinates start at the top left for artwork and bottom left for GPU outputs. When sampling a screen layer or composited output directly in GLSL, account for premultiplied RGB. The normal Draw path handles it automatically.

For a full-view effect used only once, use `draw.drawShaderGroup(shader, entries)`. It submits queued commands, starts a fresh depth group and draws straight-alpha outputs in order onto the game canvas. Set `composite:true` and match the drawing buffer dimensions. The canvas determines antialiasing. Specify screen placement, masking and opacity in the shader. Brush transforms and clips do not apply to this call. Keep `renderGroup` for reusable textures, independent sampling or paintLayer callbacks. Always finish the frame with the normal flush.

Immutable artwork is shared across shader programs within one view. Call `effect.invalidate(artwork)` after editing the same source. Supplying a different source selects the replacement. Texture leases end when a program stops referencing an asset or is disposed. Choose `nearest:true` for pixel art or `mipmaps:true` for shrinking a stable image. Sampling the current output, disposed images or another view's textures is rejected. Recreate targets and rebind sources after context restoration. Require WebGL2 for these procedural shaders. Keep WebGPU selection for eligible scenes.

For a shader that repeatedly samples the current display at full resolution, create `const image = draw.snapshot({premultiplied:true})` once. Call `draw.refreshSnapshot(image)` after drawing the next input and before running the shader. This copies into one reusable same-context texture with no intermediate drawing pass. Recreate it on resize or when `image.valid` becomes false. Dispose it after its final use. Use the ordinary snapshot path for resizing, mipmaps, grayscale or blur.

## Evidence and adoption

- The IDE measured zero full-size uploads over 60 frames for native UI, masked world UI and cached foil in both published controls. The older Canvas and external paths each uploaded 60, uncached foil 120. Cadence varied. This establishes no FPS gain.
- The candidate renderer build and 21 focused portable checks passed for command encoding, nested clips, texture sharing, grouped uniforms, snapshot reuse, display readback and shader validation. Run `node --experimental-websocket test/browser.mjs --render-suite=gpu14` in `packages/render3d` after building the complete project. The [public API fixture](https://github.com/Morville-Studios/maverick/blob/master/packages/render3d/test/render-gpu14.mjs) exercises a 760 × 920 non-card coating, both projections, a masked HUD, 60 warm frames, ten resize/dispose cycles and context loss. GPU qualification is separate from those portable checks.
- **ANIKRA** retains artwork, patterns, game rules and animation. Compare its exact revision at front, back, edge, tilt and light positions, inspect mask readability and alpha, and verify focus transitions, cached hand composition and restoration. Do not retire the production path until matched evidence and visual approval pass.
- **Maverick IDE** should generate one mounted viewport and consume the public profiler. The IDE owns authoring and inspection. **Avatarium** supplies material slots, maps, geometry and rig semantics. **Cinemo** controls looks, timing and delivery. **Cat Fighters** keeps gameplay offsets. CF-IDE-03 through CF-IDE-06 have no new renderer requirement.
- Record the pin, fixture digest, viewport, hardware, first divergent frame, timing, memory, input steps and rollback in the originating project's handoff. Track remaining gates under [M14-GPU-01](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/tasks/M14-GPU-01.md) and [SC-MAV-PRISM-01](https://github.com/Morville-Studios/maverick/blob/master/docs/engineering/tasks/SC-MAV-PRISM-01.md).

## Strict GPU games

Choose this stricter contract if even a detached text rasterizer or capability probe is forbidden. Use the package's build plugin **and** runtime options. For a Vite production build include `strictThreePlugin()` from `@morvillestudios/maverick/strict-build` in `plugins`. Bundle the pinned Three.js 0.180.0 ESM input. The plugin checks the source digest, omits its startup raster probe and rejects oversized textures instead of resizing them. A changed build requires requalification. A prebundled tutorial script cannot be retrofitted with the plugin.

Pass `{strictGPU: true, glyphs: (font, strokeWidth) => lookup(font, strokeWidth)}` as view options. Return a prepared `GlyphAtlas` with an image, size, ascent, descent and a glyph map. Each visible glyph needs a crop in source pixels and an advance. Spaces only need an advance. Supply stroke variants and sufficient coverage for every supported locale. Shape complex runs before drawing and reject missing glyphs during asset validation. Use solid ink for text. Test masks, gradients, clipping, transforms and line wrapping using the actual game fonts.

Use the same view and frame clock for 3D, UI and effects. Instrument both canvas prototypes before loading any modules and through restore. Count **requests** for a 2D context, texture submissions and readbacks on the interaction path. Verify desktop, physical mobile, IDE preview and standalone export separately. If the strict build or required artwork fails validation, surface the incompatibility. Do not switch silently to a raster path.

### Bound memory while inspecting an object

If a modal freezes the world, finish the world and snapshot it once. The snapshot owns its pixels. Release page, overlay and temporary source targets after their last submission if the modal will cover them for its entire lifetime. Use the snapshot as input to a direct shader group. Keep the interactive object separate. When returning, discard the snapshot and repopulate visible pages from game state. On context restoration, invalidate every dependent image and rebuild from the original content. Measure both opening and closing costs before adopting this strategy. Avoid evicting images that are still being sampled or that must animate behind the modal.

To keep a static thumbnail independently of its shader inputs, render the output into a same-size screen image once with smoothing disabled. Release the temporary shader image only after that copy completes. Bound the thumbnail cache and dispose entries on eviction. Use direct groups instead for live objects.
