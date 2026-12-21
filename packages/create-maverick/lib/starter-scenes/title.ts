import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';

/** Optional startup scene. Press Enter, Space, or the gamepad south button. */
export class TitleScene extends Scene {
  constructor(logger: GameLog) { super(logger, { id: 'title' }); }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    if (game.Input.isActionJustPressed('confirm')) {
      const scenes = game.Scenes as typeof game.Scenes & {loadTo?(id: string, game: Game): unknown};
      if (scenes.loadTo) scenes.loadTo('starter', game);
      else scenes.switchTo('starter', game);
    }
  }

  onDraw(game: Game, dt: number): void {
    super.onDraw(game, dt);
    const width = game.Config.viewport?.width ?? 640, height = game.Config.viewport?.height ?? 360;
    game.Viewport.drawText('Your Maverick Game', { x: Math.max(20, width / 2 - 130), y: height / 2 - 20 },
      { family: 'sans-serif', size: '28px', color: '#ffffff' });
    game.Viewport.drawText('Press Enter or gamepad A to play', { x: Math.max(20, width / 2 - 130), y: height / 2 + 18 },
      { family: 'sans-serif', size: '16px', color: '#67e8f9' });
  }
}
