import { GameElement, type Game, type GameLog } from '@morvillestudios/maverick';
import { FIGHTER_SCALE } from '../systems/constants.js';

export class ProjectileElement extends GameElement {
  visible = false;

  constructor(logger: GameLog, name = 'projectile') {
    super(logger, {
      name,
      sprite: 'proj_fire',
      pos: { x: 0, y: 0 },
      size: { width: 24 * FIGHTER_SCALE, height: 24 * FIGHTER_SCALE, scale: 1 },
    });
  }

  get x(): number { return this.Config.pos!.x; }
  set x(value: number) { this.Config.pos!.x = value; }

  get y(): number { return this.Config.pos!.y; }
  set y(value: number) { this.Config.pos!.y = value; }

  get spriteId(): string { return this.Config.sprite ?? ''; }
  set spriteId(value: string) { this.Config.sprite = value; }

  get flipX(): boolean { return Boolean(this.Config.flipX); }
  set flipX(value: boolean) { this.Config.flipX = value; }

  onUpdate(_game: Game, dt: number): void {
    this.updateFlash(dt);
  }

  onDraw(game: Game, _dt: number): void {
    if (!this.visible) return;
    game.Viewport.drawElement(this);
  }
}
