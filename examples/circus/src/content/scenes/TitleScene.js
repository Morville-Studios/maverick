import { Scene, UIButton } from '../../../maverick.esm.js';
import { W } from '../systems/constants.js';
import logoSheet from '../spritesheets/logo-managed.frames.json' with { type: 'json' };
import titleLayout from '../ui/managed-title.ui.json' with { type: 'json' };

export class TitleScene extends Scene {
  constructor(gameOrLogger) {
    const isGame = gameOrLogger && typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'title' });
    this.game = isGame ? gameOrLogger : null;
    this.blink = 0;
    this.top10 = [];
    this.starting = false;
    this.startButton = new UIButton({
      id: 'circus-start',
      bounds: titleLayout.nodes[0].bounds,
      label: titleLayout.nodes[0].text,
      font: { family: 'monospace', size: '10px', weight: 'bold' },
      ariaLabel: 'Start Circus game',
      onClick: () => this.startRun(),
    });
  }

  startRun() {
    if (this.starting) return;
    this.starting = true;
    this.game.restartRun();
  }

  onEnter(game) {
    if (game) this.game = game;
    this.game.Sounds.stopMusic();
    this.blink = 0;
    this.starting = false;
    this.game.UI.add(this.startButton);
    this.top10 = this.game.getTop10();
    if (this.top10[0] && this.top10[0].score > this.game.store.get('hiScore', 0)) {
      this.game.store.set('hiScore', this.top10[0].score);
    }
  }

  onExit() {
    this.game.UI.remove(this.startButton.id);
  }

  onUpdate(_g, dt) {
    this.blink += dt;
    const input = this.game.Input;
    if (input.isActionJustPressed('jump') || input.isActionJustPressed('confirm') || input.isActionJustPressed('menu')) this.startRun();
  }

  onDraw() {
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    vp.clear();

    const drawCentered = (text, y, { size = '9px', weight = 'normal', color = '#f8fafc' } = {}) => {
      ctx.save();
      ctx.font = `${weight} ${size} monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = color;
      ctx.fillText(text, W / 2, y);
      ctx.restore();
    };

    const logoFrame = logoSheet.frames[0];
    const logo = this.game.Sprites.getSource('logo');
    if (logo) {
      const crop = logoFrame.rect;
      ctx.drawImage(logo, crop.x, crop.y, crop.width, crop.height, 16, 4, 224, 63);
    } else {
      vp.drawRect(18, 12, 220, 30, '#7f1d1d', '#fbbf24', 2);
      drawCentered('CIRCUS CHARLIE', 19, { size: '14px', weight: 'bold', color: '#fde047' });
    }

    drawCentered('TOP 10 HIGH SCORES', 71, { size: '9px', weight: 'bold', color: '#38bdf8' });
    vp.drawRect(18, 82, 220, 118, '#020617', '#334155', 1);

    if (this.top10.length === 0) {
      drawCentered('NO SCORES RECORDED YET', 136, { size: '9px', color: '#94a3b8' });
    } else {
      for (let i = 0; i < this.top10.length; i++) {
        const row = this.top10[i];
        const rank = String(i + 1).padStart(2, ' ');
        const nm = row.name.padEnd(10, ' ');
        const sc = String(Math.floor(row.score)).padStart(6, '0');
        const color = i === 0 ? '#fde047' : i < 3 ? '#f472b6' : '#f8fafc';
        drawCentered(`${rank}. ${nm} ${sc}`, 87 + i * 11, { size: '9px', weight: 'bold', color });
      }
    }


    drawCentered('ORIGINAL GAME BY KONAMI', 220, { size: '8px', weight: 'bold', color: '#fde047' });
    drawCentered('MAVERICK ENGINE SHOWCASE', 230, { size: '8px', color: '#94a3b8' });
    this.game.UI.draw(vp);
  }
}
