import { UINode, type UINodeConfig } from './UINode';
import { UIButton, type UIButtonConfig } from './UIWidgets';
import type { GameViewport } from './GameViewport';

export type UISelectionMode = 'dropdown' | 'tabs' | 'segments' | 'radio';
export interface UISelectionConfig extends UINodeConfig {
  options: readonly string[];
  mode: UISelectionMode;
  selected?: number;
  font?: UIButtonConfig['font'];
  colors?: UIButtonConfig['colors'];
  onChange?: (index: number) => void;
}

export function validateSelection(options: readonly string[], mode: UISelectionMode, selected = 0) {
  if (!Array.isArray(options) || !options.length || options.some(label => typeof label !== 'string' || !label.trim()) ||
    !['dropdown', 'tabs', 'segments', 'radio'].includes(mode) ||
    !Number.isSafeInteger(selected) || selected < 0 || selected >= options.length) {
    throw RangeError('Invalid selection options, mode or index');
  }
}

/** One focus stop, one selected index. A dropdown commits on activation and cancels on blur. */
export class UISelection extends UINode {
  readonly options: readonly string[];
  readonly mode: UISelectionMode;
  private index: number;
  private cursor: number;
  private open = false;
  private readonly button: UIButton;
  private readonly change?: (index: number) => void;
  constructor(config: UISelectionConfig) {
    super(config);
    validateSelection(config.options, config.mode, config.selected);
    this.options = Object.freeze([...config.options]);
    this.mode = config.mode;
    this.index = this.cursor = config.selected ?? 0;
    this.change = config.onChange;
    this.button = new UIButton({ ...config, label: '' });
  }
  get selected() { return this.index; }
  get expanded() { return this.visible && this.enabled && this.open; }
  select(index: number) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= this.options.length) throw RangeError('Invalid option');
    this.open = false;
    this.cursor = index;
    if (this.index === index) return;
    this.index = index;
    this.change?.(index);
  }
  onBlur() { this.open = false; this.cursor = this.index; }
  containsPoint(x: number, y: number) {
    const r = this.bounds;
    return x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height * (this.open ? this.options.length + 1 : 1);
  }
  onPointerUp(x: number, y: number) {
    if (!this.containsPoint(x, y)) return;
    const r = this.bounds;
    if (this.mode === 'dropdown') {
      const row = Math.floor((y - r.y) / r.height);
      if (!row) {
        this.cursor = this.index;
        this.open = !this.open;
      } else this.select(row - 1);
    } else this.select(Math.floor((x - r.x) * this.options.length / r.width));
  }
  onKeyDown(key: string) {
    if (!this.visible || !this.enabled) return false;
    if (key === 'Escape' && this.open) { this.onBlur(); return true; }
    if (key === 'Enter' || key === ' ') {
      if (this.mode === 'dropdown' && !this.open) this.open = true;
      else this.select(this.cursor);
      return true;
    }
    const count = this.options.length;
    switch (key) {
      case 'Home': this.cursor = 0; break;
      case 'End': this.cursor = count - 1; break;
      case 'ArrowLeft': case 'ArrowUp': this.cursor = (this.cursor + count - 1) % count; break;
      case 'ArrowRight': case 'ArrowDown': this.cursor = (this.cursor + 1) % count; break;
      default: return false;
    }
    if (!this.open) this.select(this.cursor);
    return true;
  }
  draw(view: GameViewport) {
    if (!this.visible) return;
    const { x, y, width, height } = this.bounds;
    const menu = this.mode === 'dropdown';
    const w = menu ? width : width / this.options.length;
    const button = this.button;
    button.enabled = this.enabled;
    for (let i = menu ? -1 : 0; i < (menu && !this.open ? 0 : this.options.length); i++) {
      const active = i === this.index;
      const marker = this.mode === 'radio' ? (active ? '● ' : '○ ') : '';
      button.label = i < 0 ? this.options[this.index] + (this.open ? ' ▴' : ' ▾') : marker + this.options[i];
      button.bounds = { x: x + (menu ? 0 : i * w), y: y + (menu ? i + 1 : 0) * height, width: w, height };
      button.isPressed = active;
      button.isFocused = this.isFocused && (menu && !this.open ? i < 0 : i === this.cursor);
      button.draw(view);
      if (active && this.mode === 'tabs') view.drawRect(button.bounds.x, y + height - 3, w, 3, button.colors.text);
    }
  }
}
