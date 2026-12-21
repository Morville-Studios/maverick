import { createManagedLighting, Lighting2D, Scene, type Game, type GameLog } from '@morvillestudios/maverick';
import type { MyGame } from '../../game/MyGame';

/** Connected isometric locations share game rules while retaining indexed maps. */
export class StarterScene extends Scene {
  private elapsed = 0;
  private readonly touches = new Set<number>();
  private lights = new Lighting2D({ ambientAlpha: 0.65 });
  constructor(logger: GameLog, id = 'starter') { super(logger, { id }); }
  onEnter(game: Game): void {
    this.elapsed = 0;
    const world = (game as MyGame).world;
    world.state.map = this.Id as 'starter' | 'market';
    this.lights = createManagedLighting(this.Config.metadata?.maverickLighting);
    (game as MyGame).showHud();
  }
  onExit(game: Game): void { (game as MyGame).closeScreens(); this.lights.clear(); this.touches.clear(); }
  selectPoint(game: MyGame, x: number, y: number): void {
    if (!this.Map || game.UI.HasModal) return;
    const cell = this.Map.worldToTile(x, y);
    game.world.navigate(cell);
  }
  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    const owner = game as MyGame, world = owner.world;
    if (!game.UI.HasModal) {
      const active = game.Input.ActiveTouches;
      for (const touch of active) if (!this.touches.has(touch.id)) { this.touches.add(touch.id); this.selectPoint(owner, touch.x, touch.y); }
      for (const id of Array.from(this.touches)) if (!active.some(touch => touch.id === id)) this.touches.delete(id);
      this.elapsed += dt;
      const dx = Number(game.Input.isActionPressed('right')) - Number(game.Input.isActionPressed('left'));
      const dy = Number(game.Input.isActionPressed('down')) - Number(game.Input.isActionPressed('up'));
      while (this.elapsed >= 0.16) {
        this.elapsed -= 0.16;
        world.step(dx, dx ? 0 : dy);
      }
      if (game.Input.isActionJustPressed('confirm')) world.interact();
    }
    owner.refreshHud();
  }
  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    const world = (game as MyGame).world;
    if (this.Map) {
      if (this.Elements.has('store')) {
        const placement = this.Elements.get('store').Config.gridPlacement;
        if (placement) {
          const store = this.Map.groundAnchor(placement.col, placement.row);
          game.Viewport.drawCircle(store.x, store.y - 6, 7, '#facc15');
        }
      }
      for (const { x, y } of world.route) {
        const point = this.Map.groundAnchor(x, y);
        game.Viewport.drawCircle(point.x, point.y, 3, '#e0f2fe');
      }
      const actor = this.Map.groundAnchor(world.state.col, world.state.row); game.Viewport.drawCircle(actor.x, actor.y - 11, 10, '#38bdf8');
    }
    if (world.state.night) this.lights.draw(game.Viewport);
  }
}
