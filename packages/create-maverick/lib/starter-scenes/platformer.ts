import { BoxCollider2D, CollisionSystem, KinematicBody, Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** A small playable movement sketch to replace with authored sprites and collision. */
export class StarterScene extends Scene {
  private player!: BoxCollider2D;
  private walls!: BoxCollider2D[];
  private body = new KinematicBody({ gravityY: 900 });
  private collisions = new CollisionSystem();
  private grounded = true;

  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onEnter(game: Game): void {
    const { width = 640, height = 360 } = game.Config.viewport ?? {};
    this.player = new BoxCollider2D(this.Logger, 'player', { x: 80, y: height - 58, width: 24, height: 26 });
    this.walls = BoxCollider2D.walls(this.Logger, { x: 12, y: -128, width: width - 24, height: height + 96 });
    this.grounded = true;
    this.body.vy = 0;
  }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    const direction = Number(game.Input.isActionPressed('right')) - Number(game.Input.isActionPressed('left'));
    this.body.vx = direction * 180;
    if (this.grounded && game.Input.isActionJustPressed('jump')) this.body.vy = -340;
    this.grounded = this.body.step(this.player, this.walls, dt, this.collisions).onFloor;
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    const { x, y } = this.player.Config.pos!;
    const width = game.Config.viewport?.width ?? 640;
    const height = game.Config.viewport?.height ?? 360;
    game.Viewport.drawRect(0, height - 32, width, 32, '#164e63');
    game.Viewport.drawRect(x, y, 24, 26, '#fbbf24');
    game.Viewport.drawText('Platformer • move and jump', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
  }
}
