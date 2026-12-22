import { UINode, type UINodeConfig } from './UINode';
import type { GameViewport } from './GameViewport';
import type { GameFontConfig } from './GameFontManager';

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
