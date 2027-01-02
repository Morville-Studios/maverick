import type { WorldRect } from './Camera2D';
import type { GameViewport } from './GameViewport';

/** Axis-aligned UI rectangle in logical canvas pixels. */
export type UIRect = WorldRect;

/** Base configuration shared by all `UINode` widgets. */
export interface UINodeConfig {
  /** Unique node identifier within its `UIManager` or container. */
  id: string;
  /** Logical canvas bounds `(x, y, width, height)`. */
  bounds: UIRect;
  /** Whether the node renders and receives input (default `true`). */
  visible?: boolean;
  /** Whether the node responds to pointer/keyboard input (default `true`). */
  enabled?: boolean;
  /** Draw and hit-test priority (higher draws on top and receives input first; default `0`). */
  zIndex?: number;
  /** Optional keyboard traversal order. Ordered widgets precede widgets without a value. */
  focusOrder?: number;
  /** When true, pointer events on this node suppress gameplay mouse callbacks (default `true`). */
  consumePointer?: boolean;
  /** Optional accessibility label announced when this widget receives focus. */
  ariaLabel?: string;
}

/** Base class for retained in-canvas UI widgets. */
export abstract class UINode {
  /** Unique node identifier. */
  id: string;
  /** Logical canvas bounds. */
  bounds: UIRect;
  /** Visibility flag. */
  visible: boolean;
  /** Enabled/interactive flag. */
  enabled: boolean;
  /** Draw and hit-test priority. */
  zIndex: number;
  focusOrder?: number;
  /** Whether pointer events handled by this node are consumed before reaching gameplay. */
  consumePointer: boolean;
  /** Optional accessible label for screen-reader bridges. */
  ariaLabel?: string;
  /** True while the pointer is hovering inside `bounds`. */
  isHovered = false;
  /** True while a pointer button is pressed on this node. */
  isPressed = false;
  /** True when this node currently holds UI keyboard focus. */
  isFocused = false;

  /**
   * Creates a base `UINode`.
   * @param config - Node ID, bounds, visibility, enabled, and zIndex settings.
   */
  constructor(config: UINodeConfig) {
    this.id = config.id;
    this.bounds = { ...config.bounds };
    this.visible = config.visible ?? true;
    this.enabled = config.enabled ?? true;
    this.zIndex = config.zIndex ?? 0;
    this.focusOrder = config.focusOrder;
    this.consumePointer = config.consumePointer ?? true;
    this.ariaLabel = config.ariaLabel;
  }

  /** Returns `true` if logical canvas coordinate `(x, y)` lies inside `bounds`. */
  containsPoint(x: number, y: number): boolean {
    return (
      x >= this.bounds.x &&
      x <= this.bounds.x + this.bounds.width &&
      y >= this.bounds.y &&
      y <= this.bounds.y + this.bounds.height
    );
  }

  /** Called when keyboard focus moves or a modal takes over. */
  onBlur?(): void;
  /** Clear an insertion preview or other captured gesture without committing. */
  onPointerCancel?(): void;
  /** Called when the pointer enters this node. */
  onPointerEnter?(): void;
  /** Called when the pointer leaves this node. */
  onPointerLeave?(): void;
  /** Called when the pointer moves inside this node. */
  onPointerMove?(x: number, y: number): void;
  /** Called when a pointer button is pressed on this node. */
  onPointerDown?(x: number, y: number): void;
  /** Called when a pointer button is released on this node. */
  onPointerUp?(x: number, y: number): void;
  /** Called when this node is clicked or activated via keyboard. */
  onClick?(): void;
  /** Called when a key is pressed while this node is focused. */
  onKeyDown?(key: string): boolean;

  /** Renders this UI node onto `viewport`. */
  abstract draw(viewport: GameViewport): void;
}
