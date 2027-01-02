# M14-GPU-01 · strict GPU presentation

31 December 2026. This is the stricter ANIKRA feedback gate under [M14-GPU-01](M14-GPU-01.md). Earlier measurements cover one visible WebGL2 renderer and zero full-screen uploads. They do not prove zero runtime Canvas 2D requests.

## Preflight

Read the arena's native handoff, the [IDE review](https://github.com/Morville-Studios/maverick-ide/blob/master/docs/ANIKRA.md) and the [consumer brief](../../AI-GUIDE.md#morville-consumer-capability-brief). The 1.2.1 arena and 1.3.1 published control already support sprite crops, masks, ordered overlays and node-bound screens. Keep their pins. The new command encoder and transparent layers cover paths, controls and shader inputs. BrushAssets still takes a context for color, gradients, labels and measurement. ScreenPasses also rasterizes declarative labels. The explicit offline video still API is independent of the game display.

The lock pins three and @types/three 0.180.0. [Installed WebGLTextures](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLTextures.js) and [r188](https://github.com/mrdoob/three.js/blob/r188/src/renderers/webgl/WebGLTextures.js) probe OffscreenCanvas 2D at startup and restoration, plus a resize path for oversized images. The constructor has no switch. An upgrade alone cannot fix this. Preserve the pinned MIT dependency and use a separately verified strict build to suppress that probe and reject oversized inputs. Do not mutate globals or omit initialization from counters.

Reuse [Three color conversion](https://github.com/mrdoob/three.js/blob/r180/manual/en/color-management.html), one-row RGBA ramps, existing ScreenItem crops and [grapheme segmentation](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter). A licensed offline atlas gives deterministic measurements without DOM layout. Per-frame SVG decoding cannot satisfy synchronous drawing. A second font engine would add tooling, runtime and licensing costs. A bitmap atlas has finite coverage and needs adequate source resolution and padding. The asset owner supplies font licensing, glyphs and shaped runs. The engine consumes them and reports missing data. No runtime fallback or new dependency.

## Candidate API

Supply `viewOptions` to GameViewport or the same options to `createNative2D`, `createViewport` or `createScreenViewport`. Pair the runtime option with the verified strict build of Three. Enabling the option alone cannot change upstream initialization.

```ts
import {createNative2D, type GlyphAtlas} from '@morvillestudios/maverick/render3d'

export function start(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const atlas: GlyphAtlas = {
    image, size: 16, ascent: 12, descent: 4,
    glyphs: { A: {crop: [0, 0, 16, 16], advance: 16}, ' ': {advance: 8} }
  }
  const surface = createNative2D(canvas, {
    strictGPU: true, glyphs: (_font, stroke) => stroke ? undefined : atlas
  })
  surface.resize(320, 180, 1)
  try {
    surface.draw.font = '16px UI'
    surface.draw.fillStyle = '#ffffff'
    surface.draw.fillText('A A', 16, 40)
    surface.flush({vignette: 0, glow: 0, tint: '#fff'})
    return surface
  } catch (error) {
    surface.dispose()
    throw error
  }
}
```

Pass a decoded, padded sprite sheet that fits the device texture limit. Keep the image available for recovery. Dispose the returned surface at teardown. For production, select the licensed sheet by font, locale and stroke width. Use white glyphs with coverage in alpha. `size`, positive ascent and descent, advance, and optional baseline offsets `x` and `y` are in atlas pixels. Offsets default to zero and negative ascent. A missing crop reserves advance without painting. Each exact run wins over grapheme lookup. Supply pre-shaped runs for ligatures, kerning and RTL. This renderer has no font shaping or fallback-font discovery.

Use CSS pixel font sizes, solid text paint and an independent outline atlas for `strokeText`. ScreenItem labels use the same metrics with `layoutScreenText` wrapping and ellipsis. Use Draw for shadows and outlines. Missing glyphs, absent font metrics, invalid crops and unsupported paint throw. Hex, standard named colors, RGB and HSL with numeric degree hue are supported. Linear and concentric radial fills use a cached one-row ImageData texture. Feed video directly with `frame()` and keep offline `snapshotAt` out of the runtime.

## Gates

Focused source check, 31 December 2026. Four tests in `packages/render3d/test/strict-gpu.test.mjs` passed under Node 22.12 with the four changed brush, color and atlas modules loaded directly and existing compiled dependencies. Reproduce on the complete build with `node --test packages/render3d/test/strict-gpu.test.mjs`. Synthetic metrics prove command placement and rejection behavior only. Browser, measured event counts and visual acceptance remain separate.

- Compare portraits, gradients, glyphs, curved masks, multiple depths, transformed hit regions and modal focus in an isolated managed sample. Verify English, Japanese, Korean, simplified and traditional Chinese separately. Include missing glyph and malformed asset rejection.
- Instrument HTML and OffscreenCanvas from startup, through context restoration and remount. Require one WebGL2 context and zero 2D requests, including dependency probes. Record uploads, readbacks, memory, latency and frame percentiles during cold and repeated swipes, tilt, resize and input. Retain the existing timing and image limits.
- Engine owns the runtime and public API. IDE owns preview, MCP, project generation and exported SDK parity. The arena owns art, controls, input policy and production adoption. Keep actual desktop browser evidence, physical mobile, IDE and creative review separate. Keep previous consumers on their verified package until matched qualification.
