import { Camera2D } from './Camera2D';
import { DrawPositions, GameViewport } from './GameViewport';
import { SpriteManager } from './SpriteManager';
import { TileMap, TileMapOrientation } from './TileMap';
import { ElevatedGridGeometry, pickRaisedSurface, pickRaisedTopCell, raisedGroundAnchor, raisedTopVertex, validateElevatedGridGeometry } from './ElevatedMapGeometry';

export interface ManagedTileDefinition {
  id: string;
  sprite: string;
  solid: boolean;
}

export interface ManagedMapLayer {
  id: string;
  visible: boolean;
  alpha: number;
  collisionEnabled: boolean;
  data: Array<string | null>;
  /** V2 foreground layers draw after actors; other layers join the ground pass. */
  pass?: 'ground' | 'foreground';
}

/** Versioned, indexed ground-map data. Cells are row-major tile IDs or null. */
export interface ManagedMapDataV1 {
  schemaVersion: 1;
  id: string;
  orientation: TileMapOrientation;
  columns: number;
  rows: number;
  tileWidth: number;
  tileHeight: number;
  origin: DrawPositions;
  palette: ManagedTileDefinition[];
  layers: ManagedMapLayer[];
}

/** Explicit raised terrain. Its geometry is independent of tile artwork. */
export interface ManagedMapDataV2 extends Omit<ManagedMapDataV1, 'schemaVersion'>, ElevatedGridGeometry {
  schemaVersion: 2;
  cliffFaceFrames?: { west?: string; east?: string };
}

export type ManagedMapData = ManagedMapDataV1 | ManagedMapDataV2;

/** A scene-owned map with tile drawing and explicit solid-tile walkability. */
export class ManagedTileMap {
  readonly Id: string;
  readonly TileMap: TileMap;
  private readonly definitions = new Map<string, ManagedTileDefinition>();
  private readonly layers: ManagedMapLayer[];
  private readonly elevated: ManagedMapDataV2 | null;

  constructor(data: ManagedMapData) {
    if (![1, 2].includes(data.schemaVersion) || !Number.isInteger(data.columns) || data.columns <= 0 || !Number.isInteger(data.rows) || data.rows <= 0 || !Number.isFinite(data.origin?.x) || !Number.isFinite(data.origin?.y)) {
      throw new Error(`Invalid managed map '${data.id}'.`);
    }
    if (data.schemaVersion === 2) validateElevatedGridGeometry(data);
    this.Id = data.id;
    this.elevated = data.schemaVersion === 2 ? { ...data, elevationSteps: [...data.elevationSteps] } : null;
    this.layers = data.layers.map(layer => ({ ...layer, data: [...layer.data] }));
    const tilePalette: Record<string, string> = Object.create(null);
    for (const tile of data.palette) {
      if (this.definitions.has(tile.id)) throw new Error(`Map '${data.id}' has duplicate tile '${tile.id}'.`);
      this.definitions.set(tile.id, { ...tile });
      tilePalette[tile.id] = tile.sprite;
    }
    this.TileMap = new TileMap({ columns: data.columns, rows: data.rows, tileWidth: data.tileWidth, tileHeight: data.tileHeight,
      orientation: data.orientation, origin: data.origin, tilePalette });
    for (const layer of this.layers) this.TileMap.addLayer({ name: layer.id, data: layer.data, visible: layer.visible, alpha: layer.alpha });
  }

  tileToWorld(col: number, row: number): DrawPositions { return this.elevated ? raisedTopVertex(this.elevated, col, row) : this.TileMap.tileToWorld(col, row); }
  worldToTile(x: number, y: number): DrawPositions {
    const cell = this.elevated ? pickRaisedTopCell(this.elevated, x, y) : null;
    return cell ? { x: cell.col, y: cell.row } : this.TileMap.worldToTile(x, y);
  }
  /** Raised top hit, or null outside every visible top. World pixels are expected. */
  pickTopCell(x: number, y: number) { return this.elevated ? pickRaisedTopCell(this.elevated, x, y) : null; }
  /** Identifies visible top or exposed west/east face for editor inspection. */
  pickSurface(x: number, y: number) { return this.elevated ? pickRaisedSurface(this.elevated, x, y) : null; }
  /** World-pixel pivot for an actor anchored to a grid cell. */
  groundAnchor(col: number, row: number): DrawPositions {
    if (this.elevated) return raisedGroundAnchor(this.elevated, col, row);
    const top = this.TileMap.tileToWorld(col, row);
    return { x: top.x + (this.TileMap.Config.orientation === 'orthogonal' ? this.TileMap.Config.tileWidth / 2 : 0), y: top.y + this.TileMap.Config.tileHeight / 2 };
  }
  get IsElevated(): boolean { return this.elevated !== null; }
  get Columns(): number { return this.TileMap.Config.columns; }
  get Rows(): number { return this.TileMap.Config.rows; }
  getTile(layerId: string, col: number, row: number): string | null {
    const tile = this.TileMap.getTile(layerId, col, row);
    return typeof tile === 'string' ? tile : null;
  }
  isWalkable(col: number, row: number): boolean {
    if (!Number.isInteger(col) || !Number.isInteger(row) || col < 0 || row < 0 || col >= this.TileMap.Config.columns || row >= this.TileMap.Config.rows) return false;
    return !this.layers.some(layer => layer.collisionEnabled && this.definitions.get(this.getTile(layer.id, col, row) ?? '')?.solid === true);
  }
  draw(viewport: GameViewport, sprites: SpriteManager, camera?: Camera2D): void {
    if (!this.elevated) { this.TileMap.draw(viewport, sprites, camera); return; }
    for (let row = 0; row < this.Rows; row++) for (let col = 0; col < this.Columns; col++) this.drawGroundCell(col, row, viewport, sprites);
    this.drawForeground(viewport, sprites);
  }
  /** Draws one raised ground cell; scene depth passes may interleave actors. */
  drawGroundCell(col: number, row: number, viewport: GameViewport, sprites: SpriteManager): void {
    if (!this.elevated) return;
    const top = raisedTopVertex(this.elevated, col, row);
    const ctx = viewport.Canvas2DContext;
    const { tileWidth: width, tileHeight: height, orientation } = this.elevated;
    const x = top.x - (orientation === 'isometric' ? width / 2 : 0);
    this.drawFaces(col, row, viewport, sprites);
    for (const layer of this.layers) {
      if (!layer.visible || layer.pass === 'foreground') continue;
      const tile = this.definitions.get(layer.data[row * this.Columns + col] ?? '');
      if (!tile) continue;
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha *= layer.alpha;
      this.drawSprite(tile.sprite, x, top.y, width, height, ctx, sprites);
      ctx.globalAlpha = alpha;
    }
  }
  drawForeground(viewport: GameViewport, sprites: SpriteManager): void {
    if (!this.elevated) return;
    const ctx = viewport.Canvas2DContext;
    for (const layer of this.layers) {
      if (!layer.visible || layer.pass !== 'foreground') continue;
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha *= layer.alpha;
      for (let row = 0; row < this.Rows; row++) for (let col = 0; col < this.Columns; col++) {
        const tile = this.definitions.get(layer.data[row * this.Columns + col] ?? '');
        if (!tile) continue;
        const top = raisedTopVertex(this.elevated, col, row);
        this.drawSprite(tile.sprite, top.x - (this.elevated.orientation === 'isometric' ? this.elevated.tileWidth / 2 : 0), top.y, this.elevated.tileWidth, this.elevated.tileHeight, ctx, sprites);
      }
      ctx.globalAlpha = alpha;
    }
  }
  private drawFaces(col: number, row: number, viewport: GameViewport, sprites: SpriteManager): void {
    const grid = this.elevated;
    if (!grid || grid.orientation !== 'isometric' || !grid.cliffFaceFrames) return;
    const top = raisedTopVertex(grid, col, row);
    const height = grid.elevationSteps[row * grid.columns + col];
    const ctx = viewport.Canvas2DContext;
    for (const [side, neighborCol, neighborRow] of [['west', col - 1, row], ['east', col, row + 1]] as const) {
      const frame = grid.cliffFaceFrames[side];
      if (!frame) continue;
      const neighbor = neighborCol < 0 || neighborRow >= grid.rows ? 0 : grid.elevationSteps[neighborRow * grid.columns + neighborCol];
      const faceHeight = (height - neighbor) * grid.elevationStepPixels;
      if (faceHeight <= 0) continue;
      const startX = side === 'west' ? top.x - grid.tileWidth / 2 : top.x;
      const startY = side === 'west' ? top.y + grid.tileHeight / 2 : top.y + grid.tileHeight;
      const endY = side === 'west' ? top.y + grid.tileHeight : top.y + grid.tileHeight / 2;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX + grid.tileWidth / 2, endY);
      ctx.lineTo(startX + grid.tileWidth / 2, endY + faceHeight);
      ctx.lineTo(startX, startY + faceHeight);
      ctx.closePath();
      ctx.clip();
      this.drawSprite(frame, startX, Math.min(startY, endY), grid.tileWidth / 2, grid.tileHeight / 2 + faceHeight, ctx, sprites);
      ctx.restore();
    }
  }
  private drawSprite(key: string, x: number, y: number, width: number, height: number, ctx: CanvasRenderingContext2D, sprites: SpriteManager): void {
    if (sprites.hasSprite(key)) {
      const sprite = sprites.getSprite(key);
      const image = sprites.getSource(sprite.source);
      if (!image) return;
      const { x: sx, y: sy, width: sw, height: sh } = sprite.spriteCoordinates;
      ctx.drawImage(image, sx, sy, sw, sh, x + sprite.renderOffset.x, y + sprite.renderOffset.y, sw * (sprite.scale ?? 1), sh * (sprite.scale ?? 1));
      return;
    }
    const image = sprites.getSource(key);
    if (image) ctx.drawImage(image, x, y, width, height);
  }
  /** Releases cached canvases; the map can rebuild them on its next draw. */
  dispose(): void { this.TileMap.invalidateAllChunks(); }
}
