import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** A movable actor on a flat 2D field, ready for maps, sprites and rules. */
export class StarterScene extends Scene {
  private x = 80;
  private y = 80;

  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    const dx = Number(game.Input.isActionPressed('right')) - Number(game.Input.isActionPressed('left'));
    const dy = Number(game.Input.isActionPressed('down')) - Number(game.Input.isActionPressed('up'));
    const scale = dx && dy ? Math.SQRT1_2 : 1;
    this.x = Math.max(12, Math.min((game.Config.viewport?.width ?? 640) - 24, this.x + dx * scale * 180 * dt));
    this.y = Math.max(48, Math.min((game.Config.viewport?.height ?? 360) - 24, this.y + dy * scale * 180 * dt));
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    const width = game.Config.viewport?.width ?? 640;
    const height = game.Config.viewport?.height ?? 360;
    for (let x = 0; x < width; x += 48) game.Viewport.drawLine(x, 44, x, height, '#1e3a4a');
    for (let y = 44; y < height; y += 48) game.Viewport.drawLine(0, y, width, y, '#1e3a4a');
    game.Viewport.drawCircle(this.x, this.y, 13, '#38bdf8');
    game.Viewport.drawText('Top-down • move in four directions', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
  }
}
