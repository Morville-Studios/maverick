import { UINode, type UINodeConfig } from './UINode';
import type { GameViewport } from './GameViewport';
import type { GameFontConfig } from './GameFontManager';
import type { TextBlockOptions } from './GameViewport';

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
