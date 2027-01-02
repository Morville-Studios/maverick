import type {ScreenPass} from './scene.js'

/** Trusted GLSL ES 3 triangle list using gl_VertexID. Output straight-alpha sRGB. */
export interface ShaderImageOptions {
  vertex:string
  fragment:string
  count:number
  width:number
  height:number
  /** Source sampler name, default sheet. */
  sampler?:string
  samples?:number
  /** Blend straight-alpha fragments in submission order, retaining depth testing. */
  composite?:boolean
  /** Prefilter a persistent GPU image for later minification. Opt out for per-frame targets. */
  mipmaps?:boolean
  /** Pixel-exact output sampling. Mutually exclusive with mipmaps. */
  nearest?:boolean
}
export interface GPUImage {
  readonly kind:'gpu-image'
  readonly width:number
  readonly height:number
}
/** A reusable transparent layer at an independent pixel resolution. */
export interface ScreenImage {
  /** Replaces the previous image. Submit pending draws before rendering again. */
  render(pass:ScreenPass):GPUImage
  dispose():void
}
export type ShaderImageSource=HTMLCanvasElement|HTMLImageElement|GPUImage
/** Scalars, vectors, column-major matrices and additional sampler2D inputs. */
export type ShaderImageUniform=number|boolean|readonly number[]|Float32Array|ShaderImageSource
export interface ShaderImageDraw {
  source:ShaderImageSource
  uniforms:Readonly<Record<string,ShaderImageUniform>>
}
export interface ShaderImage {
  /** Submit before overwriting. GPU sources use native bottom-left UVs.
   * Image assets use top-left coordinates. The source remains caller-owned. */
  render(source:ShaderImageSource, uniforms:ShaderImageDraw['uniforms'], scale?:number):GPUImage
  /** One clear and one shared depth buffer. Supply the same uniform names for every draw. */
  renderGroup(entries:readonly ShaderImageDraw[],scale?:number):GPUImage
  /** Notify the shared texture cache after editing previously submitted source pixels. */
  invalidate(source:HTMLCanvasElement|HTMLImageElement):void
  dispose():void
}
export interface SnapshotOptions {
  /** Output pixels. Each dimension defaults to the current drawing buffer. */
  width?:number
  height?:number
  grayscale?:boolean
  /** Gaussian sigma in output pixels, 0 to 8. */
  blur?:number
  /** Generate levels for subsequent sampling at multiple resolutions. */
  mipmaps?:boolean
  /** Preserve framebuffer alpha encoding for a reusable full-resolution copy.
   * Incompatible with resizing, mipmaps and color or blur filters. */
  premultiplied?:boolean
}
export interface GPUSnapshot extends GPUImage {
  /** False on release, context loss or view disposal. Capture again after recovery. */
  readonly valid:boolean
  dispose():void
}
