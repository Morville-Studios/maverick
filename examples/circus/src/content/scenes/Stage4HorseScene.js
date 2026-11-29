import { GOAL_X, GRAVITY } from '../systems/constants.js';
import { BaseStageScene } from '../systems/BaseStageScene.js';

export class Stage4HorseScene extends BaseStageScene {
  constructor(game) {
    super(game, {
      id: 'stage4',
      stageNum: 4,
      bgmKey: 'bgm',
      title: 'Stage 4: Horse Vaulting — Jump off the horse & bounce on trampolines!',
      grassY: 172,
      groundY: 204,
      playerH: 32,
    });
    this.horse = { x: 40, y: this.groundY - 32, vx: 105 };
    this.ridingHorse = true;
    this.bounceChain = 0;
  }

  setupAnimations(anim) {
    anim.addClip({ id: 'run', frames: ['horse_0', 'horse_1', 'horse_2'], fps: 10, loop: true });
    anim.addClip({ id: 'jump', frames: ['horse_2'], fps: 1, loop: false });
    anim.addClip({ id: 'hurt', frames: ['horse_3'], fps: 1, loop: false });
  }

  getPlayerHitbox(p) {
    if (!this.ridingHorse) {
      return { px1: p.x + 6, py1: p.y + 4, px2: p.x + 18, py2: p.y + 22 };
    }
    return { px1: p.x + 5, py1: p.y + 4, px2: p.x + 27, py2: p.y + 30 };
  }

  onStageEnter() {
    this.horse.x = 40;
    this.horse.y = this.groundY - 32;
    this.horse.vx = 105;
    this.ridingHorse = true;
    this.bounceChain = 0;

    [
      { x: 240, y: this.groundY - 48, w: 32 },
      { x: 460, y: this.groundY - 48, w: 32 },
      { x: 545, y: this.groundY - 48, w: 32 },
      { x: 760, y: this.groundY - 62, w: 64 },
      { x: 980, y: this.groundY - 48, w: 64 },
      { x: 1180, y: this.groundY - 48, w: 32 },
      { x: 1265, y: this.groundY - 62, w: 32 },
      { x: 1460, y: this.groundY - 48, w: 64 },
      { x: 1700, y: this.groundY - 48, w: 32 },
      { x: 1785, y: this.groundY - 48, w: 32 },
      { x: 2020, y: this.groundY - 62, w: 64 },
      { x: 2260, y: this.groundY - 48, w: 64 },
      { x: 2480, y: this.groundY - 48, w: 32 },
      { x: 2565, y: this.groundY - 62, w: 32 },
      { x: 2780, y: this.groundY - 48, w: 64 },
      { x: 2980, y: this.groundY - 48, w: 32 },
    ].forEach((cfg) => {
      const sb = this.obsPool.acquire();
      if (sb) {
        sb.x = cfg.x;
        sb.y = cfg.y;
        sb.w = cfg.w;
        sb.vx = 0;
        sb.kind = 'spring';
        sb.scored = false;
      }
    });
  }

  onHurtEnter() {
    this.ridingHorse = false;
  }

  onHurtUpdate(dt) {
    if (!this.ridingHorse) {
      this.horse.x += this.horse.vx * dt;
    }
  }

  onRespawn(p) {
    this.horse.x = p.x;
    this.horse.y = this.groundY - 32;
    this.horse.vx = 105;
    this.ridingHorse = true;
    this.bounceChain = 0;
    p.x = this.horse.x + 4;
    p.y = this.horse.y;
  }

  onClearUpdate(dt) {
    this.horse.x += this.horse.vx * dt;
  }

  handleRunUpdate(dt, p) {
    const left = this.game.Input.isActionPressed('left');
    const right = this.game.Input.isActionPressed('right');
    if (right) this.horse.vx = Math.min(185, this.horse.vx + 110 * dt);
    else if (left) this.horse.vx = Math.max(60, this.horse.vx - 130 * dt);
    this.horse.x = Math.min(GOAL_X + 120, this.horse.x + this.horse.vx * dt);
    p.x = this.horse.x + 4;
    p.y = this.horse.y;

    if (this.game.Input.isActionJustPressed('jump') && p.onFloor) {
      this.ridingHorse = false;
      p.vy = -268;
      p.vx = this.horse.vx;
      p.onFloor = false;
      this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
      this.fsm.setState('jump');
    }
  }

  handleJumpUpdate(dt, p) {
    const left = this.game.Input.isActionPressed('left');
    const right = this.game.Input.isActionPressed('right');
    if (right) this.horse.vx = Math.min(185, this.horse.vx + 110 * dt);
    else if (left) this.horse.vx = Math.max(60, this.horse.vx - 130 * dt);
    this.horse.x = Math.min(GOAL_X + 120, this.horse.x + this.horse.vx * dt);
    p.vx = this.horse.vx;
    p.x = Math.max(16, Math.min(GOAL_X + 16, p.x + p.vx * dt));
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;

    if (p.vy >= 0 && p.x + 22 > GOAL_X && p.x + 4 < GOAL_X + 32 && p.y + 32 >= this.groundY - 26 && p.y + 32 <= this.groundY - 12) {
      p.vy = 0;
      p.onFloor = true;
      this.fsm.setState('clear');
      return;
    }

    if (p.vy >= 0) {
      let bounced = false;
      this.obsPool.forEachActive((o) => {
        const sw = o.w || 32;
        if (!bounced && o.kind === 'spring' && p.x + 18 > o.x && p.x + 6 < o.x + sw && p.y + 24 >= o.y - 5 && p.y + 24 <= o.y + 8) {
          bounced = true;
          p.vy = -265;
          this.bounceChain += 1;
          const pts = this.bounceChain === 1 ? 100 : this.bounceChain === 2 ? 300 : 500;
          this.game.addScore(pts);
          this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
          if (this.bounceChain >= 2) {
            this.game.Sounds.play('score', { bus: 'sfx', volume: 0.65 }).catch(() => {});
          }
        }
      });
      if (bounced) return;

      if (Math.abs((p.x + 12) - (this.horse.x + 20)) < 18 && p.y + 24 >= this.horse.y - 2 && p.y + 24 <= this.horse.y + 18) {
        this.ridingHorse = true;
        this.bounceChain = 0;
        p.onFloor = true;
        p.x = this.horse.x + 4;
        p.y = this.horse.y;
        p.vy = 0;
        this.fsm.setState('run');
        return;
      }
    }

    if (p.y + 24 >= this.groundY) {
      this.fsm.setState('hurt');
    }
  }

  onObstacleUpdate(o, _dt, px1, py1, px2, py2) {
    if (o.kind !== 'spring') return;
    const sw = o.w || 32;
    if (this.ridingHorse) {
      const cx1 = this.horse.x + 8;
      const cx2 = this.horse.x + 24;
      const cy1 = this.horse.y - 16;
      const cy2 = this.horse.y + 8;
      if (cx2 > o.x + 2 && cx1 < o.x + sw - 2 && cy1 < o.y + 12 && cy2 > o.y - 4) {
        this.fsm.setState('hurt');
      }
    } else if (px2 > o.x + 3 && px1 < o.x + sw - 3 && py1 < o.y + 11 && py2 > o.y + 8) {
      this.fsm.setState('hurt');
    }
  }

  onDrawObstacle(ctx, o) {
    if (o.kind !== 'spring') return;
    const springImg = this.game.Sprites.getSource('spring');
    const sw = o.w || 32;
    if (springImg) {
      if (sw >= 64) {
        this.drawFrame(ctx, springImg, 0, 0, 16, 16, o.x, o.y - 4, 16, 16);
        this.drawFrame(ctx, springImg, 8, 0, 16, 16, o.x + 16, o.y - 4, 16, 16);
        this.drawFrame(ctx, springImg, 8, 0, 16, 16, o.x + 32, o.y - 4, 16, 16);
        this.drawFrame(ctx, springImg, 16, 0, 16, 16, o.x + 48, o.y - 4, 16, 16);
      } else {
        this.drawFrame(ctx, springImg, 0, 0, 16, 16, o.x, o.y - 4, 16, 16);
        this.drawFrame(ctx, springImg, 16, 0, 16, 16, o.x + 16, o.y - 4, 16, 16);
      }
    }
  }

  onDrawBeforePlayer(ctx) {
    if (this.fsm.Current !== 'clear' && !this.ridingHorse) {
      const hoImg = this.game.Sprites.getSource('horseOnly');
      const hf = Math.floor(this.flameClock * 10) % 3;
      if (hoImg) this.drawFrame(ctx, hoImg, hf * 48, 0, 48, 36, this.horse.x - 4, this.horse.y - 4, 48, 36);
    }
  }

  onClearDraw(ctx) {
    const hoImg = this.game.Sprites.getSource('horseOnly');
    const hf = Math.floor(this.flameClock * 10) % 3;
    if (hoImg) this.drawFrame(ctx, hoImg, hf * 48, 0, 48, 36, this.horse.x - 4, this.horse.y - 4, 48, 36);
  }

  onDrawPlayer(_ctx, p) {
    if (this.ridingHorse) {
      p.Config.sprite = this.anim.CurrentFrame || 'horse_0';
    } else {
      p.Config.sprite = this.fsm.Current === 'hurt' ? 'walk_3' : 'walk_2';
    }
    p.onDraw(this.game);
  }
}
