import { WorldRect } from './Camera2D';
import { GameFontConfig } from './GameFontManager';
import { GameViewport, TextBlockOptions } from './GameViewport';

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

/** Configuration for `UIPanel`. */
export interface UIPanelConfig extends UINodeConfig {
  /** Panel background fill color (default `'rgba(15, 23, 42, 0.9)'`). */
  backgroundColor?: string;
  /** Optional border stroke color. */
  borderColor?: string;
  /** Border stroke width in logical pixels (default `1`). */
  borderWidth?: number;
}

/** Rectangular background panel widget. */
export class UIPanel extends UINode {
  backgroundColor: string;
  borderColor?: string;
  borderWidth: number;

  constructor(config: UIPanelConfig) {
    super(config);
    this.backgroundColor = config.backgroundColor ?? 'rgba(15, 23, 42, 0.9)';
    this.borderColor = config.borderColor;
    this.borderWidth = config.borderWidth ?? 1;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    ctx.fillStyle = this.backgroundColor;
    ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    if (this.borderColor && this.borderWidth > 0) {
      ctx.strokeStyle = this.borderColor;
      ctx.lineWidth = this.borderWidth;
      ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    }
  }
}

/** Configuration for `UILabel`. */
export interface UILabelConfig extends UINodeConfig {
  /** Text string displayed by the label. */
  text: string;
  /** Font styling configuration. */
  font?: GameFontConfig;
  /** Text wrapping and alignment options. */
  textOptions?: TextBlockOptions;
}

/** Multi-line, aligned text label widget. */
export class UILabel extends UINode {
  text: string;
  font: GameFontConfig;
  textOptions: TextBlockOptions;

  constructor(config: UILabelConfig) {
    super({ consumePointer: false, ...config });
    this.text = config.text;
    this.font = config.font ?? { family: 'sans-serif', size: '14px', color: '#f8fafc' };
    this.textOptions = config.textOptions ?? { align: 'left', valign: 'top', wrap: true };
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    viewport.drawTextBlock(this.text, this.bounds, this.font, this.textOptions);
  }
}

/** Visual state colors for `UIButton`. */
export interface UIButtonColors {
  normal?: string;
  hover?: string;
  pressed?: string;
  disabled?: string;
  border?: string;
  text?: string;
  disabledText?: string;
}

/** Configuration for `UIButton`. */
export interface UIButtonConfig extends UINodeConfig {
  /** Button caption text. */
  label: string;
  /** Optional font override for the button caption. */
  font?: GameFontConfig;
  /** Optional state color palette. */
  colors?: UIButtonColors;
  /** Click/activation callback. */
  onClick?: () => void;
}

/** Interactive button widget with hover, pressed, disabled, and keyboard focus states. */
export class UIButton extends UINode {
  label: string;
  font: GameFontConfig;
  colors: Required<UIButtonColors>;

  constructor(config: UIButtonConfig) {
    super(config);
    this.label = config.label;
    this.font = config.font ?? { family: 'sans-serif', size: '14px', weight: 'bold' };
    this.colors = {
      normal: config.colors?.normal ?? '#1e293b',
      hover: config.colors?.hover ?? '#334155',
      pressed: config.colors?.pressed ?? '#0f172a',
      disabled: config.colors?.disabled ?? '#475569',
      border: config.colors?.border ?? '#94a3b8',
      text: config.colors?.text ?? '#f8fafc',
      disabledText: config.colors?.disabledText ?? '#94a3b8',
    };
    if (config.onClick) {
      this.onClick = config.onClick;
    }
  }

  onKeyDown(key: string): boolean {
    if (!this.visible || !this.enabled) return false;
    if (key === 'Enter' || key === ' ') {
      this.onClick?.();
      return true;
    }
    return false;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    let fill = this.colors.normal;
    if (!this.enabled) {
      fill = this.colors.disabled;
    } else if (this.isPressed) {
      fill = this.colors.pressed;
    } else if (this.isHovered) {
      fill = this.colors.hover;
    }

    ctx.fillStyle = fill;
    ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    ctx.strokeStyle = this.isFocused ? '#38bdf8' : this.colors.border;
    ctx.lineWidth = this.isFocused ? 2 : 1;
    ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);

    viewport.drawTextBlock(
      this.label,
      this.bounds,
      { ...this.font, color: this.enabled ? this.colors.text : this.colors.disabledText },
      { align: 'center', valign: 'middle', wrap: false }
    );
  }
}

/** Configuration for `UIProgressBar`. */
export interface UIProgressBarConfig extends UINodeConfig {
  /** Normalized progress value in `0..1` (default `0`). */
  value?: number;
  /** Track background color (default `'#1e293b'`). */
  trackColor?: string;
  /** Progress fill color (default `'#22c55e'`). */
  fillColor?: string;
  /** Optional border stroke color (default `'#64748b'`). */
  borderColor?: string;
}

/** Horizontal progress/health bar widget clamped to `0..1`. */
export class UIProgressBar extends UINode {
  private _value: number;
  trackColor: string;
  fillColor: string;
  borderColor: string;

  constructor(config: UIProgressBarConfig) {
    super({ consumePointer: false, ...config });
    this._value = Math.min(1, Math.max(0, config.value ?? 0));
    this.trackColor = config.trackColor ?? '#1e293b';
    this.fillColor = config.fillColor ?? '#22c55e';
    this.borderColor = config.borderColor ?? '#64748b';
  }

  /** Normalized progress value in `0..1`. */
  get Value(): number {
    return this._value;
  }

  set Value(val: number) {
    this._value = Math.min(1, Math.max(0, val));
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    ctx.fillStyle = this.trackColor;
    ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);

    const fillW = Math.round(this.bounds.width * this._value);
    if (fillW > 0) {
      ctx.fillStyle = this.fillColor;
      ctx.fillRect(this.bounds.x, this.bounds.y, fillW, this.bounds.height);
    }

    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 1;
    ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
  }
}

/** Configuration for `UIStack`. */
export interface UIStackConfig extends UINodeConfig {
  /** Stack direction (default `'vertical'`). */
  direction?: 'vertical' | 'horizontal';
  /** Spacing between child nodes in logical pixels (default `8`). */
  spacing?: number;
  /** Inner padding in logical pixels (default `0`). */
  padding?: number;
}

/** Layout container that positions child `UINode`s vertically or horizontally. */
export class UIStack extends UINode {
  direction: 'vertical' | 'horizontal';
  spacing: number;
  padding: number;
  private _children: UINode[] = [];

  constructor(config: UIStackConfig) {
    super({ consumePointer: false, ...config });
    this.direction = config.direction ?? 'vertical';
    this.spacing = config.spacing ?? 8;
    this.padding = config.padding ?? 0;
  }

  /** Child nodes managed by this stack. */
  get Children(): readonly UINode[] {
    return this._children;
  }

  /** Appends a child node and recalculates child positions. */
  addChild(child: UINode) {
    this._children.push(child);
    this.layout();
  }

  /** Recomputes child `(x, y)` positions from `bounds`, `padding`, `spacing`, and `direction`. */
  layout() {
    let cursorX = this.bounds.x + this.padding;
    let cursorY = this.bounds.y + this.padding;
    for (const child of this._children) {
      child.bounds.x = cursorX;
      child.bounds.y = cursorY;
      if (this.direction === 'vertical') {
        cursorY += child.bounds.height + this.spacing;
      } else {
        cursorX += child.bounds.width + this.spacing;
      }
    }
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    for (const child of this._children) {
      child.draw(viewport);
    }
  }
}

/** Manages retained Canvas UI nodes, z-ordered hit testing, focus, and pointer consumption. */
export class UIManager {
  private _nodes: Map<string, UINode> = new Map();
  private _focusedNode: UINode | null = null;
  private _modals: Array<{ nodes: Set<UINode>; previous: UINode | null }> = [];
  constructor(private readonly onModalChange?: (active: boolean) => void) {}

  /** True while a modal UI scope owns input. */
  get HasModal(): boolean { return this._modals.length > 0; }

  /** Restricts UI input to registered root nodes until the returned scope is disposed. */
  pushModal(nodes: readonly UINode[]): () => void {
    if (!nodes.length || nodes.some(node => this._nodes.get(node.id) !== node)) throw new Error('Modal nodes must be registered UI roots.');
    const scope = { nodes: new Set(nodes), previous: this._focusedNode };
    for (const node of this.getSortedNodesTopFirst()) { node.isPressed = false; node.isHovered = false; }
    this._modals.push(scope);
    if (this._modals.length === 1) this.onModalChange?.(true);
    this.setFocus(null);
    this.focusNext();
    let closed = false;
    return () => {
      if (closed) return;
      closed = true;
      const index = this._modals.indexOf(scope);
      if (index < 0) return;
      const top = index === this._modals.length - 1;
      this._modals.splice(index, 1);
      if (!this.HasModal) this.onModalChange?.(false);
      if (!top) {
        const next = this._modals[index];
        if (next) next.previous = scope.previous;
        return;
      }
      this.setFocus(scope.previous && this.isAvailable(scope.previous) ? scope.previous : null);
      if (!this._focusedNode && this.HasModal) this.focusNext();
    };
  }

  private inputRoots(): UINode[] {
    const scope = this._modals[this._modals.length - 1];
    return Array.from(this._nodes.values()).filter(node => !scope || scope.nodes.has(node));
  }
  private isAvailable(target: UINode): boolean {
    const matches = (node: UINode): boolean => node.visible && node.enabled &&
      (node === target || ((node instanceof UIStack || node instanceof UIScrollView) && node.Children.some(matches)));
    return this.inputRoots().some(matches);
  }

  /** Whether a root widget with this ID is registered. */
  has(id: string): boolean { return this._nodes.has(id); }

  /** Registers a `UINode` by its `id`. Throws if `id` is already registered. */
  add(node: UINode) {
    if (this._nodes.has(node.id)) {
      throw new Error(`UI node '${node.id}' already exists.`);
    }
    this._nodes.set(node.id, node);
  }

  /** Retrieves a registered `UINode` by `id`. Throws if not found. */
  get(id: string): UINode {
    const node = this._nodes.get(id);
    if (!node) {
      throw new Error(`UI node '${id}' not found.`);
    }
    return node;
  }

  /** Removes a `UINode` by `id`. */
  remove(id: string): boolean {
    const existing = this._nodes.get(id);
    if (!existing) return false;
    const ownsFocus = (node: UINode): boolean => node === this._focusedNode ||
      ((node instanceof UIStack || node instanceof UIScrollView) && node.Children.some(ownsFocus));
    if (ownsFocus(existing)) this.setFocus(null);
    return this._nodes.delete(id);
  }

  /** Removes all UI nodes and clears focus. */
  clear() {
    if (this._focusedNode) this._focusedNode.isFocused = false;
    this._nodes.clear();
    const hadModal = this.HasModal;
    this._modals = [];
    if (hadModal) this.onModalChange?.(false);
    this._focusedNode = null;
  }

  /** Sets keyboard focus to `node` (or clears focus when `null`). */
  setFocus(node: UINode | null) {
    if (node && this.HasModal && !this.isAvailable(node)) return;
    if (node) {
      for (const root of this.inputRoots()) {
        if (!(root instanceof UIScrollView) || !root.Children.includes(node)) continue;
        const top = node.bounds.y - root.bounds.y;
        const bottom = top + node.bounds.height;
        if (top < root.ScrollY) root.scrollTo(top);
        else if (bottom > root.ScrollY + root.bounds.height) root.scrollTo(bottom - root.bounds.height);
      }
    }
    if (this._focusedNode && this._focusedNode !== node) {
      this._focusedNode.isFocused = false;
    }
    this._focusedNode = node;
    if (node) {
      node.isFocused = true;
    }
  }

  private getSortedNodesTopFirst(): UINode[] {
    const all: UINode[] = [];
    const roots = this.inputRoots();
    const collect = (node: UINode) => {
      all.push(node);
      if (node instanceof UIStack) {
        for (const child of node.Children) {
          collect(child);
        }
      }
    };
    for (const root of roots) {
      collect(root);
    }
    return all.sort((a, b) => b.zIndex - a.zIndex);
  }

  /** Updates hover states for pointer movement at logical `(x, y)`. Returns `true` if a node consumed the pointer. */
  handlePointerMove(x: number, y: number): boolean {
    const hadModal = this.HasModal;
    const nodes = this.getSortedNodesTopFirst();
    let consumed = false;
    for (const node of nodes) {
      const hit = !consumed && node.visible && node.enabled && node.containsPoint(x, y);
      if (hit && !node.isHovered) {
        node.isHovered = true;
        node.onPointerEnter?.();
      } else if (!hit && node.isHovered) {
        node.isHovered = false;
        node.onPointerLeave?.();
      }
      if (hit) {
        node.onPointerMove?.(x, y);
      }
      if (hit && node.consumePointer) {
        consumed = true;
      }
    }
    return consumed || hadModal || this.HasModal;
  }

  /** Dispatches pointer-down at logical `(x, y)`. Returns `true` if consumed by an interactive UI node. */
  handlePointerDown(x: number, y: number): boolean {
    const nodes = this.getSortedNodesTopFirst();
    for (const node of nodes) {
      if (node.visible && node.enabled && node.containsPoint(x, y)) {
        if (node.consumePointer) {
          node.isPressed = true;
          this.setFocus(node);
          node.onPointerDown?.(x, y);
          return true;
        }
      }
    }
    this.setFocus(null);
    return this.HasModal;
  }

  /** Dispatches pointer-up at logical `(x, y)`. Fires `onClick` if released over the pressed node. */
  handlePointerUp(x: number, y: number): boolean {
    const hadModal = this.HasModal;
    const nodes = this.getSortedNodesTopFirst();
    let consumed = false;
    for (const node of nodes) {
      const wasPressed = node.isPressed;
      node.isPressed = false;
      if (wasPressed && node.visible && node.enabled && node.containsPoint(x, y)) {
        node.onPointerUp?.(x, y);
        node.onClick?.();
        if (node.consumePointer) {
          consumed = true;
        }
      }
    }
    return consumed || hadModal || this.HasModal;
  }

  /** Cancel a pointer gesture without activating a widget. */
  cancelPointer(): void { for (const node of this.getSortedNodesTopFirst()) node.isPressed = false; }

  /** Moves focus through visible, enabled keyboard widgets in registration order. */
  focusNext(reverse = false): boolean {
    const candidates: UINode[] = [];
    const collect = (node: UINode) => {
      if (!node.visible || !node.enabled) return;
      if (node.onKeyDown) candidates.push(node);
      if (node instanceof UIStack || node instanceof UIScrollView) for (const child of node.Children) collect(child);
    };
    for (const node of this.inputRoots()) collect(node);
    candidates.sort((a, b) => (a.focusOrder ?? Number.MAX_SAFE_INTEGER) - (b.focusOrder ?? Number.MAX_SAFE_INTEGER));
    if (!candidates.length) {
      this.setFocus(null);
      return this.HasModal;
    }
    const current = candidates.indexOf(this._focusedNode as UINode);
    const next = current < 0 ? (reverse ? candidates.length - 1 : 0)
      : (current + (reverse ? -1 : 1) + candidates.length) % candidates.length;
    this.setFocus(candidates[next]);
    return true;
  }

  /** Forwards a key-down event to UI; Tab cycles keyboard widgets. Returns `true` if handled. */
  handleKeyDown(key: string, shiftKey = false): boolean {
    const hadModal = this.HasModal;
    if (key === 'Tab') return this.focusNext(shiftKey);
    if (this._focusedNode && !this.isAvailable(this._focusedNode)) this.setFocus(null);
    if (this._focusedNode) return Boolean(this._focusedNode.onKeyDown?.(key)) || hadModal || this.HasModal;
    return hadModal || this.HasModal;
  }

  /** Draws all registered UI nodes ordered by `zIndex` ascending. */
  draw(viewport: GameViewport) {
    const nodes = Array.from(this._nodes.values()).sort((a, b) => a.zIndex - b.zIndex);
    for (const node of nodes) {
      node.draw(viewport);
    }
  }
}

/** Nine-slice sprite border configuration for `drawNineSlice`. */
export interface NineSliceConfig {
  /** Source image to slice into 9 regions. */
  image: HTMLImageElement;
  /** Border inset in source/destination pixels. */
  border: number;
  /** Optional atlas frame within the image. */
  source?: { x: number; y: number; width: number; height: number };
}

/** Draws a nine-slice stretched panel without distorting corners. */
export function drawNineSlice(
  ctx: CanvasRenderingContext2D,
  slice: NineSliceConfig,
  bounds: UIRect
) {
  const { image, border } = slice;
  const sx = slice.source?.x ?? 0;
  const sy = slice.source?.y ?? 0;
  const sw = slice.source?.width ?? image.width;
  const sh = slice.source?.height ?? image.height;
  const b = Math.max(1, Math.min(border, Math.floor(sw / 2), Math.floor(sh / 2)));
  const db = Math.min(b, Math.floor(bounds.width / 2), Math.floor(bounds.height / 2));
  const midSW = Math.max(0, sw - b * 2);
  const midSH = Math.max(0, sh - b * 2);
  const midDW = Math.max(0, bounds.width - db * 2);
  const midDH = Math.max(0, bounds.height - db * 2);
  const { x, y, width, height } = bounds;

  // Corners
  ctx.drawImage(image, sx, sy, b, b, x, y, db, db);
  ctx.drawImage(image, sx + sw - b, sy, b, b, x + width - db, y, db, db);
  ctx.drawImage(image, sx, sy + sh - b, b, b, x, y + height - db, db, db);
  ctx.drawImage(image, sx + sw - b, sy + sh - b, b, b, x + width - db, y + height - db, db, db);
  // Edges
  if (midDW > 0) {
    ctx.drawImage(image, sx + b, sy, midSW, b, x + db, y, midDW, db);
    ctx.drawImage(image, sx + b, sy + sh - b, midSW, b, x + db, y + height - db, midDW, db);
  }
  if (midDH > 0) {
    ctx.drawImage(image, sx, sy + b, b, midSH, x, y + db, db, midDH);
    ctx.drawImage(image, sx + sw - b, sy + b, b, midSH, x + width - db, y + db, db, midDH);
  }
  // Center
  if (midDW > 0 && midDH > 0) {
    ctx.drawImage(image, sx + b, sy + b, midSW, midSH, x + db, y + db, midDW, midDH);
  }
}

/** Configuration for `UISlider`. */
export interface UISliderConfig extends UINodeConfig {
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  onChange?: (value: number) => void;
}

/** Interactive horizontal slider widget supporting pointer drag and Left/Right keys. */
export class UISlider extends UINode {
  min: number;
  max: number;
  step: number;
  private _value: number;
  onChange?: (value: number) => void;

  constructor(config: UISliderConfig) {
    super(config);
    this.min = config.min ?? 0;
    this.max = config.max ?? 1;
    this.step = config.step ?? 0;
    this._value = this.clampAndSnap(config.value ?? this.min);
    this.onChange = config.onChange;
  }

  get Value(): number {
    return this._value;
  }

  set Value(val: number) {
    const next = this.clampAndSnap(val);
    if (next !== this._value) {
      this._value = next;
      this.onChange?.(this._value);
    }
  }

  private clampAndSnap(val: number): number {
    const clamped = Math.min(this.max, Math.max(this.min, val));
    if (this.step > 0) {
      return Math.min(this.max, Math.max(this.min, Math.round((clamped - this.min) / this.step) * this.step + this.min));
    }
    return clamped;
  }

  onPointerDown(x: number) {
    this.updateFromPointer(x);
  }

  onPointerMove(x: number) {
    if (this.isPressed) this.updateFromPointer(x);
  }

  private updateFromPointer(x: number) {
    const ratio = this.bounds.width > 0 ? (x - this.bounds.x) / this.bounds.width : 0;
    this.Value = this.min + Math.min(1, Math.max(0, ratio)) * (this.max - this.min);
  }

  onKeyDown(key: string): boolean {
    const delta = this.step > 0 ? this.step : (this.max - this.min) * 0.1;
    if (key === 'ArrowRight') {
      this.Value = this._value + delta;
      return true;
    }
    if (key === 'ArrowLeft') {
      this.Value = this._value - delta;
      return true;
    }
    return false;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    const cy = this.bounds.y + this.bounds.height / 2;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(this.bounds.x, cy - 3, this.bounds.width, 6);
    const ratio = this.max > this.min ? (this._value - this.min) / (this.max - this.min) : 0;
    const fillW = Math.round(this.bounds.width * ratio);
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(this.bounds.x, cy - 3, fillW, 6);
    ctx.beginPath();
    ctx.arc(this.bounds.x + fillW, cy, 7, 0, Math.PI * 2);
    ctx.fillStyle = this.isFocused ? '#ff8c1a' : '#f8fafc';
    ctx.fill();
  }
}

/** Configuration for `UICheckbox`. */
export interface UICheckboxConfig extends UINodeConfig {
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

/** Toggleable checkbox widget with optional label and keyboard support. */
export class UICheckbox extends UINode {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;

  constructor(config: UICheckboxConfig) {
    super(config);
    this.label = config.label ?? '';
    this.checked = Boolean(config.checked);
    this.onChange = config.onChange;
  }

  onClick() {
    if (!this.enabled) return;
    this.checked = !this.checked;
    this.onChange?.(this.checked);
  }

  onKeyDown(key: string): boolean {
    if (key === 'Enter' || key === ' ') {
      this.onClick();
      return true;
    }
    return false;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    const boxSize = Math.min(20, this.bounds.height);
    const bx = this.bounds.x;
    const by = this.bounds.y + (this.bounds.height - boxSize) / 2;
    ctx.fillStyle = this.checked ? '#00d4ff' : '#1e293b';
    ctx.fillRect(bx, by, boxSize, boxSize);
    ctx.strokeStyle = this.isFocused ? '#ff8c1a' : '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, boxSize, boxSize);
    if (this.label) {
      viewport.drawText(this.label, { x: bx + boxSize + 8, y: by + 2 }, { family: 'sans-serif', size: '14px', color: '#f8fafc' });
    }
  }
}

/** Configuration for `UITextInput`. */
export interface UITextInputConfig extends UINodeConfig {
  value?: string;
  placeholder?: string;
  maxLength?: number;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
}

/** Single-line retained canvas text input widget. */
export class UITextInput extends UINode {
  value: string;
  placeholder: string;
  maxLength: number;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;

  constructor(config: UITextInputConfig) {
    super(config);
    this.value = config.value ?? '';
    this.placeholder = config.placeholder ?? '';
    this.maxLength = config.maxLength ?? 64;
    this.onChange = config.onChange;
    this.onSubmit = config.onSubmit;
  }

  onKeyDown(key: string): boolean {
    if (key === 'Backspace') {
      if (this.value.length > 0) {
        this.value = this.value.slice(0, -1);
        this.onChange?.(this.value);
      }
      return true;
    }
    if (key === 'Enter') {
      this.onSubmit?.(this.value);
      return true;
    }
    if (key.length === 1 && this.value.length < this.maxLength) {
      this.value += key;
      this.onChange?.(this.value);
      return true;
    }
    return false;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    ctx.strokeStyle = this.isFocused ? '#00d4ff' : '#475569';
    ctx.lineWidth = this.isFocused ? 2 : 1;
    ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    const text = this.value || this.placeholder;
    const color = this.value ? '#f8fafc' : '#64748b';
    viewport.drawText(text, { x: this.bounds.x + 8, y: this.bounds.y + 8 }, { family: 'sans-serif', size: '14px', color });
    if (this.isFocused) {
      const textWidth = typeof ctx.measureText === 'function' ? ctx.measureText(this.value).width : this.value.length * 8;
      const caretX = Math.min(this.bounds.x + this.bounds.width - 4, this.bounds.x + 10 + textWidth);
      ctx.save();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(caretX, this.bounds.y + 4, 2, Math.max(1, this.bounds.height - 8));
      ctx.restore();
    }
  }
}

/** Configuration for `UIScrollView`. */
export interface UIScrollViewConfig extends UINodeConfig {
  contentHeight?: number;
}

/** Clipped vertical scroll container for child `UINode` widgets. */
export class UIScrollView extends UINode {
  contentHeight: number;
  private _scrollY = 0;
  private _children: UINode[] = [];

  constructor(config: UIScrollViewConfig) {
    super({ consumePointer: false, ...config });
    this.contentHeight = config.contentHeight ?? config.bounds.height;
  }

  get ScrollY(): number {
    return this._scrollY;
  }

  get Children(): readonly UINode[] {
    return this._children;
  }

  addChild(child: UINode) {
    this._children.push(child);
  }

  scrollTo(y: number) {
    const maxScroll = Math.max(0, this.contentHeight - this.bounds.height);
    this._scrollY = Math.min(maxScroll, Math.max(0, y));
  }

  scrollBy(dy: number) {
    this.scrollTo(this._scrollY + dy);
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    ctx.clip();
    ctx.translate(0, -this._scrollY);
    for (let i = 0; i < this._children.length; i += 1) {
      this._children[i].draw(viewport);
    }
    ctx.restore();
  }
}

/** Single selectable choice inside a `UIDialogBox` or `DialogRunner`. */
export interface DialogChoice {
  label: string;
  nextId?: string;
  onSelect?: () => void;
}

/** Single node in a branching `DialogRunner` graph. */
export interface DialogNode {
  id: string;
  speaker?: string;
  text: string;
  nextId?: string;
  choices?: DialogChoice[];
}

/** Configuration for `UIDialogBox`. */
export interface UIDialogBoxConfig extends UINodeConfig {
  charsPerSecond?: number;
  backgroundColor?: string;
  borderColor?: string;
  font?: GameFontConfig;
  onAdvance?: () => void;
}

/**
 * Retained RPG typewriter dialog box widget with speaker nameplate and optional branching choices.
 */
export class UIDialogBox extends UINode {
  charsPerSecond: number;
  backgroundColor: string;
  borderColor: string;
  font: GameFontConfig;
  speaker = '';
  choices: DialogChoice[] = [];
  onAdvance?: () => void;

  private _fullText = '';
  private _revealedChars = 0;
  private _hoveredChoice = -1;
  private _selectedChoice = 0;

  constructor(config: UIDialogBoxConfig) {
    super(config);
    this.charsPerSecond = Math.max(1, config.charsPerSecond ?? 40);
    this.backgroundColor = config.backgroundColor ?? 'rgba(7, 11, 18, 0.94)';
    this.borderColor = config.borderColor ?? '#00d4ff';
    this.font = config.font ?? { family: 'sans-serif', size: '14px', color: '#f8fafc' };
    this.onAdvance = config.onAdvance;
  }

  get FullText(): string {
    return this._fullText;
  }

  get VisibleText(): string {
    return this._fullText.slice(0, Math.floor(this._revealedChars));
  }

  get IsTyping(): boolean {
    return Math.floor(this._revealedChars) < this._fullText.length;
  }

  show(text: string, speaker = '', choices: DialogChoice[] = []) {
    this._fullText = text;
    this.speaker = speaker;
    this.choices = choices;
    this._revealedChars = 0;
    this._hoveredChoice = -1;
    this._selectedChoice = 0;
    this.visible = true;
  }

  update(dt: number) {
    if (!this.visible || dt <= 0 || !this.IsTyping) return;
    this._revealedChars = Math.min(this._fullText.length, this._revealedChars + this.charsPerSecond * dt);
  }

  /** Completes the current typewriter reveal, or advances/selects when already complete. */
  skipOrAdvance() {
    if (this.IsTyping) {
      this._revealedChars = this._fullText.length;
      return;
    }
    if (this.choices.length === 0) {
      this.onAdvance?.();
    }
  }

  /** Selects choice `index` (if typing has finished). */
  selectChoice(index: number): boolean {
    if (this.IsTyping || index < 0 || index >= this.choices.length) return false;
    this.choices[index].onSelect?.();
    return true;
  }

  private getChoiceRect(index: number): { x: number; y: number; width: number; height: number } {
    const rowHeight = 20;
    const baseBottom = this.bounds.y + this.bounds.height - 8;
    const rowY = baseBottom - (this.choices.length - index) * rowHeight;
    return {
      x: this.bounds.x + 12,
      y: rowY,
      width: Math.max(20, this.bounds.width - 24),
      height: rowHeight - 2,
    };
  }

  /** Returns the choice index at logical `(x, y)`, or `-1` if no choice row is hit. */
  getChoiceIndexAt(x: number, y: number): number {
    if (this.IsTyping || this.choices.length === 0) return -1;
    for (let i = 0; i < this.choices.length; i += 1) {
      const r = this.getChoiceRect(i);
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
        return i;
      }
    }
    return -1;
  }

  onPointerMove(x: number, y: number) {
    this._hoveredChoice = this.getChoiceIndexAt(x, y);
    if (this._hoveredChoice >= 0) {
      this._selectedChoice = this._hoveredChoice;
    }
  }

  onPointerLeave() {
    this._hoveredChoice = -1;
  }

  onPointerUp(x: number, y: number) {
    if (this.IsTyping || this.choices.length === 0) {
      this.skipOrAdvance();
      return;
    }
    const idx = this.getChoiceIndexAt(x, y);
    if (idx >= 0) {
      this.selectChoice(idx);
    }
  }

  onKeyDown(key: string): boolean {
    if (key === 'ArrowUp' && this.choices.length > 0) {
      this._selectedChoice = (this._selectedChoice - 1 + this.choices.length) % this.choices.length;
      return true;
    }
    if (key === 'ArrowDown' && this.choices.length > 0) {
      this._selectedChoice = (this._selectedChoice + 1) % this.choices.length;
      return true;
    }
    if (key === 'Enter' || key === ' ') {
      if (this.IsTyping || this.choices.length === 0) {
        this.skipOrAdvance();
      } else {
        this.selectChoice(this._selectedChoice);
      }
      return true;
    }
    const num = Number(key);
    if (!Number.isNaN(num) && num >= 1 && num <= this.choices.length) {
      return this.selectChoice(num - 1);
    }
    return false;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Canvas2DContext;
    ctx.fillStyle = this.backgroundColor;
    ctx.fillRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);
    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(this.bounds.x, this.bounds.y, this.bounds.width, this.bounds.height);

    let textTop = this.bounds.y + 12;
    if (this.speaker) {
      viewport.drawText(this.speaker, { x: this.bounds.x + 14, y: textTop }, {
        family: this.font.family,
        size: '13px',
        weight: 'bold',
        color: '#ff8c1a',
      });
      textTop += 20;
    }

    viewport.drawTextBlock(
      this.VisibleText,
      { x: this.bounds.x + 14, y: textTop, width: Math.max(20, this.bounds.width - 28), height: Math.max(20, this.bounds.height - 32) },
      this.font
    );

    if (!this.IsTyping && this.choices.length > 0) {
      const activeIdx = this._hoveredChoice >= 0 ? this._hoveredChoice : this._selectedChoice;
      for (let i = 0; i < this.choices.length; i += 1) {
        const r = this.getChoiceRect(i);
        const isHighlighted = i === activeIdx;
        if (isHighlighted) {
          ctx.fillStyle = this._hoveredChoice === i ? 'rgba(0, 212, 255, 0.22)' : 'rgba(0, 212, 255, 0.1)';
          ctx.fillRect(r.x, r.y, r.width, r.height);
          ctx.strokeStyle = '#00d4ff';
          ctx.lineWidth = 1;
          ctx.strokeRect(r.x, r.y, r.width, r.height);
        }
        const prefix = isHighlighted ? '› ' : '  ';
        viewport.drawText(`${prefix}[${i + 1}] ${this.choices[i].label}`, { x: r.x + 6, y: r.y + 3 }, {
          family: this.font.family,
          size: '12px',
          weight: isHighlighted ? 'bold' : 'normal',
          color: isHighlighted ? '#fde047' : '#38bdf8',
        });
      }
    }
  }
}

/** Drives branching `DialogNode` graphs into a `UIDialogBox`. */
export class DialogRunner {
  private _nodes: Map<string, DialogNode> = new Map();
  private _current: DialogNode | null = null;
  private _box: UIDialogBox;
  onEnd?: () => void;

  constructor(box: UIDialogBox, nodes: DialogNode[] = []) {
    this._box = box;
    for (let i = 0; i < nodes.length; i += 1) {
      this._nodes.set(nodes[i].id, nodes[i]);
    }
    this._box.onAdvance = () => this.next();
  }

  get Current(): DialogNode | null {
    return this._current;
  }

  start(nodeId: string) {
    const node = this._nodes.get(nodeId);
    if (!node) throw new Error(`Dialog node '${nodeId}' not found.`);
    this._current = node;
    const wrappedChoices = (node.choices ?? []).map((c) => ({
      ...c,
      onSelect: () => {
        c.onSelect?.();
        if (c.nextId) this.start(c.nextId);
        else this.end();
      },
    }));
    this._box.show(node.text, node.speaker ?? '', wrappedChoices);
  }

  next() {
    if (!this._current) return;
    if (this._current.nextId) {
      this.start(this._current.nextId);
    } else {
      this.end();
    }
  }

  end() {
    this._current = null;
    this._box.visible = false;
    this.onEnd?.();
  }
}
