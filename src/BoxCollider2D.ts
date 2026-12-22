import { WorldRect } from './Camera2D';
import type { GameLog } from './GameLog';
import { CollisionBox, type CollisionBoxConfig } from './CollisionBox';
import { GameElement } from './GameElement';

/** Invisible, active box for scripted actors and level geometry in logical pixels. */
export class BoxCollider2D extends GameElement {
  constructor(logger: GameLog, name: string, rect: WorldRect, options: Partial<Omit<CollisionBoxConfig, 'width' | 'height'>> = {}) {
    super(logger, { name, pos: { x: rect.x, y: rect.y } });
    const boxes = this.Config.collisions!;
    boxes.Active = true;
    boxes.addBox(new CollisionBox(this, { xOffset: 0, yOffset: 0, color: '#0f0', ...options,
      width: rect.width, height: rect.height }));
  }
  /** Four solid walls bordering the inside of a playable rectangle. */
  static walls(logger: GameLog, { x, y, width, height }: WorldRect): BoxCollider2D[] {
    return [
      new BoxCollider2D(logger, 'left', { x: x - 1, y, width: 1, height }),
      new BoxCollider2D(logger, 'right', { x: x + width, y, width: 1, height }),
      new BoxCollider2D(logger, 'top', { x, y: y - 1, width, height: 1 }),
      new BoxCollider2D(logger, 'bottom', { x, y: y + height, width, height: 1 }),
    ];
  }
  onUpdate() {}
  onDraw() {}
}
