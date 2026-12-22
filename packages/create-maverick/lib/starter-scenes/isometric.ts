import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** Small management sketch on a real indexed, editable isometric map. */
export class StarterScene extends Scene {
  private col = 2;
  private row = 2;
  private moving = false;
  private supplies = 0;

  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onEnter(): void { this.moving = false; }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    if (!this.moving) {
      const dc = Number(game.Input.isActionPressed('right')) - Number(game.Input.isActionPressed('left'));
      const dr = Number(game.Input.isActionPressed('down')) - Number(game.Input.isActionPressed('up'));
      if ((dc || dr) && this.isCellTraversable(this.col + dc, this.row + dr)) {
        this.col += dc; this.row += dr;
        this.moving = true;
        this.Timers.after(0.16, () => { this.moving = false; });
      }
    }
    if (this.col === 3 && this.row === 3 && game.Input.isActionJustPressed('confirm')) this.supplies++;
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt); // Scene draws the managed map attached by generated registration.
    const map = this.Map;
    if (map) {
      const store = map.groundAnchor(3, 3);
      game.Viewport.drawCircle(store.x, store.y - 6, 7, '#facc15');
      const actor = map.groundAnchor(this.col, this.row);
      game.Viewport.drawCircle(actor.x, actor.y - 11, 10, '#38bdf8');
    }
    game.Viewport.drawText('Isometric • move to the gold marker and press Enter', { x: 12, y: 26 },
      { family: 'sans-serif', size: '16px', color: '#ffffff' });
    game.Viewport.drawText(`Supplies: ${this.supplies}`, { x: 12, y: 48 },
      { family: 'sans-serif', size: '16px', color: '#facc15' });
  }
}
