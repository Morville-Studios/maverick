import { GOAL_X, GRAVITY, W } from '../systems/constants.js';
import { BaseStageScene } from '../systems/BaseStageScene.js';
import stageLayout from './stage3.scene.json' with { type: 'json' };

const START_BALL = stageLayout.elements.find((item) => item.name === 'start-ball');
if (!START_BALL) throw new Error('Managed Stage 3 is missing its start ball.');

export class Stage3BallScene extends BaseStageScene {
  constructor(game) {
    super(game, {
      id: 'stage3',
      stageNum: 3,
      bgmKey: 'bgm_stage2',
      title: 'Stage 3: Ball Balancing — Jump from ball to ball!',
      grassY: 172,
      groundY: 204,
      playerH: 24,
    });
    this.ridingBall = null;
  }

  setupAnimations(anim) {
    anim.addClip({ id: 'run', frames: ['walk_0', 'walk_1'], fps: 7, loop: true });
    anim.addClip({ id: 'jump', frames: ['walk_2'], fps: 1, loop: false });
    anim.addClip({ id: 'hurt', frames: ['walk_3'], fps: 1, loop: false });
  }

  getProtectedObstacle() {
    return this.ridingBall;
  }

  onStageEnter(p) {
    this.ridingBall = null;
    const startBall = this.obsPool.acquire();
    if (startBall) {
      startBall.x = START_BALL.pos.x;
      startBall.y = START_BALL.pos.y;
      startBall.vx = START_BALL.state.vx;
      startBall.kind = 'ball';
      startBall.scored = true;
      this.ridingBall = startBall;
      p.y = startBall.y - 22;
    }
    stageLayout.elements.filter((item) => item.name !== 'start-ball' && item.state.kind === 'ball').forEach(({ pos, state }) => {
      const b = this.obsPool.acquire();
      if (b) {
        b.x = pos.x;
        b.y = pos.y;
        b.vx = state.vx;
        b.kind = 'ball';
        b.scored = state.scored;
      }
    });
  }

  onRespawn(p) {
    let safeBall = null;
    this.obsPool.forEachActive((o) => {
      if (!safeBall && o.kind === 'ball' && o.x >= p.x - 10) safeBall = o;
    });
    if (!safeBall) {
      safeBall = this.obsPool.acquire();
      if (safeBall) {
        safeBall.x = p.x;
        safeBall.y = this.groundY - 24;
        safeBall.vx = -36;
        safeBall.kind = 'ball';
        safeBall.scored = true;
      }
    }
    this.ridingBall = safeBall;
    p.y = safeBall ? safeBall.y - 22 : this.groundY - 46;
  }

  handleRunUpdate(dt, p) {
    const left = this.game.Input.isActionPressed('left');
    const right = this.game.Input.isActionPressed('right');
    if (this.ridingBall) {
      this.ridingBall.x += (right ? 65 : left ? -45 : 0) * dt;
      p.x = Math.max(16, Math.min(GOAL_X + 80, this.ridingBall.x));
      p.y = this.ridingBall.y - 22;
    }
    if (this.game.Input.isActionJustPressed('jump') && p.onFloor) {
      if (this.ridingBall) this.ridingBall.vx = -95;
      this.ridingBall = null;
      p.vy = -225;
      p.vx = right ? 78 : left ? -45 : 0;
      p.onFloor = false;
      this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
      this.fsm.setState('jump');
    }
  }

  handleJumpUpdate(dt, p) {
    const left = this.game.Input.isActionPressed('left');
    const right = this.game.Input.isActionPressed('right');
    p.vx = right ? 78 : left ? -45 : p.vx * 0.92;
    p.x = Math.max(16, Math.min(GOAL_X + 16, p.x + p.vx * dt));
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;

    if (p.vy >= 0 && p.x + 22 > GOAL_X && p.x + 4 < GOAL_X + 32 && p.y + 24 >= this.groundY - 26 && p.y + 24 <= this.groundY - 12) {
      p.vy = 0;
      p.onFloor = true;
      this.fsm.setState('clear');
      return;
    }

    if (p.vy >= 0) {
      let landedBall = null;
      this.obsPool.forEachActive((o) => {
        if (!landedBall && o.kind === 'ball' && Math.abs((p.x + 12) - (o.x + 12)) < 16 && p.y + 22 >= o.y && p.y + 22 <= o.y + 14) {
          landedBall = o;
        }
      });
      if (landedBall) {
        this.ridingBall = landedBall;
        p.y = landedBall.y - 22;
        p.vy = 0;
        p.onFloor = true;
        if (!landedBall.scored) {
          landedBall.scored = true;
          this.game.addScore(150);
          this.game.Sounds.play('score', { bus: 'sfx', volume: 0.65 }).catch(() => {});
        }
        this.fsm.setState('run');
        return;
      }
    }

    if (p.y + 22 >= this.groundY) {
      this.fsm.setState('hurt');
    }
  }

  onActiveUpdate(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.player.x < GOAL_X - 180) {
      this.spawnTimer = 1.5;
      const o = this.obsPool.acquire();
      if (o) {
        let bx = this.cam.x + W / 2 + 24;
        this.obsPool.forEachActive((other) => {
          if (other !== o && other.kind === 'ball' && Math.abs(other.x - bx) < 56) {
            bx = Math.max(bx, other.x + 64);
          }
        });
        o.x = bx;
        o.y = this.groundY - 24;
        o.vx = -44;
        o.kind = 'ball';
        o.scored = false;
      }
    }
  }

  onObstacleUpdate(o, _dt, px1, _py1, px2, py2) {
    if (o.kind !== 'ball') return;
    if (o !== this.ridingBall) {
      this.obsPool.forEachActive((other) => {
        if (other !== o && other !== this.ridingBall && other.kind === 'ball' && Math.abs(o.x - other.x) < 26) {
          if (o.x <= other.x) {
            o.x = other.x - 26;
            if (o.vx > other.vx) o.vx = other.vx;
          } else {
            o.x = other.x + 26;
            if (o.vx < other.vx) o.vx = other.vx;
          }
        }
      });
    }
    if (this.ridingBall && o !== this.ridingBall && Math.abs(o.x - this.ridingBall.x) < 20) {
      this.ridingBall.vx = -65;
      o.vx = 65;
      this.ridingBall = null;
      this.fsm.setState('hurt');
    } else if (!this.ridingBall && this.fsm.Current === 'run' && px2 > o.x + 4 && px1 < o.x + 20 && py2 > o.y) {
      this.fsm.setState('hurt');
    }
  }

  onDrawObstacle(ctx, o) {
    if (o.kind !== 'ball') return;
    const ballImg = this.game.Sprites.getSource('ball');
    const ballFrame = Math.floor(this.flameClock * 10) % 4;
    if (ballImg) this.drawFrame(ctx, ballImg, ballFrame * 24, 0, 24, 24, o.x, o.y, 24, 24);
  }

  onDrawPlayer(_ctx, p) {
    p.Config.sprite = this.anim.CurrentFrame || 'walk_0';
    p.onDraw(this.game);
  }
}
