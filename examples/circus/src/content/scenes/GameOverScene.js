import { Scene, UIButton, UITextInput } from '../../../maverick.esm.js';
import { W } from '../systems/constants.js';
import resultsLayout from '../ui/managed-results.ui.json' with { type: 'json' };
import clearCue from '../audio/managed-stage-clear.sound.json' with { type: 'json' };

const resultsNode = (id) => {
  const node = resultsLayout.nodes.find((item) => item.id === id);
  if (!node) throw new Error(`Missing managed results node: ${id}`);
  return node;
};

export class GameOverScene extends Scene {
  constructor(gameOrLogger) {
    const isGame = gameOrLogger && typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'gameover' });
    this.game = isGame ? gameOrLogger : null;
    this.timer = 5.0;
    this.enteringName = false;
    this.returning = false;
    this.nameInput = new UITextInput({
      id: 'circus-name',
      bounds: resultsNode('name').bounds,
      maxLength: resultsNode('name').maxLength,
      ariaLabel: 'High score name',
      onChange: (value) => { this.nameInput.value = value.toUpperCase().replace(/[^A-Z0-9 _-]/g, ''); },
      onSubmit: () => this.submitName(),
    });
    this.continueButton = new UIButton({
      id: 'circus-continue',
      bounds: resultsNode('continue').bounds,
      label: resultsNode('continue').text,
      font: { family: 'monospace', size: '9px', weight: 'bold' },
      onClick: () => this.leave(),
    });
  }

  submitName() {
    if (!this.enteringName || this.returning) return;
    this.enteringName = false;
    this.returning = true;
    this.game.saveTop10Entry(this.nameInput.value, this.game.store.get('score', 0));
    this.game.Scenes.switchTo('title', this.game, { type: 'fade', duration: 0.35 });
  }

  leave() {
    if (this.enteringName) return this.submitName();
    if (this.returning) return;
    this.returning = true;
    this.game.Scenes.switchTo('title', this.game, { type: 'fade', duration: 0.4 });
  }

  onEnter(game) {
    if (game) this.game = game;
    this.game.Sounds.stopMusic();
    this.game.resetControls();
    const won = Boolean(this.game.store.get('runWon', false)) && this.game.areAllStagesCompleted();
    const finalScore = Math.floor(this.game.store.get('score', 0));
    this.enteringName = this.game.qualifiesTop10(finalScore);
    this.returning = false;
    this.nameInput.value = '';
    this.timer = 5.0;
    this.continueButton.label = this.enteringName ? 'SAVE SCORE' : resultsNode('continue').text;
    this.game.UI.add(this.continueButton);

    if (won) {
      this.game.Sounds.play('clear', { bus: 'sfx', volume: clearCue.volume }).catch(() => {});
    }

    if (this.enteringName) {
      this.game.onStatus?.('NEW TOP 10 SCORE! Type up to 10 characters and press Enter, or press A / Cross to save.');
      this.game.UI.add(this.nameInput);
      this.game.UI.setFocus(this.nameInput);
    } else {
      this.game.onStatus?.(won ? 'Congratulations! All 5 stages cleared! Did not make Top 10.' : 'GAME OVER — Did not make Top 10.');
    }
  }

  onExit() {
    this.game.UI.remove(this.nameInput.id);
    this.game.UI.remove(this.continueButton.id);
  }

  onUpdate(_g, dt) {
    if (this.returning) return;
    if (this.game.Input.isActionJustPressed('confirm') || this.game.Input.isActionJustPressed('menu')) return this.leave();
    if (this.enteringName) return;
    this.timer -= dt;
    if (this.timer <= 0 || this.game.Input.isActionJustPressed('jump')) this.leave();
  }

  onDraw() {
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    vp.clear();
    this.game.drawHud();

    const drawCentered = (text, y, { size = '9px', weight = 'normal', color = '#f8fafc' } = {}) => {
      ctx.save();
      ctx.font = `${weight} ${size} monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = color;
      ctx.fillText(text, W / 2, y);
      ctx.restore();
    };

    const won = Boolean(this.game.store.get('runWon', false)) && this.game.areAllStagesCompleted();
    const finalScore = Math.floor(this.game.store.get('score', 0));
    vp.drawRect(18, 68, 220, 128, '#000000', won ? '#fbbf24' : '#ef4444', 2);
    drawCentered(won ? 'CONGRATULATIONS!' : 'GAME OVER', 76, {
      size: '13px',
      weight: 'bold',
      color: won ? '#fde047' : '#f87171',
    });
    if (won) {
      drawCentered('ALL 5 STAGES CLEAR!', 92, { size: '9px', weight: 'bold', color: '#38bdf8' });
    }
    drawCentered(`SCORE: ${finalScore}`, won ? 105 : 102, { size: '11px', color: '#f8fafc' });

    if (this.enteringName) {
      drawCentered('TOP 10! ENTER NAME (10 MAX):', 124, { size: '9px', weight: 'bold', color: '#38bdf8' });
    } else {
      drawCentered('SADLY YOU DID NOT MAKE', 128, { size: '10px', color: '#cbd5e1' });
      drawCentered('THE TOP 10. TRY AGAIN!', 144, { size: '10px', color: '#fb7185' });
    }
    this.game.UI.draw(vp);
  }
}
