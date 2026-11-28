import { GameElement } from './GameElement';
import { GameFontConfig } from './GameFontManager';
import { GameLog } from './GameLog';
import { SpriteManager } from './SpriteManager';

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

    const spriteKey = element.Config.sprite;
    if (spriteKey) {
      if (this._sprites.hasSprite(spriteKey)) {
        const sprite = this._sprites.getSprite(spriteKey);
        const image = this._sprites.getSource(sprite.source);
        if (image) {
          const { x: sx, y: sy, width: sw, height: sh } = sprite.spriteCoordinates;
          const scale = sprite.scale ?? 1;
          const dx = drawPos.x + sprite.renderOffset.x;
          const dy = drawPos.y + sprite.renderOffset.y;
          ctx.drawImage(image, sx, sy, sw, sh, dx, dy, sw * scale, sh * scale);
        }
      } else {
        const image = this._sprites.getSource(spriteKey);
        if (image) {
          ctx.drawImage(image, drawPos.x, drawPos.y);
        }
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
}
