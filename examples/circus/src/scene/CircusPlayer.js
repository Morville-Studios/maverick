import { GameElement } from '../../maverick.esm.js';

/** Scene-owned performer; stages keep their distinct movement rules. */
export class CircusPlayer extends GameElement {
  constructor(game, x, y) {
    super(game.Logger, { name: 'charlie', pos: { x, y } });
    this.vx = 0;
    this.vy = 0;
    this.onFloor = true;
    this.timer = 0;
    this.hurtHandled = false;
    this.clearedOnce = false;
  }

  get x() { return this.Config.pos.x; }
  set x(value) { this.Config.pos.x = value; }
  get y() { return this.Config.pos.y; }
  set y(value) { this.Config.pos.y = value; }

  onUpdate(_game, dt) { this.updateFlash(dt); }
  onDraw(game) { game.Viewport.drawElement(this); }
}
