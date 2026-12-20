import { GameElement, type ElementFactory } from '@morvillestudios/maverick';

export const createMarker: ElementFactory = (logger, config, state) => new Marker(logger, config, state);

class Marker extends GameElement {
  onUpdate(): void {}
  onDraw(game: import('@morvillestudios/maverick').Game): void {
    const pos = this.Config.pos ?? { x: 0, y: 0 };
    game.Viewport.drawCircle(pos.x, pos.y, (this.Config.size?.width ?? 36) / 2, '#00d4ff');
  }
}
