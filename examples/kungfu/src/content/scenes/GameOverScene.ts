import { Scene, UIButton, UITextInput, type Game, type GameLog } from '@morvillestudios/maverick';
import type { KungFuGame } from '../../game/KungFuGame';
import { W } from '../systems/constants.js';

export class GameOverScene extends Scene {
  private game: KungFuGame | null = null;
  private timer = 5.0;
  enteringName = false;
  private returning = false;

  readonly nameInput: UITextInput;
  readonly continueButton: UIButton;

  constructor(gameOrLogger: KungFuGame | GameLog) {
    const isGame = typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'gameover' });
    this.game = isGame ? gameOrLogger : null;

    this.nameInput = new UITextInput({
      id: 'kungfu-name',
      bounds: { x: 52, y: 138, width: 152, height: 22 },
      maxLength: 10,
      ariaLabel: 'High score name',
      onChange: (value) => { this.nameInput.value = value.toUpperCase().replace(/[^A-Z0-9 _-]/g, ''); },
      onSubmit: () => this.submitName(),
    });

    this.continueButton = new UIButton({
      id: 'kungfu-continue',
      bounds: { x: 47, y: 168, width: 162, height: 20 },
      label: 'CONTINUE',
      font: { family: 'monospace', size: '9px', weight: 'bold' },
      onClick: () => this.leave(),
    });
  }

  submitName(): void {
    if (!this.enteringName || this.returning || !this.game) return;
    this.enteringName = false;
    this.returning = true;
    this.game.saveTop10Entry(this.nameInput.value, this.game.getRun().score);
    this.game.Scenes.switchTo('title', this.game, { type: 'fade', duration: 0.35 });
  }

  leave(): void {
    if (this.enteringName) {
      this.submitName();
      return;
    }
    if (this.returning || !this.game) return;
    this.returning = true;
    this.game.Scenes.switchTo('title', this.game, { type: 'fade', duration: 0.35 });
  }

  onEnter(game: Game): void {
    this.game = game as KungFuGame;
    if (!this.game) return;
    this.game.Sounds.stopMusic();
    this.game.resetSceneInput();
    const score = this.game.getRun().score;
    this.enteringName = this.game.qualifiesTop10(score);
    this.returning = false;
    this.nameInput.value = '';
    this.timer = 5.0;
    this.continueButton.label = this.enteringName ? 'SAVE SCORE' : 'CONTINUE';
    this.game.UI.add(this.continueButton);
    if (this.enteringName) {
      this.game.UI.add(this.nameInput);
      this.game.UI.setFocus(this.nameInput);
      this.game.onStatus?.('NEW TOP 10 SCORE! Press A / Cross to save, or type your name and press Enter.');
    } else {
      this.game.onStatus?.('GAME OVER — Returning to Title.');
    }
  }

  onExit(): void {
    if (!this.game) return;
    this.game.UI.remove(this.nameInput.id);
    this.game.UI.remove(this.continueButton.id);
  }

  onUpdate(_g: KungFuGame, dt: number): void {
    if (!this.game || this.returning) return;
    if (this.game.Input.isActionJustPressed('confirm')) {
      if (this.enteringName && !this.nameInput.value.trim()) this.nameInput.value = 'PLAYER';
      this.leave();
      return;
    }
    if (this.enteringName) return;
    this.timer -= dt;
    if (this.timer <= 0 || this.game.Input.isActionJustPressed('start')) {
      this.leave();
    }
  }

  onDraw(): void {
    if (!this.game) return;
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    vp.clear();

    vp.drawRect(18, 68, 220, 128, '#000000', '#ef4444', 2);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = '#f87171';
    ctx.fillText('GAME OVER', W / 2, 80);

    ctx.font = '11px monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`SCORE: ${this.game.getRun().score}`, W / 2, 104);

    if (this.enteringName) {
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('TOP 10! ENTER NAME (10 MAX):', W / 2, 124);
    } else {
      ctx.font = '9px monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('PRESS START TO CONTINUE', W / 2, 134);
    }
    ctx.restore();

    this.game.UI.draw(vp);
  }
}
