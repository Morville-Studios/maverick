import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** Empty managed scene. Add objects and rules through the managed project index. */
export class StarterScene extends Scene {
  constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    game.Viewport.drawText('Blank Maverick scene', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
  }
}
