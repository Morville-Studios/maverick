import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';

export class StarterScene extends Scene {
  private elapsed = 0;

  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onEnter(game: Game): void {
    if (!game.Sprites.sources.marker) {
      game.Sprites.addSource('marker', new URL('../spritesheets/marker.png', import.meta.url).href);
    }
  }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    this.elapsed += dt;
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    game.Viewport.drawCircle(320 + Math.cos(this.elapsed * 2) * 120, 180, 18, '#00d4ff');
    game.Viewport.drawText('Maverick starter', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
  }
}
