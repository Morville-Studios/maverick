/// <reference lib="es2022.intl" />
import { UINode, type UINodeConfig } from './UINode';
import type { GameViewport } from './GameViewport';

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
    const ctx = viewport.Draw;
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
    const ctx = viewport.Draw;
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
        // Keep combining marks, surrogate pairs and joined emoji together.
        const end = this.value.length - 1;
        const index = typeof Intl.Segmenter === 'function'
          ? new Intl.Segmenter().segment(this.value).containing(end)?.index
          : undefined;
        this.value = index === undefined ? Array.from(this.value).slice(0, -1).join('') : this.value.slice(0, index);
        this.onChange?.(this.value);
      }
      return true;
    }
    if (key === 'Enter') {
      this.onSubmit?.(this.value);
      return true;
    }
    if (Array.from(key).length === 1 && this.value.length + key.length <= this.maxLength) {
      this.value += key;
      this.onChange?.(this.value);
      return true;
    }
    return false;
  }

  draw(viewport: GameViewport) {
    if (!this.visible) return;
    const ctx = viewport.Draw;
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
    const ctx = viewport.Draw;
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
