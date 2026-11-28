import { GameElement } from './GameElement';

/** Configuration for an axis-aligned bounding box attached to a `GameElement`. */
export interface CollisionBoxConfig {
  /** Horizontal offset from the parent element's `pos.x` in logical pixels. */
  xOffset: number;
  /** Vertical offset from the parent element's `pos.y` in logical pixels. */
  yOffset: number;
  /** Box width in logical pixels. */
  width: number;
  /** Box height in logical pixels. */
  height: number;
  /** Stroke color used when `showCollisions` debug overlay is enabled. */
  color: string;
}

const DEFAULT_CONFIG: CollisionBoxConfig = {
  xOffset: 0,
  yOffset: 0,
  width: 10,
  height: 10,
  color: '#0f0',
};

/** Axis-aligned bounding box whose world coordinates track its owning `GameElement`. */
export class CollisionBox {
  /** Resolved box configuration. */
  config: CollisionBoxConfig;
  /** Owning `GameElement` whose `Config.pos` anchors this box. */
  element: GameElement;

  /**
   * Creates a collision box bound to a `GameElement`.
   * @param element - Owning element.
   * @param config - Box offsets, dimensions, and debug color.
   */
  constructor(element: GameElement, config: CollisionBoxConfig) {
    this.element = element;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /** Horizontal offset from the element's origin in logical pixels. */
  get XOffset() {
    return this.config.xOffset;
  }

  /** Debug outline stroke color. */
  get Color() {
    return this.config.color;
  }

  /** Vertical offset from the element's origin in logical pixels. */
  get YOffset() {
    return this.config.yOffset;
  }

  /** Box height in logical pixels. */
  get Height() {
    return this.config.height;
  }

  /** Box width in logical pixels. */
  get Width() {
    return this.config.width;
  }

  /** Left edge X coordinate in world/canvas space. */
  get XPos() {
    return (this.element.Config.pos?.x ?? 0) + this.config.xOffset;
  }

  /** Right edge X coordinate in world/canvas space. */
  get X2Pos() {
    return (this.element.Config.pos?.x ?? 0) + this.config.xOffset + this.config.width;
  }

  /** Top edge Y coordinate in world/canvas space. */
  get YPos() {
    return (this.element.Config.pos?.y ?? 0) + this.config.yOffset;
  }

  /** Bottom edge Y coordinate in world/canvas space. */
  get Y2Pos() {
    return (this.element.Config.pos?.y ?? 0) + this.config.yOffset + this.config.height;
  }
}
