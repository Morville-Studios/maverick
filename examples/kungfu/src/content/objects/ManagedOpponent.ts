import { GameElement, type ElementFactory } from '@morvillestudios/maverick';

export const createManagedOpponent: ElementFactory = (logger, config, state) => new ManagedOpponent(logger, config, state);

class ManagedOpponent extends GameElement {
  onUpdate(): void {}
  onDraw(game: import('@morvillestudios/maverick').Game): void {
    const pos = this.Config.pos ?? { x: 0, y: 0 };
    const size = this.Config.size ?? { width: 32, height: 32, scale: 1 };
    game.Viewport.drawRect(pos.x, pos.y, size.width, size.height, '#00d4ff');
  }
}
