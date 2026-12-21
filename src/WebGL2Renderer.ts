import { createViewport, type ScreenItem, type Viewport3D } from '@morvillestudios/maverick/render3d';

/** Blend modes supported by `GameViewport` and `WebGL2Renderer`. */
export type ViewportBlendMode = 'normal' | 'additive' | 'multiply';

/** Post-processing effect settings for `WebGL2Renderer` and `GameViewport.setPostProcess`. */
export interface PostProcessConfig {
  /** Vignette edge darkening intensity in `0..1` (default `0`). */
  vignette?: number;
  /** Additive bloom/glow boost in `0..1` (default `0`). */
  glow?: number;
  /** Optional screen-space CSS hex color tint (e.g. `'#ffeedd'`). */
  tint?: string;
}

/** Parses CSS hex (`#rgb` / `#rrggbb`) or returns white `[1,1,1,1]`. */
export function parseCssColorRgba(color: string, alpha = 1): [number, number, number, number] {
  if (typeof color === 'string' && color.startsWith('#')) {
    const hex = color.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16) / 255;
      const g = parseInt(hex[1] + hex[1], 16) / 255;
      const b = parseInt(hex[2] + hex[2], 16) / 255;
      return [r, g, b, alpha];
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16) / 255;
      const g = parseInt(hex.slice(2, 4), 16) / 255;
      const b = parseInt(hex.slice(4, 6), 16) / 255;
      return [r, g, b, alpha];
    }
  }
  return [1, 1, 1, alpha];
}

function rgb(color: string): number {
  const [r,g,b] = parseCssColorRgba(color);
  return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
}

const camera = { kind: 'orthographic', height: 1, position: [0,0,1], target: [0,0,0] } as const;

/** Compatibility API for quad drawing. All graphics resources belong to a Maverick Three.js viewport. */
export class WebGL2Renderer {
  readonly view: Viewport3D;
  private readonly items: ScreenItem[] = [];
  private readonly updated = new WeakSet<TexImageSource>();
  private readonly canvas: HTMLCanvasElement;
  private blend: ViewportBlendMode = 'normal';
  private _postProcess: Required<PostProcessConfig> = { vignette: 0, glow: 0, tint: '#ffffff' };

  constructor(gl: WebGL2RenderingContext, private logicalWidth: number, private logicalHeight: number,
              private readonly maxQuads = 2048) {
    this.canvas = gl.canvas as HTMLCanvasElement;
    this.view = createViewport(this.canvas, { retain2D: true });
  }

  /** Returns null when the canvas cannot supply a Three.js viewport. */
  static tryCreate(canvas: HTMLCanvasElement, logicalWidth: number, logicalHeight: number): WebGL2Renderer | null {
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
      return gl ? new WebGL2Renderer(gl, logicalWidth, logicalHeight) : null;
    } catch {
      return null;
    }
  }

  resize(logicalWidth: number, logicalHeight: number) {
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.view.resize(this.canvas.width, this.canvas.height);
  }

  clear(color = '#000000') {
    this.items.length = 0;
    this.view.render({ camera, nodes: [], background: rgb(color) });
  }

  setBlendMode(mode: ViewportBlendMode) {
    this.blend = mode;
  }

  private append(item: ScreenItem) {
    if (!item.width || !item.height) return;
    if (this.items.length >= this.maxQuads) this.submit(false);
    item.blend = this.blend;
    if (item.width < 0 || item.height < 0) {
      const {x, y, width, height} = item;
      item.transform = [Math.sign(width), 0, 0, Math.sign(height), x, y];
      item.x = item.y = 0;
      item.width = Math.abs(width);
      item.height = Math.abs(height);
    }
    this.items.push(item);
  }

  drawRect(x: number, y: number, w: number, h: number, color: string, alpha = 1) {
    this.append({ x, y, width: w, height: h, color: rgb(color), opacity: Math.min(1, Math.max(0, alpha)) });
  }

  drawImageQuad(
    source: TexImageSource & { width: number; height: number },
    sx: number, sy: number, sw: number, sh: number,
    dx: number, dy: number, dw: number, dh: number,
    alpha = 1, tint = '#ffffff'
  ) {
    if (!sw || !sh) return;
    this.append({
      image: source as ScreenItem['image'], crop: [sx, sy, sw, sh],
      x: dx, y: dy, width: dw, height: dh,
      opacity: Math.min(1, Math.max(0, alpha)), color: rgb(tint),
      dynamic: this.updated.has(source) || 'getContext' in source || 'videoWidth' in source,
    });
  }

  /** Mark a mutable source for refresh by the screen pass on its next draw. */
  uploadTexture(source: TexImageSource) {
    this.updated.add(source);
    for (const item of this.items) if (item.image === source) item.dynamic = true;
  }

  private submit(final: boolean) {
    if (!this.items.length) return;
    const { vignette, glow, tint } = this._postProcess;
    const effects = final && (vignette || glow || tint !== '#ffffff')
      ? { vignette, glow, tint: rgb(tint) } : undefined;
    try {
      this.view.render({ camera, nodes: [], overlays: [{
        width: this.logicalWidth, height: this.logicalHeight, items: this.items, effects
      }] }, { clear: false });
    } finally {
      this.items.length = 0;
    }
  }

  flush() { this.submit(true); }

  /** Configures post-processing parameters (`vignette`, `glow`, `tint`) clamped to valid ranges. */
  setPostProcess(config: PostProcessConfig) {
    this._postProcess = {
      vignette: Math.min(1, Math.max(0, config.vignette ?? 0)),
      glow: Math.min(1, Math.max(0, config.glow ?? 0)),
      tint: config.tint ?? '#ffffff',
    };
  }

  /** Current resolved post-processing configuration. */
  get PostProcess(): Required<PostProcessConfig> {
    return { ...this._postProcess };
  }

  dispose() {
    this.items.length = 0;
    this.view.dispose();
  }
}
