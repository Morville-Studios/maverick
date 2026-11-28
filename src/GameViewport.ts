import { Camera2D, WorldRect } from './Camera2D';
import { GameElement } from './GameElement';
import { GameFontConfig } from './GameFontManager';
import { GameLog } from './GameLog';
import { SpriteManager } from './SpriteManager';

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
}

const DEFAULT_CONFIG: ViewPortConfig = {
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
  private _canvas2DCtx: CanvasRenderingContext2D | null;
  private _logger: GameLog;
  private _id: number;
  private _sprites: SpriteManager;
  private _dpr: number;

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

  /**
   * Attaches a `<canvas>` element, sizes its backing store for DPR, and configures the 2D transform.
   * @param canvas - Target HTML canvas element.
   */
  attachCanvas(canvas: HTMLCanvasElement) {
    this._canvas = canvas;
    const logicalWidth = this._config.width ?? (canvas.width || 360);
    const logicalHeight = this._config.height ?? (canvas.height || 270);
    this._dpr = this._config.dpr ?? (typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1);

    canvas.width = Math.round(logicalWidth * this._dpr);
    canvas.height = Math.round(logicalHeight * this._dpr);
    this._canvas2DCtx = canvas.getContext('2d');
    if (this._canvas2DCtx && typeof this._canvas2DCtx.setTransform === 'function') {
      this._canvas2DCtx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    }
    this._logger.debug(`Canvas attached to GameViewport id#${this._id}`);
  }

  /** Detaches the current `<canvas>` and releases its 2D context reference. */
  detachCanvas() {
    this._canvas = null;
    this._canvas2DCtx = null;
    this._logger.debug(`Canvas detached from GameViewport id#${this._id}`);
  }

  /**
   * Returns the active `CanvasRenderingContext2D`.
   * @throws Error if no canvas is attached or 2D context acquisition fails.
   */
  get Canvas2DContext(): CanvasRenderingContext2D {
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
    const ctx = this.Canvas2DContext;
    if (typeof ctx.setTransform === 'function') {
      ctx.setTransform(this._dpr, 0, 0, this._dpr, 0, 0);
    }
    const width = this._config.width || 0;
    const height = this._config.height || 0;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this._config.bgColor || 'blue';
    ctx.fillRect(0, 0, width, height);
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
    const drawPos = pos ?? {
      x: element.Config.pos?.x ?? 0,
      y: element.Config.pos?.y ?? 0,
    };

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
          const scale = sprite.scale ?? 1;
          const dx = targetX + sprite.renderOffset.x;
          const dy = targetY + sprite.renderOffset.y;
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
