import { Scene, type Game, type GameLog } from '@morvillestudios/maverick';
import type { MyGame } from '../../game/MyGame';

export class TitleScene extends Scene {
  constructor(logger: GameLog) { super(logger, { id: 'title' }); }
  onEnter(game: Game): void { (game as MyGame).showTitle(); }
  onExit(game: Game): void { (game as MyGame).closeScreens(); }
  onUpdate(game: Game, dt: number): void { super.onUpdate(game, dt); if (!game.UI.HasModal && game.Input.isActionJustPressed('confirm')) { (game as MyGame).world.travel('starter'); game.Scenes.switchTo('starter', game); } }
}
