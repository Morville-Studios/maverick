import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** A small playable movement sketch to replace with authored sprites and collision. */
export class StarterScene extends Scene {
  private x = 80;
  private y = 0;
  private velocityY = 0;

  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onEnter(game: Game): void {
    this.y = (game.Config.viewport?.height ?? 360) - 58;
  }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    const width = game.Config.viewport?.width ?? 640;
    const ground = (game.Config.viewport?.height ?? 360) - 58;
    const direction = Number(game.Input.isActionPressed('right')) - Number(game.Input.isActionPressed('left'));
    this.x = Math.max(12, Math.min(width - 36, this.x + direction * 180 * dt));
    if (this.y >= ground && game.Input.isActionJustPressed('jump')) this.velocityY = -340;
    this.velocityY += 900 * dt;
    this.y = Math.min(ground, this.y + this.velocityY * dt);
    if (this.y === ground) this.velocityY = 0;
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    const width = game.Config.viewport?.width ?? 640;
    const height = game.Config.viewport?.height ?? 360;
    game.Viewport.drawRect(0, height - 32, width, 32, '#164e63');
    game.Viewport.drawRect(this.x, this.y, 24, 26, '#fbbf24');
    game.Viewport.drawText('Platformer • move and jump', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
  }
}
