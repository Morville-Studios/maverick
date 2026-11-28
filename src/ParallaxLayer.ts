import { Camera2D } from './Camera2D';
import { GameViewport } from './GameViewport';
import { SpriteManager } from './SpriteManager';

/** Configuration for a `ParallaxLayer` background. */
export interface ParallaxLayerConfig {
  /** Horizontal camera scroll multiplier (`0` = fixed sky, `1` = world speed, default `0.5`). */
  scrollFactorX?: number;
  /** Vertical camera scroll multiplier (default `0.5`). */
  scrollFactorY?: number;
  /** Constant horizontal drift in pixels/second (e.g. clouds/starfields, default `0`). */
  autoScrollX?: number;
  /** Constant vertical drift in pixels/second (default `0`). */
  autoScrollY?: number;
  /** Tile width in logical pixels (defaults to source image width or `256`). */
  tileWidth?: number;
  /** Tile height in logical pixels (defaults to source image height or `256`). */
  tileHeight?: number;
  /** Repeat horizontally across the viewport (default `true`). */
  repeatX?: boolean;
  /** Repeat vertically across the viewport (default `false`). */
  repeatY?: boolean;
  /** Registered `SpriteManager` source ID to tile. */
  sourceId?: string;
  /** Optional procedural tile painter when no `sourceId` image is used. */
  onDrawTile?: (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => void;
}

/**
 * Camera-driven multi-depth scrolling background layer for platformers, shooters,
 * sports arenas, and side-scrolling worlds.
 */
export class ParallaxLayer {
  scrollFactorX: number;
  scrollFactorY: number;
  autoScrollX: number;
  autoScrollY: number;
  tileWidth: number;
  tileHeight: number;
  repeatX: boolean;
  repeatY: boolean;
  sourceId?: string;
  onDrawTile?: (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => void;

  private _driftX = 0;
  private _driftY = 0;

  constructor(config: ParallaxLayerConfig = {}) {
    this.scrollFactorX = config.scrollFactorX ?? 0.5;
    this.scrollFactorY = config.scrollFactorY ?? 0.5;
    this.autoScrollX = config.autoScrollX ?? 0;
    this.autoScrollY = config.autoScrollY ?? 0;
    this.tileWidth = config.tileWidth ?? 256;
    this.tileHeight = config.tileHeight ?? 256;
    this.repeatX = config.repeatX ?? true;
    this.repeatY = config.repeatY ?? false;
    this.sourceId = config.sourceId;
    this.onDrawTile = config.onDrawTile;
  }

  /** Advances automatic drift offsets (`autoScrollX` / `autoScrollY`). */
  update(timeDelta: number) {
    this._driftX += this.autoScrollX * timeDelta;
    this._driftY += this.autoScrollY * timeDelta;
  }

  /** Computes the wrapped screen-space start offset `(x, y)` for the given `camera`. */
  computeOffset(camera?: Camera2D | null, tileW = this.tileWidth, tileH = this.tileHeight): { x: number; y: number } {
    const camX = camera ? camera.x - camera.viewportWidth / 2 : 0;
    const camY = camera ? camera.y - camera.viewportHeight / 2 : 0;

    const rawX = -camX * this.scrollFactorX + this._driftX;
    const rawY = -camY * this.scrollFactorY + this._driftY;

    const mod = (val: number, span: number) => (span > 0 ? ((val % span) + span) % span - span : val);
    return {
      x: this.repeatX ? mod(rawX, tileW) : rawX,
      y: this.repeatY ? mod(rawY, tileH) : rawY,
    };
  }

  /** Draws the parallax layer across `viewport`. */
  draw(viewport: GameViewport, camera?: Camera2D | null, sprites?: SpriteManager) {
    const ctx = viewport.Canvas2DContext;
    if (!ctx) return;

    const img = this.sourceId && sprites ? sprites.getSource(this.sourceId) : null;
    const tileW = img ? img.naturalWidth || this.tileWidth : this.tileWidth;
    const tileH = img ? img.naturalHeight || this.tileHeight : this.tileHeight;
    if (tileW <= 0 || tileH <= 0) return;

    const { x: startX, y: startY } = this.computeOffset(camera, tileW, tileH);
    const vpW = viewport.Config.width ?? 360;
    const vpH = viewport.Config.height ?? 360;

    const endX = this.repeatX ? vpW : startX + tileW;
    const endY = this.repeatY ? vpH : startY + tileH;

    for (let y = startY; y < endY; y += tileH) {
      for (let x = startX; x < endX; x += tileW) {
        if (img) {
          ctx.drawImage(img, x, y, tileW, tileH);
        } else if (this.onDrawTile) {
          this.onDrawTile(ctx, x, y, tileW, tileH);
        }
        if (!this.repeatX) break;
      }
      if (!this.repeatY) break;
    }
  }
}
