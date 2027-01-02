import type { GameViewport } from './GameViewport';
import type { UIRect } from './UINode';
import { UIScrollView, type UIScrollViewConfig } from './UIControls';

export interface UIVirtualGridConfig extends Omit<UIScrollViewConfig, 'contentHeight'> {
  count: number;
  columns?: number;
  rowHeight: number;
  drawItem(view: GameViewport, index: number, bounds: UIRect, focused: boolean): void;
  onActivate?(index: number): void;
  /** Slot in the original collection, including count for append. The game applies the move. */
  onInsert?(from: number, slot: number): void;
  insertionColor?: string;
}

/** A clipped list or grid. No per-entry widget tree or second render loop. */
export class UIVirtualGrid extends UIScrollView {
  readonly columns: number;
  readonly rowHeight: number;
  private size = 0;
  private cursor = 0;
  private down?: { index: number; x: number; y: number; scroll: number };
  private slot?: number;
  private moving = false;

  constructor(private readonly config: UIVirtualGridConfig) {
    super({ ...config, consumePointer: true });
    this.columns = config.columns ?? 1;
    this.rowHeight = config.rowHeight;
    if (!Number.isSafeInteger(this.columns) || this.columns < 1 || !Number.isFinite(this.rowHeight) || this.rowHeight <= 0)
      throw RangeError('Invalid grid dimensions');
    this.count = config.count;
  }
  get count() { return this.size; }
  set count(n: number) {
    const height = Math.ceil(n / this.columns) * this.rowHeight;
    if (!Number.isSafeInteger(n) || n < 0 || !Number.isFinite(height)) throw RangeError('Invalid item count');
    this.onPointerCancel();
    this.size = n;
    this.cursor = Math.max(0, Math.min(n - 1, this.cursor));
    this.contentHeight = height;
    this.scrollTo(this.ScrollY);
  }
  override addChild(): never {
    throw Error('Use drawItem for virtual cells');
  }
  get insertionSlot() { return this.slot; }
  get focusedIndex() { return this.count ? this.cursor : undefined; }

  private hit(x: number, y: number, insert = false) {
    const r = this.bounds;
    const row = Math.floor((y - r.y + this.ScrollY) / this.rowHeight);
    const col = (x - r.x) * this.columns / r.width;
    const index = row * this.columns + Math.min(this.columns - 1, Math.floor(col));
    if (!insert) return index;
    const after = this.columns === 1 ?
      (y - r.y + this.ScrollY) % this.rowHeight >= this.rowHeight / 2 : col % 1 >= .5;
    return Math.min(this.count, index + Number(after));
  }
  onPointerDown(x: number, y: number) {
    this.onPointerCancel();
    this.down = { index: this.hit(x, y), x, y, scroll: this.ScrollY };
  }
  onPointerMove(x: number, y: number) {
    if (!this.down) return;
    const start = this.down;
    if (!this.moving && Math.hypot(x - start.x, y - start.y) < 4) return;
    this.moving = true;
    if (this.config.onInsert && start.index < this.count) this.slot = this.hit(x, y, true);
    else this.scrollTo(start.scroll + start.y - y);
  }
  onPointerUp(x: number, y: number) {
    const from = this.down?.index;
    this.onPointerMove(x, y);
    const slot = this.slot, moved = this.moving;
    this.onPointerCancel();
    if (from === undefined || from >= this.count || !this.containsPoint(x, y)) return;
    if (slot !== undefined) {
      if (slot !== from && slot !== from + 1) this.config.onInsert?.(from, slot);
    } else if (!moved && from === this.hit(x, y)) {
      this.cursor = from;
      this.config.onActivate?.(from);
    }
  }
  onBlur() { this.onPointerCancel(); }
  onPointerCancel() { this.down = undefined; this.slot = undefined; this.moving = false; }
  onKeyDown(key: string) {
    if (!this.enabled || !this.visible || !this.count) return false;
    const page = Math.max(1, Math.floor(this.bounds.height / this.rowHeight)) * this.columns;
    switch (key) {
      case 'ArrowLeft': this.cursor--; break;
      case 'ArrowRight': this.cursor++; break;
      case 'ArrowUp': this.cursor -= this.columns; break;
      case 'ArrowDown': this.cursor += this.columns; break;
      case 'PageDown': this.cursor += page; break;
      case 'PageUp': this.cursor -= page; break;
      case 'Home': this.cursor = 0; break;
      case 'End': this.cursor = this.count - 1; break;
      case 'Enter': case ' ': this.config.onActivate?.(this.cursor); return true;
      case 'Escape': this.onPointerCancel(); return true;
      default: return false;
    }
    this.cursor = Math.max(0, Math.min(this.count - 1, this.cursor));
    const top = Math.floor(this.cursor / this.columns) * this.rowHeight;
    this.scrollTo(Math.min(top, Math.max(this.ScrollY, top + this.rowHeight - this.bounds.height)));
    return true;
  }
  draw(view: GameViewport) {
    if (!this.visible) return;
    const { x, y, width, height } = this.bounds;
    const w = width / this.columns, h = this.rowHeight;
    const first = Math.floor(this.ScrollY / h) * this.columns;
    const end = Math.min(this.count, Math.ceil((this.ScrollY + height) / h) * this.columns);
    const draw = view.Draw;
    draw.save();
    try {
      draw.beginPath();
      draw.rect(x, y, width, height);
      draw.clip();
      for (let i = first; i < end; i++) {
        const rect = { x: x + (i % this.columns) * w, y: y + Math.floor(i / this.columns) * h - this.ScrollY, width: w, height: h };
        this.config.drawItem(view, i, rect, this.isFocused && this.cursor === i);
      }
      if (this.slot !== undefined) {
        // A completely filled last row has no visible next cell.
        const trailing = this.columns > 1 && this.slot === this.count && this.slot % this.columns === 0;
        const left = x + (trailing ? width : (this.slot % this.columns) * w);
        const top = y + Math.floor((this.slot - Number(trailing)) / this.columns) * h - this.ScrollY;
        const color = this.config.insertionColor ?? '#38bdf8';
        if (this.columns === 1) view.drawRect(x, top - 1, width, 2, color);
        else view.drawRect(left - 1, top, 2, h, color);
      }
    } finally { draw.restore(); }
  }
}
