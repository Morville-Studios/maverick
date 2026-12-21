import { GameElement, KinematicBody, CollisionBox } from '../../../maverick.esm.js';

/** Scene-owned performer; stages keep their distinct movement rules. */
export class CircusPlayer extends GameElement {
  constructor(gameOrLogger, x, y, height, gravityY) {
    const logger = gameOrLogger && typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger ? gameOrLogger.Logger : gameOrLogger;
    super(logger, { name: 'charlie', pos: { x, y } });
    this.body = new KinematicBody({ gravityY });
    this.Config.collisions.Active = true;
    this.Config.collisions.addBox(new CollisionBox(this, {
      xOffset: 0, yOffset: 0, width: 24, height, color: '#0f0',
    }));
    this.onFloor = true;
    this.timer = 0;
    this.hurtHandled = false;
    this.clearedOnce = false;
  }

  get vx() { return this.body.vx; }
  set vx(value) { this.body.vx = value; }
  get vy() { return this.body.vy; }
  set vy(value) { this.body.vy = value; }
  get x() { return this.Config.pos.x; }
  set x(value) { this.Config.pos.x = value; }
  get y() { return this.Config.pos.y; }
  set y(value) { this.Config.pos.y = value; }

  onUpdate(_game, dt) { this.updateFlash(dt); }
  onDraw(game) { game.Viewport.drawElement(this); }
}
