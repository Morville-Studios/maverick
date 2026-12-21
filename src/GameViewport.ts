import { Camera2D, WorldRect } from './Camera2D';
import { createViewport, createNative2D, type Frame3D, type Viewport3D } from '@morvillestudios/maverick/render3d';
import { GameElement } from './GameElement';
import { GameFontConfig } from './GameFontManager';
import { GameLog } from './GameLog';
import { SpriteManager } from './SpriteManager';
import { parseCssColorRgba, PostProcessConfig, ViewportBlendMode, WebGL2Renderer } from './WebGL2Renderer';

/** Rendering backend mode for `GameViewport`. */
export type ViewportRendererMode = 'three' | 'canvas2d' | 'webgl2' | 'external';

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

/** Tile dimensions in pixels used for isometric 2.5D projection helpers. */
export interface IsometricTileSize {
  /** Full diamond width of one tile in logical pixels. */
  tileWidth: number;
  /** Full diamond height of one tile in logical pixels. */
  tileHeight: number;
}

/** Drawing commands and optional access to the shared Three.js view. */
export interface NativeSurface2D {
  readonly view?: Viewport3D;
  draw3D?(frame: Frame3D): void;
  readonly context: CanvasRenderingContext2D;
  resize(width: number, height: number, ratio: number): void;
  lighting?(ambient: string, darkness: number, lights: {x:number; y:number; radius:number; intensity:number; color:string}[]): void;
  flush(config: Required<PostProcessConfig>): void;
  dispose(): void;
}

/** Legacy paths and filters draw into a texture. Only Three.js owns the display. */
function canvasTextureSurface(canvas: HTMLCanvasElement): NativeSurface2D {
  const image = canvas.ownerDocument.createElement('canvas');
  const context = image.getContext('2d');
  if (!context) throw new Error('Unable to create a drawing texture.');
  const view = createViewport(canvas, {retain2D:true});
  let width = 1, height = 1, world: Frame3D | undefined;
  return {
    view, context,
    resize(w,h,ratio) {
      width=w; height=h;
      image.width=Math.round(w*ratio); image.height=Math.round(h*ratio);
      context.setTransform(ratio,0,0,ratio,0,0);
      view.resize(w,h,ratio);
    },
    draw3D(frame) {
      world=frame;
      context.save();
      context.resetTransform();
      context.clearRect(0,0,image.width,image.height);
      context.restore();
    },
    flush({vignette,glow,tint}) {
      const frame=world;
      world=undefined;
      const [r,g,b]=parseCssColorRgba(tint);
      const color = (Math.round(255*r)<<16) | (Math.round(255*g)<<8) | Math.round(255*b);
      const effects = vignette || glow || color !== 0xffffff ? { vignette, glow, tint: color } : undefined;
      const pass = { width, height, items: [{ x:0, y:0, width, height, image, dynamic:true }], effects };
      if(frame)view.render({...frame,overlays:[...frame.overlays??[],pass]});
      else view.render2D(pass);
    },
    dispose() { view.dispose(); }
  };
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
  bgColor?: string | CanvasGradient | CanvasPattern;
  /** Three.js by default. External delegates to the host. Canvas and WebGL2 modes support legacy callers. */
  renderer?: ViewportRendererMode;
  /** Opt into the optional command renderer on an external surface. */
  native2D?: (canvas: HTMLCanvasElement) => NativeSurface2D;
  /** Opt-in compatibility callback for external presentation. The first canvas
   * is detached and reused. Only the presenter may acquire the visible context. */
  present2D?: (source: HTMLCanvasElement, visible: HTMLCanvasElement) => void;
}

const DEFAULT_CONFIG: ViewPortConfig = {
  renderer: 'three',
  showCollisions: false,
  showPerfStats: false,
  fps: 60,
  width: 360,
  height: 270,
};

/** Converts 2D/2.5D world grid coordinates to isometric screen coordinates. */
export function worldToIso(
  x: number,
  y: number,
  z = 0,
  tile: IsometricTileSize = { tileWidth: 64, tileHeight: 32 }
): DrawPositions {
  return {
    x: (x - y) * (tile.tileWidth / 2),
    y: (x + y) * (tile.tileHeight / 2) - z,
  };
}

/** Converts isometric screen coordinates back to 2D world grid coordinates (at z = 0). */
export function isoToWorld(
  screenX: number,
  screenY: number,
  tile: IsometricTileSize = { tileWidth: 64, tileHeight: 32 }
): DrawPositions {
  const halfW = tile.tileWidth / 2;
  const halfH = tile.tileHeight / 2;
  return {
    x: (screenX / halfW + screenY / halfH) / 2,
    y: (screenY / halfH - screenX / halfW) / 2,
  };
}

/** Manages the HTML `<canvas>` 2D rendering context, DPR scaling, coordinate mapping, and drawing primitives. */
export class GameViewport {
  private _config: ViewPortConfig;
  private _canvas: HTMLCanvasElement | null;
  private _native: NativeSurface2D | null = null;
  get NativeSurface() { return this._native; }
  /** Shared view for loading assets and querying the rendered world. Owned by the viewport. */
  get Three(): Viewport3D | null { return this._native?.view ?? this._glRenderer?.view ?? null; }

  /** Start a world frame. Draw tiles, sprites and UI afterwards, before the game's automatic flush. */
  draw3D(frame: Frame3D) {
    if (this._glRenderer) {
      this._glRenderer.flush();
      this._glRenderer.view.render(frame);
      this._canvas2DCtx?.clearRect(0,0,this._config.width!,this._config.height!);
      return;
    }
    if (!this._native?.draw3D) throw Error('A mounted Three.js viewport is required.');
    this._native.draw3D(frame);
  }
  private _canvas2DCtx: CanvasRenderingContext2D | null;
  private _overlayCanvas: HTMLCanvasElement | null = null;
  private _glRenderer: WebGL2Renderer | null = null;
  private _activeRenderer: ViewportRendererMode = 'canvas2d';
  private _postProcess: Required<PostProcessConfig> = { vignette: 0, glow: 0, tint: '#ffffff' };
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
    this._canvas2DCtx = null;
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

  /** Currently attached rendering backend. */
  get ActiveRenderer(): ViewportRendererMode {
    return this._activeRenderer;
  }

  /** Legacy quad adapter when configured with renderer 'webgl2'. It shares the Three.js view. */
  get WebGL2(): WebGL2Renderer | null {
    return this._glRenderer;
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
    if (this._canvas && !this._native && this._activeRenderer !== 'external') { this._canvas.width = Math.round(width * this._dpr); this._canvas.height = Math.round(height * this._dpr); }
    if (this._overlayCanvas) { this._overlayCanvas.width = Math.round(width * this._dpr); this._overlayCanvas.height = Math.round(height * this._dpr); }
    this._native?.resize(width,height,this._dpr);
    this._glRenderer?.resize(width, height);
    this._canvas2DCtx?.setTransform?.(this._dpr, 0, 0, this._dpr, 0, 0);
  }

  /**
   * Attaches a `<canvas>` element, sizes its backing store for DPR, and configures the rendering backend.
   * @param canvas - Target HTML canvas element.
   */
  attachCanvas(canvas: HTMLCanvasElement) {
    this._dpr = this._config.dpr ?? (typeof window !== 'undefined' && window.devicePixelRatio || 1);
    if (this._canvas) this.detachCanvas();
    // Non-DOM stubs used by headless simulation have no document or graphics device.
    if (canvas.ownerDocument && this._config.renderer !== 'external' && this._config.renderer !== 'webgl2') {
      const surface = this._config.renderer === 'canvas2d' ? canvasTextureSurface(canvas) : createNative2D(canvas);
      try {
        surface.resize(this._config.width ?? 360, this._config.height ?? 270, this._dpr);
      } catch (error) {
        surface.dispose();
        throw error;
      }
      this._canvas = canvas;
      this._native = surface;
      this._canvas2DCtx = surface.context;
      this._activeRenderer = 'three';
      return;
    }
    if (this._config.renderer === 'external') {
      // Keep input mapping in logical pixels. The renderer owns the backing store.
      this._canvas = canvas;
      this._activeRenderer = 'external';
      if (this._config.native2D) {
        if (this._config.present2D) throw new Error('Choose one external presenter.');
        this._native = this._config.native2D(canvas);
        this._native.resize(this._config.width ?? 360, this._config.height ?? 270, this._dpr);
        this._canvas2DCtx = this._native.context;
      } else if (this._config.present2D) {
        const source = canvas.ownerDocument.createElement('canvas');
        source.width = Math.round((this._config.width ?? 360) * this._dpr);
        source.height = Math.round((this._config.height ?? 270) * this._dpr);
        const ctx = source.getContext('2d');
        if (!ctx) throw new Error('Cannot create compatibility drawing context.');
        ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
        this._overlayCanvas = source;
        this._canvas2DCtx = ctx;
      }
      return;
    }
    this._canvas = canvas;
    const logicalWidth = this._config.width ?? (canvas.width || 360);
    const logicalHeight = this._config.height ?? (canvas.height || 270);
    canvas.width = Math.round(logicalWidth * this._dpr);
    canvas.height = Math.round(logicalHeight * this._dpr);

    this._glRenderer?.dispose();
    this._glRenderer = null;
    this._overlayCanvas = null;
    this._activeRenderer = 'canvas2d';

    if (this._config.renderer === 'webgl2') {
      const glr = WebGL2Renderer.tryCreate(canvas, logicalWidth, logicalHeight);
      if (glr) {
        this._glRenderer = glr;
        glr.setPostProcess(this._postProcess);
        this._activeRenderer = 'three';
        if (typeof document !== 'undefined') {
          const ov = document.createElement('canvas');
          ov.width = canvas.width;
          ov.height = canvas.height;
          this._overlayCanvas = ov;
          this._canvas2DCtx = ov.getContext('2d');
        }
      } else if (canvas.ownerDocument) {
        this.detachCanvas();
        throw new Error('The legacy WebGL2 renderer requires a working WebGL2 context.');
      }
    }

    if (this._activeRenderer === 'canvas2d') {
      this._canvas2DCtx = canvas.getContext('2d');
    }

    if (this._canvas2DCtx && typeof this._canvas2DCtx.setTransform === 'function') {
      this._canvas2DCtx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    }
    this._logger.debug(`Canvas attached to GameViewport id#${this._id} (${this._activeRenderer})`);
  }

  /** Detaches the current `<canvas>` and releases renderer resources. */
  detachCanvas() {
    this._native?.dispose();
    this._native = null;
    this._glRenderer?.dispose();
    this._glRenderer = null;
    this._overlayCanvas = null;
    this._activeRenderer = 'canvas2d';
    this._canvas = null;
    this._canvas2DCtx = null;
    this._logger.debug(`Canvas detached from GameViewport id#${this._id}`);
  }

  /**
   * Returns the active `CanvasRenderingContext2D`.
   * @throws Error if no canvas is attached or 2D context acquisition fails.
   */
  get Canvas2DContext(): CanvasRenderingContext2D {
    if (this._activeRenderer === 'external' && !this._canvas2DCtx) throw new Error('External renderer owns the canvas context.');
    if (this._canvas && !this._canvas2DCtx) {
      this._canvas2DCtx = this._canvas.getContext('2d');
    }
    if (!this._canvas2DCtx) {
      throw new Error('Canvas context being accessed but is not available.');
    }
    return this._canvas2DCtx;
  }

  /** Clears the logical viewport and fills it with `Config.bgColor`. */
  clear() {
    const width = this._config.width || 0;
    const height = this._config.height || 0;
    if (this._glRenderer) {
      const bg = typeof this._config.bgColor === 'string' ? this._config.bgColor : '#000000';
      this._glRenderer.clear(bg);
      if (this._canvas2DCtx) {
        if (typeof this._canvas2DCtx.setTransform === 'function') {
          this._canvas2DCtx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
        }
        this._canvas2DCtx.clearRect(0, 0, width, height);
      }
      return;
    }
    const ctx = this.Canvas2DContext;
    if (typeof ctx.setTransform === 'function') {
      ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    }
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this._config.bgColor || 'blue';
    ctx.fillRect(0, 0, width, height);
  }

  /** Sets the active blend mode (`'normal'`, `'additive'`, or `'multiply'`). */
  setBlendMode(mode: ViewportBlendMode) {
    if (this._glRenderer) {
      this._glRenderer.setBlendMode(mode);
      return;
    }
    const ctx = this.Canvas2DContext;
    if (mode === 'additive') ctx.globalCompositeOperation = 'lighter';
    else if (mode === 'multiply') ctx.globalCompositeOperation = 'multiply';
    else ctx.globalCompositeOperation = 'source-over';
  }

  /** Draws a filled (and optionally stroked) rectangle in logical pixels. */
  drawRect(x: number, y: number, width: number, height: number, color: string, strokeColor?: string, lineWidth = 1) {
    if (this._glRenderer) {
      this._glRenderer.drawRect(x, y, width, height, color);
      if (strokeColor && this._canvas2DCtx) {
        this._canvas2DCtx.strokeStyle = strokeColor;
        this._canvas2DCtx.lineWidth = lineWidth;
        this._canvas2DCtx.strokeRect(x, y, width, height);
      }
      return;
    }
    const ctx = this.Canvas2DContext;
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
    const ctx = this.Canvas2DContext;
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
    const ctx = this.Canvas2DContext;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  /** Configures screen-space post-processing (`vignette`, `glow`, `tint`). */
  setPostProcess(config: PostProcessConfig) {
    this._postProcess = {
      vignette: Math.min(1, Math.max(0, config.vignette ?? 0)),
      glow: Math.min(1, Math.max(0, config.glow ?? 0)),
      tint: config.tint ?? '#ffffff',
    };
    this._glRenderer?.setPostProcess(this._postProcess);
  }

  /** Active post-processing settings. */
  get PostProcess(): Required<PostProcessConfig> {
    return { ...this._postProcess };
  }

  /** Flushes batched WebGL2 draw calls and applies post-processing / 2D UI overlay. */
  flush() {
    if (this._native) { this._native.flush(this.PostProcess); return; }
    if (!this._glRenderer) {
      if (this._postProcess.vignette > 0 && this._canvas2DCtx && typeof this._canvas2DCtx.createRadialGradient === 'function') {
        const w = this._config.width || 360;
        const h = this._config.height || 270;
        const ctx = this._canvas2DCtx;
        ctx.save();
        const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${this._postProcess.vignette * 0.85})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      if (this._activeRenderer === 'external' && this._overlayCanvas && this._canvas)
        this._config.present2D?.(this._overlayCanvas, this._canvas);
      return;
    }
    if (this._overlayCanvas) {
      const w = this._config.width || 360;
      const h = this._config.height || 270;
      this._glRenderer.setBlendMode('normal');
      this._glRenderer.drawImageQuad(
        this._overlayCanvas,
        0, 0, this._overlayCanvas.width, this._overlayCanvas.height,
        0, 0, w, h
      );
    }
    // Apply whole-frame effects once, after both world and UI commands.
    this._glRenderer.flush();
  }

  /**
   * Pushes a `Camera2D` world-to-screen transform onto the 2D context stack.
   * Pair with `endCamera()` after drawing world-space entities.
   * @param camera - Active `Camera2D` instance.
   */
  beginCamera(camera: Camera2D) {
    const ctx = this.Canvas2DContext;
    ctx.save();
    ctx.translate(camera.viewportWidth / 2, camera.viewportHeight / 2);
    ctx.scale(camera.zoom, camera.zoom);
    if (camera.rotation !== 0) {
      ctx.rotate(camera.rotation);
    }
    ctx.translate(-(camera.x + camera.ShakeOffset.x), -(camera.y + camera.ShakeOffset.y));
  }

  /** Restores the 2D context state pushed by `beginCamera()`. */
  endCamera() {
    this.Canvas2DContext.restore();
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
    const ctx = this.Canvas2DContext;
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
    const ctx = this.Canvas2DContext;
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
    if (this._canvas2DCtx) {
      this._canvas2DCtx.font = `${style} ${variant} ${weight} ${size} ${family}`;
    }
    const parsed = parseFloat(size);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
  }

  private measureLineWidth(line: string, fontSizePx: number): number {
    if (this._canvas2DCtx && typeof this._canvas2DCtx.measureText === 'function') {
      return this._canvas2DCtx.measureText(line).width;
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

    const rawParagraphs = text.split('\n');
    const lines: string[] = [];

    for (const para of rawParagraphs) {
      if (!wrap) {
        lines.push(para);
        continue;
      }
      if (para === '') {
        lines.push('');
        continue;
      }
      const words = para.split(/\s+/);
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (current && this.measureLineWidth(candidate, fontSizePx) > maxWidth!) {
          lines.push(current);
          current = word;
        } else {
          current = candidate;
        }
      }
      if (current) {
        lines.push(current);
      }
    }

    let width = 0;
    for (const line of lines) {
      width = Math.max(width, this.measureLineWidth(line, fontSizePx));
    }

    return {
      width,
      height: lines.length * lineHeight,
      lines,
      lineHeight,
    };
  }

  /**
   * Renders wrapped and aligned multi-line text inside `rect`.
   * @param text - Text content to render.
   * @param rect - Target bounding box in logical canvas pixels.
   * @param font - Font styling configuration.
   * @param options - Alignment, wrapping, and line-height options.
   */
  drawTextBlock(text: string, rect: WorldRect, font: GameFontConfig, options: TextBlockOptions = {}) {
    const ctx = this.Canvas2DContext;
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
