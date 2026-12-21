import { Scene, UIButton, type Game, type GameLog } from '@morvillestudios/maverick';
import type { KungFuGame } from '../../game/KungFuGame';
import { H, W } from '../systems/constants.js';
import { getManagedUILayout } from '../../generated/registerProject.js';

const titleNode = (id: string) => {
  const node = getManagedUILayout('managed-title').nodes.find(item => item.id === id);
  if (!node) throw new Error(`Missing managed title node: ${id}`);
  return node;
};

export class TitleScene extends Scene {
  private game: KungFuGame | null = null;
  private blink = 0;
  private starting = false;

  private readonly startButton: UIButton;
  private readonly normalButton: UIButton;
  private readonly hardButton: UIButton;

  constructor(gameOrLogger: KungFuGame | GameLog) {
    const isGame = typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'title' });
    this.game = isGame ? gameOrLogger : null;

    this.startButton = new UIButton({
      id: 'kungfu-start',
      bounds: titleNode('start').bounds,
      label: titleNode('start').text ?? '',
      font: { family: 'monospace', size: '10px', weight: 'bold' },
      colors: { normal: '#7f1d1d', hover: '#b91c1c', pressed: '#991b1b', border: '#f59e0b', text: '#fde047' },
      onClick: () => { void this.startRun(); },
    });
    const difficultyColors = { normal: '#1e293b', hover: '#334155', pressed: '#0f172a', border: '#64748b', text: '#cbd5e1' };
    this.normalButton = new UIButton({
      id: 'kungfu-normal',
      bounds: titleNode('normal').bounds,
      label: titleNode('normal').text ?? '',
      font: { family: 'monospace', size: '8px', weight: 'bold' },
      colors: difficultyColors,
      onClick: () => this.chooseDifficulty(0),
    });
    this.hardButton = new UIButton({
      id: 'kungfu-hard',
      bounds: titleNode('hard').bounds,
      label: titleNode('hard').text ?? '',
      font: { family: 'monospace', size: '8px', weight: 'bold' },
      colors: difficultyColors,
      onClick: () => this.chooseDifficulty(1),
    });
  }

  private chooseDifficulty(level: 0 | 1): void {
    if (!this.game) return;
    this.game.setSelectedLevel(level);
    this.updateDifficultyButtons();
    this.game.UI.setFocus(this.startButton);
  }

  private updateDifficultyButtons(): void {
    const selected = this.game?.getSelectedLevel() ?? 0;
    for (const [button, level, name] of [[this.normalButton, 0, titleNode('normal').text ?? ''], [this.hardButton, 1, titleNode('hard').text ?? '']] as const) {
      const active = selected === level;
      button.label = active ? `>${name}` : name;
      button.colors.normal = active ? '#92400e' : '#1e293b';
      button.colors.hover = active ? '#b45309' : '#334155';
      button.colors.border = active ? '#fbbf24' : '#64748b';
      button.colors.text = active ? '#fef08a' : '#cbd5e1';
    }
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
    this.game.resetSceneInput();
    this.game.setSelectedLevel(0);
    this.updateDifficultyButtons();
    this.game.UI.add(this.normalButton);
    this.game.UI.add(this.hardButton);
    this.game.UI.add(this.startButton);
    this.game.UI.setFocus(this.startButton);
    this.game.onStatus?.('Title ready — Press A / Cross or Enter / Space to start.');
  }

  onExit(): void {
    if (!this.game) return;
    this.game.UI.remove(this.normalButton.id);
    this.game.UI.remove(this.hardButton.id);
    this.game.UI.remove(this.startButton.id);
  }

  onUpdate(_g: KungFuGame, dt: number): void {
    if (!this.game) return;
    this.blink += dt;
    const input = this.game.Input;
    const stick = input.getGamepadAxis(0, 0, 0.5);
    if (input.isActionJustPressed('left') || (stick < 0 && this.game.getSelectedLevel() !== 0)) this.chooseDifficulty(0);
    if (input.isActionJustPressed('right') || (stick > 0 && this.game.getSelectedLevel() !== 1)) this.chooseDifficulty(1);
    if (input.isActionJustPressed('start') || input.isActionJustPressed('confirm')) {
      void this.startRun();
    }
  }

  onDraw(): void {
    if (!this.game) return;
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    vp.clear();

    const titleFrame = this.game.Sprites.getSprite('title-managed/full');
    const bg = this.game.Sprites.getSource(titleFrame.source);
    if (bg) {
      const crop = titleFrame.spriteCoordinates;
      ctx.drawImage(bg, crop.x, crop.y, crop.width, crop.height, 0, 0, W, H);
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = 'bold 9px monospace';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`HI-SCORE  ${String(this.game.getHiScore()).padStart(6, '0')}`, W / 2, 133);
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'left';
    const difficulty = titleNode('difficulty');
    ctx.fillText(difficulty.text ?? '', difficulty.bounds.x, difficulty.bounds.y);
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
