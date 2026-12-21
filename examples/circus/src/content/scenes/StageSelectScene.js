import { Scene, UIButton } from '../../../maverick.esm.js';
import { W } from '../systems/constants.js';
import stageSelectLayout from '../ui/managed-stage-select.ui.json' with { type: 'json' };

const stageNode = (id) => {
  const node = stageSelectLayout.nodes.find((item) => item.id === id);
  if (!node) throw new Error(`Missing managed stage-select node: ${id}`);
  return node;
};
const STAGE_ITEMS = [1, 2, 3, 4, 5].map((num) => {
  const node = stageNode(`stage-${num}`);
  return { num, title: node.text, bounds: node.bounds };
});

export class StageSelectScene extends Scene {
  constructor(gameOrLogger) {
    const isGame = gameOrLogger && typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'stage-select' });
    this.game = isGame ? gameOrLogger : null;
    this.entering = false;
    this.selectedIndex = 0;
    this.stageButtons = STAGE_ITEMS.map((item, idx) => new UIButton({
      id: `circus-stage-${item.num}`,
      bounds: item.bounds,
      label: item.title,
      font: { family: 'monospace', size: '9px', weight: 'bold' },
      colors: {
        normal: '#0f172a',
        hover: '#2563eb',
        pressed: '#1d4ed8',
        disabled: '#1e293b',
        border: '#475569',
        text: '#cbd5e1',
        disabledText: '#64748b',
      },
      ariaLabel: `Select ${item.title}`,
      onClick: () => { void this.chooseStage(item.num); },
    }));
    this.stageButtons.forEach((btn, idx) => {
      btn.onPointerEnter = () => {
        if (!btn.enabled || !this.game) return;
        this.selectedIndex = idx;
        this.game.UI.setFocus(btn);
      };
    });
  }

  async chooseStage(stageNum) {
    if (this.entering || !this.game) return false;
    if (this.game.isStageCompleted(stageNum)) return false;
    this.entering = true;
    try {
      const started = await this.game.startStage(stageNum, false);
      if (!started) this.entering = false;
      return Boolean(started);
    } catch {
      this.entering = false;
      return false;
    }
  }

  syncButtonStyles() {
    for (const btn of this.stageButtons) {
      if (!btn.enabled) {
        btn.isFocused = false;
        btn.isHovered = false;
        btn.isPressed = false;
        btn.colors.border = '#475569';
        continue;
      }
      const highlighted = btn.isFocused || btn.isHovered;
      btn.colors.normal = highlighted ? '#1d4ed8' : '#0f172a';
      btn.colors.border = highlighted ? '#fbbf24' : '#475569';
      btn.colors.text = highlighted ? '#fde047' : '#cbd5e1';
    }
  }

  refreshButtons() {
    let firstAvailable = -1;
    for (let i = 0; i < STAGE_ITEMS.length; i++) {
      const item = STAGE_ITEMS[i];
      const btn = this.stageButtons[i];
      const done = this.game.isStageCompleted(item.num);
      btn.enabled = !done;
      btn.label = done ? `${item.title} [DONE]` : item.title;
      if (done) {
        btn.isFocused = false;
        btn.isHovered = false;
        btn.isPressed = false;
      }
      if (!done && firstAvailable === -1) firstAvailable = i;
    }
    if (firstAvailable !== -1) {
      if (this.game.isStageCompleted(STAGE_ITEMS[this.selectedIndex].num)) {
        this.selectedIndex = firstAvailable;
      }
      this.game.UI.setFocus(this.stageButtons[this.selectedIndex]);
    } else {
      this.game.UI.setFocus(null);
    }
    this.syncButtonStyles();
  }

  moveFocus(delta) {
    const total = this.stageButtons.length;
    for (let step = 1; step <= total; step++) {
      const idx = (this.selectedIndex + delta * step + total) % total;
      if (this.stageButtons[idx].enabled) {
        this.selectedIndex = idx;
        this.game.UI.setFocus(this.stageButtons[idx]);
        return true;
      }
    }
    return false;
  }

  handleKeyDown(key) {
    if (key === 'ArrowUp' || key === 'w' || key === 'W' || key === 'ArrowLeft' || key === 'a' || key === 'A') {
      return this.moveFocus(-1);
    }
    if (key === 'ArrowDown' || key === 's' || key === 'S' || key === 'ArrowRight' || key === 'd' || key === 'D') {
      return this.moveFocus(1);
    }
    return false;
  }

  onEnter(game) {
    if (game) this.game = game;
    this.entering = false;
    this.game.Sounds.stopMusic();
    this.game.resetControls();
    this.stickDirection = 0;
    this.selectedIndex = 0;
    for (const btn of this.stageButtons) {
      this.game.UI.add(btn);
    }
    this.refreshButtons();
    const remaining = STAGE_ITEMS.filter((item) => !this.game.isStageCompleted(item.num)).length;
    this.game.onStatus?.(`Select a stage (${remaining} of 5 remaining) — D-pad or stick, A / Cross to play. Keyboard arrows + Enter or click.`);
  }

  onUpdate() {
    if (this.entering) return;
    const input = this.game.Input;
    const x = input.getGamepadAxis(0, 0, 0.5);
    const y = input.getGamepadAxis(1, 0, 0.5);
    const direction = Math.sign(Math.abs(y) >= Math.abs(x) ? y : x);
    const step = direction !== this.stickDirection ? direction : 0;
    this.stickDirection = direction;
    if (input.isActionJustPressed('previous')) this.moveFocus(-1);
    else if (input.isActionJustPressed('next')) this.moveFocus(1);
    else if (step) this.moveFocus(step);
    if (input.isActionJustPressed('confirm') || input.isActionJustPressed('menu')) {
      void this.chooseStage(STAGE_ITEMS[this.selectedIndex].num);
    }
  }

  onExit() {
    for (const btn of this.stageButtons) {
      btn.isFocused = false;
      btn.isHovered = false;
      btn.isPressed = false;
      this.game.UI.remove(btn.id);
    }
  }

  onDraw() {
    this.syncButtonStyles();
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    vp.clear();
    this.game.drawHud();

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#fde047';
    const heading = stageNode('heading');
    ctx.fillText(heading.text, W / 2, heading.bounds.y);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#94a3b8';
    const completedCount = STAGE_ITEMS.filter((item) => this.game.isStageCompleted(item.num)).length;
    ctx.fillText(`COMPLETED: ${completedCount} / 5`, W / 2, 59);
    ctx.restore();

    this.game.UI.draw(vp);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '8px monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('ARROWS / CLICK TO CHOOSE · ENTER / SPACE TO PLAY', W / 2, 222);
    ctx.fillText('D-PAD UP/DOWN OR STICK + A / CROSS', W / 2, 231);
    ctx.restore();
  }
}
