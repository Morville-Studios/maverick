import { BoxCollider2D, CollisionSystem, KinematicBody, Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** A movable actor on a flat 2D field, ready for maps, sprites and rules. */
export class StarterScene extends Scene {
  private player!: BoxCollider2D;
  private walls!: BoxCollider2D[];
  private body = new KinematicBody();
  private collisions = new CollisionSystem();

  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onEnter(game: Game): void {
    const { width = 640, height = 360 } = game.Config.viewport ?? {};
    this.player = new BoxCollider2D(this.Logger, 'player', { x: 80, y: 80, width: 24, height: 24 }, { xOffset: -12, yOffset: -12 });
    this.walls = BoxCollider2D.walls(this.Logger, { x: 0, y: 36, width: width - 12, height: height - 48 });
  }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    const dx = Number(game.Input.isActionPressed('right')) - Number(game.Input.isActionPressed('left'));
    const dy = Number(game.Input.isActionPressed('down')) - Number(game.Input.isActionPressed('up'));
    const scale = dx && dy ? Math.SQRT1_2 : 1;
    this.body.stepTopDown(this.player, this.walls, dt, dx * scale * 180, dy * scale * 180, this.collisions);
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    const { x, y } = this.player.Config.pos!;
    const width = game.Config.viewport?.width ?? 640;
    const height = game.Config.viewport?.height ?? 360;
    for (let x = 0; x < width; x += 48) game.Viewport.drawLine(x, 44, x, height, '#1e3a4a');
    for (let y = 44; y < height; y += 48) game.Viewport.drawLine(0, y, width, y, '#1e3a4a');
    game.Viewport.drawCircle(x, y, 13, '#38bdf8');
    game.Viewport.drawText('Top-down • move in four directions', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
  }
}
