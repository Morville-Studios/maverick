import { Scene, UIButton, type Game, type GameLog } from 'maverick';
import type { KungFuGame } from '../../game/KungFuGame';
import { H, W } from '../systems/constants.js';

export class TitleScene extends Scene {
  private game: KungFuGame | null = null;
  private blink = 0;
  private starting = false;

  private readonly startButton: UIButton;

  constructor(gameOrLogger: KungFuGame | GameLog) {
    const isGame = typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'title' });
    this.game = isGame ? gameOrLogger : null;

    this.startButton = new UIButton({
      id: 'kungfu-start',
      bounds: { x: 64, y: 158, width: 128, height: 18 },
      label: 'PRESS START',
      font: { family: 'monospace', size: '10px', weight: 'bold' },
      colors: { normal: '#7f1d1d', hover: '#b91c1c', pressed: '#991b1b', border: '#f59e0b', text: '#fde047' },
      onClick: () => { void this.startRun(); },
    });
  }

  async startRun(): Promise<void> {
    if (this.starting || !this.game) return;
    this.starting = true;
    try {
      await this.game.startNewRun();
    } catch {
      this.starting = false;
    }
  }

  onEnter(game: Game): void {
    this.game = game as KungFuGame;
    if (!this.game) return;
    this.starting = false;
    this.blink = 0;
    this.game.Sounds.stopMusic();
    this.game.Input.clearAll();
    this.game.setSelectedLevel(0);
    this.game.UI.add(this.startButton);
    this.game.UI.setFocus(this.startButton);
    this.game.onStatus?.('Title ready — Press Enter/Space to start.');
  }

  onExit(): void {
    if (!this.game) return;
    this.game.UI.remove(this.startButton.id);
  }

  onUpdate(_g: KungFuGame, dt: number): void {
    if (!this.game) return;
    this.blink += dt;
    if (this.game.Input.isActionJustPressed('select')) {
      this.game.setSelectedLevel(this.game.getSelectedLevel() === 0 ? 1 : 0);
    }
    if (this.game.Input.isActionJustPressed('start')) {
      void this.startRun();
    }
  }

  onDraw(): void {
    if (!this.game) return;
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    vp.clear();

    const bg = this.game.Sprites.getSource('title');
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`HI-SCORE  ${String(this.game.getHiScore()).padStart(6, '0')}`, W / 2, 133);
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`LEVEL ${this.game.getSelectedLevel() + 1}  (TAB TO CHANGE)`, W / 2, 148);
    ctx.restore();

    this.game.UI.draw(vp);

    const top10 = this.game.getTop10();
    vp.drawRect(8, 178, W - 16, 58, 'rgba(0, 0, 0, 0.78)', '#334155', 1);
    ctx.save();
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = '#fde047';
    ctx.fillText('TOP 10 PLAYERS', W / 2, 181);

    ctx.textAlign = 'left';
    ctx.font = '7px monospace';
    for (let i = 0; i < 10; i++) {
      const col = i < 5 ? 0 : 1;
      const row = i % 5;
      const x = col === 0 ? 14 : 134;
      const y = 191 + row * 9;
      const entry = top10[i];
      const rank = String(i + 1).padStart(2, ' ');
      if (entry) {
        const label = (entry.name || '---').slice(0, 10).padEnd(10, ' ');
        const pts = String(entry.score).padStart(6, '0');
        ctx.fillStyle = i === 0 ? '#fde047' : '#38bdf8';
        ctx.fillText(`${rank}.${label} ${pts}`, x, y);
      } else {
        ctx.fillStyle = '#475569';
        ctx.fillText(`${rank}.---        000000`, x, y);
      }
    }
    ctx.restore();
  }
}
