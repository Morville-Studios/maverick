import { resolvePostProcess } from './PostProcess';
import { Camera2D, WorldRect } from './Camera2D';
import { createNative2D, layoutScreenText, type Frame3D, type NativeSurface2D, type Draw2D, type DrawPaint } from '@morvillestudios/maverick/render3d';
import { GameElement } from './GameElement';
import { GameFontConfig } from './GameFontManager';
import { GameLog } from './GameLog';
import { SpriteManager } from './SpriteManager';
import type { PostProcessConfig } from './PostProcess';
export type { Draw2D, DrawPaint } from '@morvillestudios/maverick/render3d';
export type ViewportBlendMode = 'normal' | 'additive' | 'multiply';

/** Options for multi-line wrapped and aligned text rendering. */
export interface TextBlockOptions {
  /** Horizontal alignment inside the target rectangle (default `'left'`). */
  align?: 'left' | 'center' | 'right';
  /** Vertical alignment inside the target rectangle (default `'top'`). */
  valign?: 'top' | 'middle' | 'bottom';
  /** Line height in logical pixels (defaults to `1.25 * fontSize`). */
  lineHeight?: number;
  /** Whether to wrap lines at `rect.width` (default `true`). */
  wrap?: boolean;
}

/** Measured text block layout result returned by `GameViewport.measureText`. */
export interface TextMetricsResult {
  /** Maximum line width in logical pixels. */
  width: number;
  /** Total block height (`lines.length * lineHeight`) in logical pixels. */
  height: number;
  /** Wrapped lines ready to render. */
  lines: string[];
  /** Resolved line height in logical pixels. */
  lineHeight: number;
}

/** 2D coordinate in logical canvas pixels or world units. */
export interface DrawPositions {
  /** Horizontal coordinate. */
  x: number;
  /** Vertical coordinate. */
  y: number;
}

/** Configuration for `GameViewport` sizing, scaling, and debug overlays. */
export interface ViewPortConfig {
  /** When true, `drawElement` outlines active `CollisionBox` bounds. */
  showCollisions?: boolean;
  /** When true, `Game.step` draws an FPS/frame counter overlay. */
  showPerfStats?: boolean;
  /** When true (default), `Game.step` draws a subtle focus/unfocused indicator on the canvas. */
  showFocusIndicator?: boolean;
  /** Target simulation/render rate in frames per second (default `60`). */
  fps?: number;
  /** Logical canvas width in pixels (default `360`). */
  width?: number;
  /** Logical canvas height in pixels (default `270`). */
  height?: number;
  /** Device pixel ratio override (defaults to `window.devicePixelRatio` or `1`). */
  dpr?: number;
  /** Background fill applied by `clear()` (defaults to `'blue'`). */
  bgColor?: DrawPaint;
  /** Configure material preparation before the engine opens its single GPU surface. */
  viewOptions?: Parameters<typeof createNative2D>[1];
}

const DEFAULT_CONFIG: ViewPortConfig = {
  showCollisions: false,
  showPerfStats: false,
  fps: 60,
  width: 360,
  height: 270,
};

export {worldToIso,isoToWorld,type IsometricTileSize} from '@morvillestudios/maverick/render3d';

/** Manages the shared GPU surface, DPR scaling, coordinate mapping, and drawing primitives. */
export class GameViewport {
  private _config: ViewPortConfig;
  private _canvas: HTMLCanvasElement | null = null;
  private _native: NativeSurface2D | null = null;

  get Three() { return this._native?.view ?? null; }

  private get surface(): NativeSurface2D {
    if (!this._native) throw Error('A mounted Three.js viewport is required.');
    return this._native;
  }

  /** Queue GPU drawing commands in logical coordinates. */
  get Draw(): Draw2D { return this.surface.draw; }

  draw3D(frame: Frame3D) { this.surface.draw3D(frame); }

  applyLighting(...args: Parameters<NativeSurface2D['lighting']>) {
    this.surface.lighting(...args);
  }

  discardFrame() { this._native?.discard(); }

  private _postProcess: Required<PostProcessConfig> = resolvePostProcess();
  private _logger: GameLog;
  private _id: number;
  private _sprites: SpriteManager;
  private _dpr: number;
  private _resizeParticipants = new Set<(target: { width: number; height: number }) => () => void>();

  /**
   * Creates a viewport bound to a `SpriteManager` and configuration.
   * @param sprites - Sprite manager used by `drawElement`.
   * @param logger - Game logger instance.
   * @param config - Logical dimensions, FPS, DPR, background color, and debug flags.
   */
  constructor(sprites: SpriteManager, logger: GameLog, config: ViewPortConfig = DEFAULT_CONFIG) {
    this._id = Math.round(Math.random() * 1000);
    this._config = { ...DEFAULT_CONFIG, ...config };
    this._canvas = null;
    this._logger = logger;
    this._sprites = sprites;
    this._dpr = this._config.dpr ?? (typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1);
    this._logger.debug(`GameViewport id#${this._id} created`);
  }

  /** Viewport configuration (logical dimensions, FPS, DPR, debug flags). */
  get Config() {
    return this._config;
  }

  /** Active device pixel ratio applied to the canvas backing store. */
  get DevicePixelRatio(): number {
    return this._dpr;
  }

  /** Currently attached `<canvas>` element, or `null` when detached. */
  get Canvas(): HTMLCanvasElement | null {
    return this._canvas;
  }

  /** Register a validation/commit pair for logical viewport changes. */
  onResize(prepare: (target: { width: number; height: number }) => () => void): () => void {
    this._resizeParticipants.add(prepare);
    return () => this._resizeParticipants.delete(prepare);
  }

  /** Adjust resolution without changing scene layout or pointer coordinates. */
  setRenderScale(scale: number): void {
    if (!Number.isFinite(scale) || scale <= 0 || scale > 1) throw RangeError('Invalid render scale');
    const base = this._config.dpr ?? (typeof window !== 'undefined' && window.devicePixelRatio || 1);
    if (this._dpr === base * scale) return;
    this._dpr = base * scale;
    this.sizeBuffers(this._config.width ?? 360, this._config.height ?? 270);
  }

  /** Resize logical pixels and attached backing stores after all subscribers validate. */
  resize(width: number, height: number): void {
    if (![width, height].every(Number.isFinite) || width <= 0 || height <= 0) throw new Error('Viewport dimensions must be positive finite numbers.');
    const commits = Array.from(this._resizeParticipants, prepare => prepare({ width, height }));
    this._config.width = width; this._config.height = height;
    this.sizeBuffers(width, height);
    for (const commit of commits) commit();
  }

  private sizeBuffers(width: number, height: number) {
    this._native?.resize(width, height, this._dpr);
  }

  private openSurface(canvas: HTMLCanvasElement) {
    return createNative2D(canvas, this._config.viewOptions);
  }

  /** Mount one engine-owned surface. Failed mounts never leave a live view. */
  attachCanvas(canvas: HTMLCanvasElement) {
    if (this._canvas) this.detachCanvas();
    this._dpr = this._config.dpr ?? (typeof window !== 'undefined' && window.devicePixelRatio || 1);
    const surface = this.openSurface(canvas);
    try {
      surface.resize(this._config.width ?? 360, this._config.height ?? 270, this._dpr);
    } catch (error) {
      surface.dispose();
      throw error;
    }
    this._native = surface;
    this._canvas = canvas;
  }

  detachCanvas() {
    const surface = this._native;
    this._native = null;
    this._canvas = null;
    surface?.dispose();
  }


  /** Clears the logical viewport and fills it with `Config.bgColor`. */
  clear() {
    const width = this._config.width || 0;
    const height = this._config.height || 0;
    const ctx = this.Draw;
    ctx.clear();
    ctx.fillStyle = this._config.bgColor || 'blue';
    ctx.fillRect(0, 0, width, height);
  }

  /** Sets the active blend mode (`'normal'`, `'additive'`, or `'multiply'`). */
  setBlendMode(mode: ViewportBlendMode) {
    const ctx = this.Draw;
    if (mode === 'additive') ctx.globalCompositeOperation = 'lighter';
    else if (mode === 'multiply') ctx.globalCompositeOperation = 'multiply';
    else ctx.globalCompositeOperation = 'source-over';
  }

  /** Draws a filled (and optionally stroked) rectangle in logical pixels. */
  drawRect(x: number, y: number, width: number, height: number, color: string, strokeColor?: string, lineWidth = 1) {
    const ctx = this.Draw;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.strokeRect(x, y, width, height);
    }
  }

  /** Draws a filled (and optionally stroked) circle in logical pixels. */
  drawCircle(x: number, y: number, radius: number, color: string, strokeColor?: string, lineWidth = 1) {
    const ctx = this.Draw;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  /** Draws a line segment between `(x1, y1)` and `(x2, y2)` in logical pixels. */
  drawLine(x1: number, y1: number, x2: number, y2: number, color: string, lineWidth = 1) {
    const ctx = this.Draw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  /** Configures screen-space post-processing (`vignette`, `glow`, `tint`). */
  setPostProcess(config: PostProcessConfig) {
    this._postProcess = resolvePostProcess(config);
  }

  /** Active post-processing settings. */
  get PostProcess(): Required<PostProcessConfig> {
    return { ...this._postProcess };
  }

  /** Submit all world, lighting and interface passes together. */
  flush() { this._native?.flush(this._postProcess); }

  /**
   * Pushes a `Camera2D` world-to-screen transform onto the GPU draw-state stack.
   * Pair with `endCamera()` after drawing world-space entities.
   * @param camera - Active `Camera2D` instance.
   */
  beginCamera(camera: Camera2D) {
    const ctx = this.Draw;
    ctx.save();
    ctx.translate(camera.viewportWidth / 2, camera.viewportHeight / 2);
    ctx.scale(camera.zoom, camera.zoom);
    if (camera.rotation !== 0) {
      ctx.rotate(camera.rotation);
    }
    ctx.translate(-(camera.x + camera.ShakeOffset.x), -(camera.y + camera.ShakeOffset.y));
  }

  /** Restores the draw state pushed by `beginCamera()`. */
  endCamera() {
    this.Draw.restore();
  }

  /** Bounding client rect origin and CSS dimensions of the attached canvas. */
  get PagePosition() {
    const rect = this._canvas?.getBoundingClientRect();
    return {
      left: rect?.left || 0,
      top: rect?.top || 0,
      width: rect?.width || this._config.width || 0,
      height: rect?.height || this._config.height || 0,
    };
  }

  /** Converts client viewport coordinates (e.g. MouseEvent.clientX/Y) into logical canvas coordinates. */
  clientToLogical(clientX: number, clientY: number): DrawPositions {
    const page = this.PagePosition;
    const logicalWidth = this._config.width || 1;
    const logicalHeight = this._config.height || 1;
    const scaleX = page.width > 0 ? logicalWidth / page.width : 1;
    const scaleY = page.height > 0 ? logicalHeight / page.height : 1;
    return {
      x: (clientX - page.left) * scaleX,
      y: (clientY - page.top) * scaleY,
    };
  }

  /**
   * Draws a `GameElement` using its registered `SpriteConfig` (crop, offset, scale) or raw image source.
   * Outlines active `CollisionBox` bounds when `Config.showCollisions` is true.
   * @param element - Element to render.
   * @param pos - Optional position override in logical canvas pixels.
   */
  drawElement(element: GameElement, pos?: DrawPositions) {
    const ctx = this.Draw;
    const drawPos = pos ?? element.getWorldPosition();

    const rotation = element.Config.rotation ?? 0;
    const flipX = element.Config.flipX ?? false;
    const flipY = element.Config.flipY ?? false;
    const alpha = element.Config.alpha ?? 1;
    const hasTransform = rotation !== 0 || flipX || flipY || alpha !== 1;

    const spriteKey = element.Config.sprite;
    if (spriteKey) {
      if (hasTransform && typeof ctx.save === 'function') {
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(drawPos.x, drawPos.y);
        if (rotation !== 0) {
          ctx.rotate(rotation);
        }
        if (flipX || flipY) {
          ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
        }
      }

      const targetX = hasTransform ? 0 : drawPos.x;
      const targetY = hasTransform ? 0 : drawPos.y;

      if (this._sprites.hasSprite(spriteKey)) {
        const sprite = this._sprites.getSprite(spriteKey);
        const image = this._sprites.getSource(sprite.source);
        if (image) {
          const { x: sx, y: sy, width: sw, height: sh } = sprite.spriteCoordinates;
          const spriteScale = element.Config.spriteScale ?? 1;
          const scale = (sprite.scale ?? 1) * spriteScale;
          const dx = targetX + sprite.renderOffset.x * spriteScale;
          const dy = targetY + sprite.renderOffset.y * spriteScale;
          ctx.drawImage(image, sx, sy, sw, sh, dx, dy, sw * scale, sh * scale);
        }
      } else {
        const image = this._sprites.getSource(spriteKey);
        if (image) {
          ctx.drawImage(image, targetX, targetY);
        }
      }

      if (hasTransform && typeof ctx.restore === 'function') {
        ctx.restore();
      }
    }

    if (this._config.showCollisions && element.Config.collisions?.Active) {
      for (const bx of element.Config.collisions.Boxes) {
        ctx.beginPath();
        ctx.strokeStyle = bx.Color;
        ctx.rect(bx.XPos, bx.YPos, bx.Width, bx.Height);
        ctx.stroke();
      }
    }
  }

  /**
   * Draws text at `pos` using `GameFontConfig` (`style`, `variant`, `weight`, `size`, `family`, `color`, and optional stroke).
   * @param text - String to render.
   * @param pos - Top-left position in logical canvas pixels.
   * @param font - Font styling configuration.
   */
  drawText(text: string, pos: DrawPositions, font: GameFontConfig) {
    const ctx = this.Draw;
    pos = pos || { x: 0, y: 0 };

    const style = font.style || 'normal';
    const variant = font.variant || 'normal';
    const weight = font.weight || 'normal';
    const size = font.size || '10px';
    const family = font.family || 'Arial';
    const color = font.color || '#000';

    ctx.font = `${style} ${variant} ${weight} ${size} ${family}`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = color;
    ctx.fillText(text, pos.x, pos.y);

    if (font.stroke_width) {
      ctx.strokeStyle = font.stroke_color || '#fff';
      ctx.lineWidth = font.stroke_width;
      ctx.strokeText(text, pos.x, pos.y);
    }
  }

  private applyFontString(font: GameFontConfig): number {
    const style = font.style || 'normal';
    const variant = font.variant || 'normal';
    const weight = font.weight || 'normal';
    const size = font.size || '10px';
    const family = font.family || 'Arial';
    if (this._native?.draw) {
      this.Draw.font = `${style} ${variant} ${weight} ${size} ${family}`;
    }
    const parsed = parseFloat(size);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
  }

  private measureLineWidth(line: string, fontSizePx: number): number {
    if (this._native?.draw && typeof this._native?.draw.measureText === 'function') {
      return this._native?.draw.measureText(line).width;
    }
    return line.length * fontSizePx * 0.6;
  }

  /**
   * Measures and wraps `text` for a given `font` and optional `maxWidth`.
   * @param text - Input text (supports `\n` paragraphs).
   * @param font - Font styling configuration.
   * @param maxWidth - Maximum line width in logical pixels before wrapping.
   * @param options - Optional wrapping and line-height settings.
   */
  measureText(
    text: string,
    font: GameFontConfig,
    maxWidth?: number,
    options: Pick<TextBlockOptions, 'lineHeight' | 'wrap'> = {}
  ): TextMetricsResult {
    const fontSizePx = this.applyFontString(font);
    const lineHeight = options.lineHeight ?? Math.ceil(fontSizePx * 1.25);
    const wrap = options.wrap !== false && maxWidth !== undefined && maxWidth > 0;

    const layout = layoutScreenText(text, wrap ? maxWidth! : Number.MAX_VALUE, Number.MAX_VALUE,
      { lineHeight, wrap }, line => this.measureLineWidth(line, fontSizePx));
    let width = 0;
    const lines = layout.lines.map(line => {
      width = Math.max(width, line.width);
      return line.text;
    });
    return { width, height: layout.height, lines, lineHeight };
  }

  /**
   * Renders wrapped and aligned multi-line text inside `rect`.
   * @param text - Text content to render.
   * @param rect - Target bounding box in logical canvas pixels.
   * @param font - Font styling configuration.
   * @param options - Alignment, wrapping, and line-height options.
   */
  drawTextBlock(text: string, rect: WorldRect, font: GameFontConfig, options: TextBlockOptions = {}) {
    const ctx = this.Draw;
    const metrics = this.measureText(text, font, rect.width, options);
    const fontSizePx = this.applyFontString(font);
    const align = options.align ?? 'left';
    const valign = options.valign ?? 'top';

    let startY = rect.y;
    if (valign === 'middle') {
      startY = rect.y + (rect.height - metrics.height) / 2;
    } else if (valign === 'bottom') {
      startY = rect.y + rect.height - metrics.height;
    }

    ctx.textBaseline = 'top';
    ctx.fillStyle = font.color || '#000';

    for (let i = 0; i < metrics.lines.length; i += 1) {
      const line = metrics.lines[i];
      const lineW = this.measureLineWidth(line, fontSizePx);
      let x = rect.x;
      if (align === 'center') {
        x = rect.x + (rect.width - lineW) / 2;
      } else if (align === 'right') {
        x = rect.x + rect.width - lineW;
      }
      const y = startY + i * metrics.lineHeight;
      ctx.fillText(line, x, y);
      if (font.stroke_width) {
        ctx.strokeStyle = font.stroke_color || '#fff';
        ctx.lineWidth = font.stroke_width;
        ctx.strokeText(line, x, y);
      }
    }
  }
}
