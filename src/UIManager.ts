import type { GameViewport } from './GameViewport';
import type { UINode } from './UINode';
import { UISelection } from './UISelection';
import { UIStack } from './UIWidgets';
import { UIScrollView } from './UIControls';

/** Manages retained GPU UI nodes, z-ordered hit testing, focus, and pointer consumption. */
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
    this.cancelPointer();
    for (const node of this.getSortedNodesTopFirst()) node.isHovered = false;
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
    if (existing.isPressed) {
      existing.isPressed = false;
      existing.onPointerCancel?.();
    }
    if (ownsFocus(existing)) this.setFocus(null);
    return this._nodes.delete(id);
  }

  /** Removes all UI nodes and clears focus. */
  clear() {
    this.cancelPointer();
    this.setFocus(null);
    this._nodes.clear();
    const hadModal = this.HasModal;
    this._modals = [];
    if (hadModal) this.onModalChange?.(false);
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
      this._focusedNode.onBlur?.();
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
    return all.sort((a, b) => this.order(b) - this.order(a));
  }

  private order(node: UINode) {
    return node instanceof UISelection && node.expanded ? Infinity : node.zIndex;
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
      if (!wasPressed) continue;
      if (!node.visible || !node.enabled || !node.containsPoint(x, y)) {
        node.onPointerCancel?.();
        consumed ||= node.consumePointer;
      } else {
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
  cancelPointer(): void {
    for (const node of this.getSortedNodesTopFirst()) {
      if (node.isPressed) node.onPointerCancel?.();
      node.isPressed = false;
    }
  }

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
    const nodes = Array.from(this._nodes.values()).sort((a, b) => this.order(a) - this.order(b));
    for (const node of nodes) {
      node.draw(viewport);
    }
  }
}
