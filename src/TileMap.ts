import { Camera2D } from './Camera2D';
import { DrawPositions, GameViewport, isoToWorld, worldToIso } from './GameViewport';
import { SpriteManager } from './SpriteManager';

/** Supported tilemap grid projections. */
export type TileMapOrientation = 'orthogonal' | 'isometric';

/** Single 2D grid layer inside a `TileMap`. */
export interface TileLayer {
  /** Unique layer name (e.g. `'ground'`, `'walls'`). */
  name: string;
  /** Row-major tile IDs (`data[y * columns + x]`). `0` or `null` represents an empty tile. */
  data: Array<number | string | null>;
  /** Whether this layer is rendered (default `true`). */
  visible?: boolean;
  /** Layer opacity (`0..1`, default `1`). */
  alpha?: number;
}

/** Configuration for constructing a `TileMap`. */
export interface TileMapConfig {
  /** Number of columns in the tile grid. */
  columns: number;
  /** Number of rows in the tile grid. */
  rows: number;
  /** Width of one tile in logical pixels. */
  tileWidth: number;
  /** Height of one tile in logical pixels. */
  tileHeight: number;
  /** Grid projection mode (default `'orthogonal'`). */
  orientation?: TileMapOrientation;
  /** Chunk width/height in tiles for offscreen caching (default `16`). */
  chunkSize?: number;
  /** Mapping from numeric/string tile IDs in layer data to registered sprite/source IDs in `SpriteManager`. */
  tilePalette?: Record<string, string>;
  /** World-pixel anchor of cell (0,0); orthogonal top-left or isometric top vertex. */
  origin?: DrawPositions;
}

/** Grid-based 2D/isometric tilemap with chunked offscreen caching. */
export class TileMap {
  private _config: Required<Pick<TileMapConfig, 'columns' | 'rows' | 'tileWidth' | 'tileHeight' | 'orientation' | 'chunkSize'>> & {
    tilePalette: Record<string, string>;
    origin: DrawPositions;
  };
  private _layers: Map<string, TileLayer> = new Map();
  private _dirtyChunks: Set<string> = new Set();
  private _chunkCache: Map<string, HTMLCanvasElement> = new Map();

  /**
   * Creates a `TileMap`.
   * @param config - Grid dimensions, tile pixel size, orientation, and tile palette.
   */
  constructor(config: TileMapConfig) {
    this._config = {
      columns: config.columns,
      rows: config.rows,
      tileWidth: config.tileWidth,
      tileHeight: config.tileHeight,
      orientation: config.orientation ?? 'orthogonal',
      chunkSize: Math.max(1, config.chunkSize ?? 16),
      tilePalette: { ...(config.tilePalette ?? {}) },
      origin: { x: config.origin?.x ?? 0, y: config.origin?.y ?? 0 },
    };
  }

  /** Resolved tilemap configuration. */
  get Config() {
    return this._config;
  }

  /**
   * Adds a tile layer (sized `columns * rows`).
   * @param layer - Layer definition.
   * @throws Error if `layer.name` already exists or data length does not match `columns * rows`.
   */
  addLayer(layer: TileLayer) {
    if (this._layers.has(layer.name)) {
      throw new Error(`Tile layer '${layer.name}' already exists.`);
    }
    const expected = this._config.columns * this._config.rows;
    if (layer.data.length !== expected) {
      throw new Error(`Tile layer '${layer.name}' expected ${expected} cells, got ${layer.data.length}.`);
    }
    this._layers.set(layer.name, { visible: true, alpha: 1, ...layer, data: [...layer.data] });
    this.invalidateAllChunks();
  }

  /**
   * Sets a tile ID at `(col, row)` in `layerName` and marks its cache chunk dirty.
   * @param layerName - Target layer name.
   * @param col - Zero-based column index.
   * @param row - Zero-based row index.
   * @param tileId - Tile ID (`0` or `null` clears the cell).
   */
  setTile(layerName: string, col: number, row: number, tileId: number | string | null) {
    const layer = this._layers.get(layerName);
    if (!layer) {
      throw new Error(`Tile layer '${layerName}' does not exist.`);
    }
    if (col < 0 || col >= this._config.columns || row < 0 || row >= this._config.rows) {
      throw new RangeError(`Tile coordinate (${col}, ${row}) is out of bounds.`);
    }
    layer.data[row * this._config.columns + col] = tileId;
    const chunkX = Math.floor(col / this._config.chunkSize);
    const chunkY = Math.floor(row / this._config.chunkSize);
    this._dirtyChunks.add(`${layerName}:${chunkX}:${chunkY}`);
  }

  /**
   * Returns the tile ID at `(col, row)` in `layerName`, or `null` if out of bounds.
   */
  getTile(layerName: string, col: number, row: number): number | string | null {
    const layer = this._layers.get(layerName);
    if (!layer) {
      throw new Error(`Tile layer '${layerName}' does not exist.`);
    }
    if (col < 0 || col >= this._config.columns || row < 0 || row >= this._config.rows) {
      return null;
    }
    return layer.data[row * this._config.columns + col] ?? null;
  }

  /**
   * Converts a tile grid `(col, row)` into world pixel coordinates.
   */
  tileToWorld(col: number, row: number): DrawPositions {
    if (this._config.orientation === 'isometric') {
      const projected = worldToIso(col, row, 0, {
        tileWidth: this._config.tileWidth,
        tileHeight: this._config.tileHeight,
      });
      return { x: projected.x + this._config.origin.x, y: projected.y + this._config.origin.y };
    }
    return {
      x: this._config.origin.x + col * this._config.tileWidth,
      y: this._config.origin.y + row * this._config.tileHeight,
    };
  }

  /**
   * Converts world pixel coordinates into integer tile grid `(x: col, y: row)`.
   */
  worldToTile(worldX: number, worldY: number): DrawPositions {
    if (this._config.orientation === 'isometric') {
      const w = isoToWorld(worldX - this._config.origin.x, worldY - this._config.origin.y, {
        tileWidth: this._config.tileWidth,
        tileHeight: this._config.tileHeight,
      });
      return { x: Math.floor(w.x), y: Math.floor(w.y) };
    }
    return {
      x: Math.floor((worldX - this._config.origin.x) / this._config.tileWidth),
      y: Math.floor((worldY - this._config.origin.y) / this._config.tileHeight),
    };
  }

  /** Invalidates all cached offscreen chunks so they rebuild on next `draw`. */
  invalidateAllChunks() {
    this._chunkCache.clear();
    this._dirtyChunks.clear();
  }

  /**
   * Draws all visible tile layers onto `viewport`, culling orthogonal chunks when `camera` is provided.
   * @param viewport - Target `GameViewport`.
   * @param sprites - `SpriteManager` used to resolve tile palette sprite IDs.
   * @param camera - Optional `Camera2D` for visibility culling.
   */
  draw(viewport: GameViewport, sprites: SpriteManager, camera?: Camera2D) {
    const ctx = viewport.Canvas2DContext;
    const layers = Array.from(this._layers.values());
    for (let i = 0; i < layers.length; i += 1) {
      const layer = layers[i];
      if (layer.visible === false) {
        continue;
      }
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = layer.alpha ?? 1;

      if (!viewport.NativeSurface && this._config.orientation === 'orthogonal' && typeof document !== 'undefined') {
        this.drawOrthogonalChunked(ctx, layer, sprites, camera);
      } else {
        this.drawDirect(ctx, layer, sprites, camera);
      }

      ctx.globalAlpha = prevAlpha;
    }
  }

  private drawTileToContext(
    ctx: CanvasRenderingContext2D,
    tileId: number | string | null,
    dx: number,
    dy: number,
    sprites: SpriteManager
  ): boolean {
    if (tileId === null || tileId === 0 || tileId === '') {
      return true;
    }
    const spriteKey = this._config.tilePalette[String(tileId)] ?? String(tileId);
    if (sprites.hasSprite(spriteKey)) {
      const sprite = sprites.getSprite(spriteKey);
      const img = sprites.getSource(sprite.source);
      if (img) {
        const { x: sx, y: sy, width: sw, height: sh } = sprite.spriteCoordinates;
        const scale = sprite.scale ?? 1;
        ctx.drawImage(img, sx, sy, sw, sh, dx + sprite.renderOffset.x, dy + sprite.renderOffset.y, sw * scale, sh * scale);
        return true;
      }
      return false;
    }
    const img = sprites.getSource(spriteKey);
    if (img) {
      ctx.drawImage(img, dx, dy, this._config.tileWidth, this._config.tileHeight);
      return true;
    }
    return false;
  }

  private drawDirect(
    ctx: CanvasRenderingContext2D,
    layer: TileLayer,
    sprites: SpriteManager,
    camera?: Camera2D
  ) {
    for (let row = 0; row < this._config.rows; row += 1) {
      for (let col = 0; col < this._config.columns; col += 1) {
        const tileId = layer.data[row * this._config.columns + col];
        if (tileId === null || tileId === 0 || tileId === '') {
          continue;
        }
        const pos = this.tileToWorld(col, row);
        const drawX = this._config.orientation === 'isometric' ? pos.x - this._config.tileWidth / 2 : pos.x;
        if (
          camera &&
          !camera.isVisible({
            x: drawX,
            y: pos.y,
            width: this._config.tileWidth,
            height: this._config.tileHeight,
          })
        ) {
          continue;
        }
        this.drawTileToContext(ctx, tileId, drawX, pos.y, sprites);
      }
    }
  }

  private drawOrthogonalChunked(
    ctx: CanvasRenderingContext2D,
    layer: TileLayer,
    sprites: SpriteManager,
    camera?: Camera2D
  ) {
    const cs = this._config.chunkSize;
    const chunksX = Math.ceil(this._config.columns / cs);
    const chunksY = Math.ceil(this._config.rows / cs);
    const chunkPixelW = cs * this._config.tileWidth;
    const chunkPixelH = cs * this._config.tileHeight;

    for (let cy = 0; cy < chunksY; cy += 1) {
      for (let cx = 0; cx < chunksX; cx += 1) {
        const worldX = this._config.origin.x + cx * chunkPixelW;
        const worldY = this._config.origin.y + cy * chunkPixelH;
        if (
          camera &&
          !camera.isVisible({ x: worldX, y: worldY, width: chunkPixelW, height: chunkPixelH })
        ) {
          continue;
        }

        const key = `${layer.name}:${cx}:${cy}`;
        let chunkCanvas = this._chunkCache.get(key);
        if (!chunkCanvas || this._dirtyChunks.has(key)) {
          chunkCanvas = chunkCanvas ?? document.createElement('canvas');
          chunkCanvas.width = chunkPixelW;
          chunkCanvas.height = chunkPixelH;
          const chunkCtx = chunkCanvas.getContext('2d');
          let allSpritesReady = true;
          if (chunkCtx) {
            chunkCtx.clearRect(0, 0, chunkPixelW, chunkPixelH);
            const startCol = cx * cs;
            const startRow = cy * cs;
            const endCol = Math.min(this._config.columns, startCol + cs);
            const endRow = Math.min(this._config.rows, startRow + cs);
            for (let r = startRow; r < endRow; r += 1) {
              for (let c = startCol; c < endCol; c += 1) {
                const tileId = layer.data[r * this._config.columns + c];
                const drawn = this.drawTileToContext(
                  chunkCtx,
                  tileId,
                  (c - startCol) * this._config.tileWidth,
                  (r - startRow) * this._config.tileHeight,
                  sprites
                );
                if (!drawn) allSpritesReady = false;
              }
            }
          }
          if (allSpritesReady) {
            this._chunkCache.set(key, chunkCanvas);
            this._dirtyChunks.delete(key);
          }
        }

        ctx.drawImage(chunkCanvas, worldX, worldY);
      }
    }
  }

  /**
   * Returns `true` if `(col, row)` in `layerName` is not in `solidTileIds` (useful with `GridPathfinder.findPath`).
   */
  isWalkable(layerName: string, col: number, row: number, solidTileIds: ReadonlyArray<number | string> = [1]): boolean {
    const val = this.getTile(layerName, col, row);
    if (val === null || val === 0 || val === '') return true;
    return !solidTileIds.includes(val);
  }

  /**
   * Imports a Tiled JSON (`.tmj`) map into a `TileMap` instance.
   * @param tiledJson - Parsed Tiled JSON object (`width`, `height`, `tilewidth`, `tileheight`, `layers`).
   * @param tilePalette - Optional mapping from Tiled GID strings to registered sprite/source IDs.
   */
  static fromTiled(tiledJson: Record<string, any>, tilePalette: Record<string, string> = {}): TileMap {
    const columns = Number(tiledJson.width ?? 0);
    const rows = Number(tiledJson.height ?? 0);
    const tileWidth = Number(tiledJson.tilewidth ?? 32);
    const tileHeight = Number(tiledJson.tileheight ?? 32);
    if (columns <= 0 || rows <= 0 || tileWidth <= 0 || tileHeight <= 0) {
      throw new Error('Invalid Tiled JSON: positive width, height, tilewidth, and tileheight are required.');
    }
    const orientation: TileMapOrientation = tiledJson.orientation === 'isometric' ? 'isometric' : 'orthogonal';
    const map = new TileMap({ columns, rows, tileWidth, tileHeight, orientation, tilePalette });

    const layers = Array.isArray(tiledJson.layers) ? tiledJson.layers : [];
    for (let i = 0; i < layers.length; i += 1) {
      const layer = layers[i];
      if (layer?.type !== 'tilelayer' || !Array.isArray(layer.data)) continue;
      map.addLayer({
        name: String(layer.name ?? `layer_${i}`),
        data: layer.data.map((gid: number) => (typeof gid === 'number' ? gid : 0)),
        visible: layer.visible !== false,
        alpha: typeof layer.opacity === 'number' ? layer.opacity : 1,
      });
    }
    return map;
  }

  /**
   * Imports a single LDtk level JSON object into an orthogonal `TileMap` instance.
   * Supports both `gridTiles` and `intGridCsv` layers (ordered bottom-to-top).
   */
  static fromLDtk(ldtkLevel: Record<string, any>, tilePalette: Record<string, string> = {}): TileMap {
    const rawLayers = Array.isArray(ldtkLevel.layerInstances) ? ldtkLevel.layerInstances : [];
    // LDtk stores layerInstances top-to-bottom; reverse so base layers draw first
    const ordered = [...rawLayers].reverse();
    const firstGrid = ordered.find((l: any) => l?.__cWid > 0 && l?.__cHei > 0 && l?.__gridSize > 0);
    const tileSize = Number(firstGrid?.__gridSize ?? 16);
    const columns = Number(firstGrid?.__cWid ?? Math.max(1, Math.floor(Number(ldtkLevel.pxWid ?? tileSize) / tileSize)));
    const rows = Number(firstGrid?.__cHei ?? Math.max(1, Math.floor(Number(ldtkLevel.pxHei ?? tileSize) / tileSize)));

    const map = new TileMap({
      columns,
      rows,
      tileWidth: tileSize,
      tileHeight: tileSize,
      orientation: 'orthogonal',
      tilePalette,
    });

    for (let i = 0; i < ordered.length; i += 1) {
      const l = ordered[i];
      if (!l) continue;
      const layerW = Number(l.__cWid ?? columns);
      const layerH = Number(l.__cHei ?? rows);
      const gridSize = Number(l.__gridSize ?? tileSize);
      const data = new Array<number>(columns * rows).fill(0);

      if (Array.isArray(l.gridTiles) && l.gridTiles.length > 0) {
        for (let t = 0; t < l.gridTiles.length; t += 1) {
          const tile = l.gridTiles[t];
          if (!Array.isArray(tile?.px)) continue;
          const col = Math.floor(tile.px[0] / gridSize);
          const row = Math.floor(tile.px[1] / gridSize);
          if (col >= 0 && col < columns && row >= 0 && row < rows) {
            data[row * columns + col] = typeof tile.t === 'number' ? tile.t + 1 : 1;
          }
        }
      } else if (Array.isArray(l.intGridCsv) && l.intGridCsv.length > 0) {
        for (let r = 0; r < Math.min(rows, layerH); r += 1) {
          for (let c = 0; c < Math.min(columns, layerW); c += 1) {
            data[r * columns + c] = Number(l.intGridCsv[r * layerW + c] ?? 0);
          }
        }
      } else {
        continue;
      }

      map.addLayer({
        name: String(l.__identifier ?? `layer_${i}`),
        data,
        visible: l.visible !== false,
        alpha: typeof l.opacity === 'number' ? l.opacity : 1,
      });
    }

    return map;
  }
}
