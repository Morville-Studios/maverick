import { GOAL_X, GRAVITY, W } from '../systems/constants.js';
import { KinematicBody, BoxCollider2D, boundsOverlap2D } from '../../../maverick.esm.js';
import { BaseStageScene } from '../systems/BaseStageScene.js';
import stageLayout from './stage2.scene.json' with { type: 'json' };

const MONKEY_SPAWN = stageLayout.elements.find((item) => item.state.kind === 'monkey-spawn');
if (!MONKEY_SPAWN) throw new Error('Managed Stage 2 is missing its monkey spawn.');

export class Stage2TightropeScene extends BaseStageScene {
  constructor(game) {
    super(game, {
      id: 'stage2',
      stageNum: 2,
      bgmKey: 'bgm_stage2',
      title: 'Stage 2: Tightrope — Leap over the Monkeys!',
      grassY: 196,
      groundY: 132,
      playerH: 24,
    });
    this.monkey = new BoxCollider2D(this.Logger, 'monkey', {x: 0, y: 0, width: 24, height: 22});
    this.monkeyBody = new KinematicBody({ gravityY: GRAVITY * 0.75 });
  }

  setupAnimations(anim) {
    anim.addClip({ id: 'run', frames: ['walk_0', 'walk_1'], fps: 7, loop: true });
    anim.addClip({ id: 'jump', frames: ['walk_2'], fps: 1, loop: false });
    anim.addClip({ id: 'hurt', frames: ['walk_3'], fps: 1, loop: false });
  }

  onActiveUpdate(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.player.x < GOAL_X - 180) {
      this.spawnTimer = MONKEY_SPAWN.state.interval;
      const o = this.obsPool.acquire();
      if (o) {
        this.spawnCount += 1;
        const pattern = this.spawnCount % 3;
        o.x = this.cam.x + W / 2 + MONKEY_SPAWN.pos.x;
        o.y = MONKEY_SPAWN.pos.y;
        o.vx = -65;
        o.vy = 0;
        o.kind = 'monkey';
        o.variant = 'blue';
        o.scored = false;
        o.jumpCd = 0.8;

        if (pattern === 1) {
          const o2 = this.obsPool.acquire();
          if (o2) {
            o2.x = o.x + MONKEY_SPAWN.state.spacing;
            o2.y = MONKEY_SPAWN.pos.y;
            o2.vx = -65;
            o2.vy = 0;
            o2.kind = 'monkey';
            o2.variant = 'blue';
            o2.scored = false;
            o2.jumpCd = 0;
          }
        } else if (pattern === 2) {
          const pink = this.obsPool.acquire();
          if (pink) {
            pink.x = o.x - MONKEY_SPAWN.state.spacing;
            pink.y = MONKEY_SPAWN.pos.y;
            pink.vx = -82;
            pink.vy = -225;
            pink.kind = 'monkey';
            pink.variant = 'pink';
            pink.scored = false;
            pink.jumpCd = 1.1;
          }
        }
      }
    }
  }

  onObstacleUpdate(o, dt, px1, py1, px2, py2) {
    if (o.kind !== 'monkey') return;
    if (o.variant === 'pink') {
      o.jumpCd -= dt;
      // Pooled obstacles already move horizontally in BaseStageScene.
      this.monkey.Config.pos = o;
      this.monkeyBody.vy = o.vy;
      const contact = this.monkeyBody.step(this.monkey, this.floor, dt, this.physics);
      o.vy = this.monkeyBody.vy;
      if (contact.onFloor) {
        let blueAhead = false;
        this.obsPool.forEachActive((other) => {
          if (other !== o && other.kind === 'monkey' && other.variant === 'blue' && other.x < o.x && o.x - other.x < 34) {
            blueAhead = true;
          }
        });
        if (blueAhead || o.jumpCd <= 0) {
          o.vy = -225;
          o.jumpCd = 1.25;
        }
      }
    }

    if (boundsOverlap2D(px1, py1, px2, py2, o.x + 5, o.y + 4, o.x + 19, o.y + 20, 'strict')) {
      this.fsm.setState('hurt');
    } else if (!o.scored && px1 > o.x + 20) {
      o.scored = true;
      this.game.addScore(o.variant === 'pink' ? 300 : 150);
      this.game.Sounds.playSpatial('score', { x: o.x, y: 0 }, { x: this.player.x, y: 0 }, { maxDistance: 300 }).catch(() => {});
    }
  }

  onDrawStageWorld() {
    this.game.Viewport.drawRect(0, this.groundY, GOAL_X + 180, 2, '#f8fafc');
  }

  onDrawObstacle(ctx, o) {
    if (o.kind !== 'monkey') return;
    const monkeyFrame = Math.floor(this.flameClock * 8) % 3;
    const mImg = this.game.Sprites.getSource(o.variant === 'pink' ? 'monkeyPink' : 'monkey');
    if (mImg) this.drawFrame(ctx, mImg, monkeyFrame * 24, 0, 24, 24, o.x, o.y, 24, 24);
  }

  onDrawPlayer(_ctx, p) {
    p.Config.sprite = this.anim.CurrentFrame || 'walk_0';
    p.onDraw(this.game);
  }
}
