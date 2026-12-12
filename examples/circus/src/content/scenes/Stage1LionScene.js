import { W } from '../systems/constants.js';
import { BaseStageScene } from '../systems/BaseStageScene.js';
import stageLayout from './stage1.scene.json' with { type: 'json' };

export class Stage1LionScene extends BaseStageScene {
  constructor(game) {
    super(game, {
      id: 'stage1',
      stageNum: 1,
      bgmKey: 'bgm',
      title: 'Stage 1: Lion & Fire Hoops — Jump through the center of the rings!',
      grassY: 172,
      groundY: 204,
      playerH: 32,
    });
    this.lionClearX = 40;
  }

  setupAnimations(anim) {
    anim.addClip({ id: 'idle', frames: ['perf_0'], fps: 1, loop: true });
    anim.addClip({ id: 'run', frames: ['perf_0', 'perf_1'], fps: 8, loop: true });
    anim.addClip({ id: 'jump', frames: ['perf_2'], fps: 1, loop: false });
    anim.addClip({ id: 'hurt', frames: ['perf_3'], fps: 1, loop: false });
  }

  getPlayerHitbox(p) {
    return { px1: p.x + 5, py1: p.y + 4, px2: p.x + 27, py2: p.y + 30 };
  }

  onStageEnter() {
    stageLayout.elements.filter((item) => item.type === 'managed-stage-hazard' && item.state.kind === 'pot').forEach(({ pos }) => {
      const pot = this.obsPool.acquire();
      if (pot) {
        pot.x = pos.x;
        pot.y = pos.y;
        pot.vx = 0;
        pot.kind = 'pot';
        pot.scored = false;
      }
    });
  }

  handleRunUpdate(dt, p) {
    const left = this.game.Input.isActionPressed('left');
    const right = this.game.Input.isActionPressed('right');
    p.vx = right ? 95 : left ? -75 : 0;
    const nextX = Math.max(16, Math.min(3240, p.x + p.vx * dt));
    this.anim.play(nextX === p.x ? 'idle' : 'run');
    p.x = nextX;
    if (this.game.Input.isActionJustPressed('jump') && p.onFloor) {
      p.vy = -250;
      p.onFloor = false;
      this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
      this.fsm.setState('jump');
    }
  }

  onActiveUpdate(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.player.x < 2980) {
      this.spawnTimer = 2.2;
      const o = this.obsPool.acquire();
      if (o) {
        this.spawnCount += 1;
        const isBagHoop = this.spawnCount % 3 === 0;
        o.x = this.cam.x + W / 2 + 24;
        o.y = this.groundY - 94;
        o.vx = isBagHoop ? -62 : -46;
        o.kind = 'hoop';
        o.hasBag = isBagHoop;
        o.bagCollected = false;
        o.scored = false;
      }
    }
  }

  onObstacleUpdate(o, _dt, px1, py1, px2, py2) {
    if (o.kind === 'hoop') {
      const hx1 = o.x + 9;
      const hx2 = o.x + 15;
      const botTop = o.hasBag ? o.y + 48 : o.y + 66;
      const botEnd = o.hasBag ? o.y + 56 : o.y + 76;
      if (px2 > hx1 && px1 < hx2) {
        const hitTopRim = py1 < o.y + 8 && py2 > o.y;
        const hitBotFlame = py2 > botTop + 2 && py1 < botEnd;
        if (hitTopRim || hitBotFlame) {
          this.fsm.setState('hurt');
        } else if (!o.scored && py1 >= o.y + 4 && py2 <= botTop + 4) {
          o.scored = true;
          const pts = o.hasBag && !o.bagCollected ? 600 : 100;
          if (o.hasBag) o.bagCollected = true;
          this.game.addScore(pts);
          this.game.Sounds.playSpatial('score', { x: o.x, y: 0 }, { x: this.player.x, y: 0 }, { maxDistance: 300 }).catch(() => {});
        }
      }
    } else if (o.kind === 'pot') {
      if (px2 > o.x + 6 && px1 < o.x + 18 && py2 > o.y + 12) {
        this.fsm.setState('hurt');
      } else if (!o.scored && px1 > o.x + 20) {
        o.scored = true;
        this.game.addScore(50);
      }
    }
  }

  onClearEnter(p) {
    this.lionClearX = p.x;
  }

  onClearUpdate(dt) {
    this.lionClearX += 95 * dt;
  }

  onClearDraw(ctx) {
    const lionImg = this.game.Sprites.getSource('lionOnly');
    const lf = Math.floor(this.flameClock * 8) % 2;
    if (lionImg) this.drawFrame(ctx, lionImg, lf * 32, 0, 32, 16, this.lionClearX, this.groundY - 16, 32, 16);
  }

  onDrawObstacle(ctx, o) {
    const potFrame = Math.floor(this.flameClock * 8) % 2;
    if (o.kind === 'hoop') {
      this.game.Viewport.drawLine(o.x + 12, 38, o.x + 12, o.y - 6, '#94a3b8', 1);
      const hoopImg = this.game.Sprites.getSource(o.hasBag ? 'hoopSmall' : 'hoop');
      const bagImg = this.game.Sprites.getSource('bag');
      const hH = o.hasBag ? 64 : 80;
      if (hoopImg) this.drawFrame(ctx, hoopImg, potFrame * 32, 0, 16, hH, o.x - 4, o.y - 8, 16, hH);
      if (o.hasBag && !o.bagCollected && bagImg) {
        ctx.drawImage(bagImg, o.x + 4, o.y + 12, 16, 16);
      }
    } else if (o.kind === 'pot') {
      const obsImg = this.game.Sprites.getSource('obstacles');
      if (obsImg) this.drawFrame(ctx, obsImg, potFrame * 24, 0, 24, 48, o.x, o.y - 16, 24, 48);
    }
  }

  onDrawPlayer(_ctx, p) {
    p.Config.sprite = this.anim.CurrentFrame || 'perf_0';
    p.onDraw(this.game);
  }

  onDrawForeground(ctx) {
    const potFrame = Math.floor(this.flameClock * 8) % 2;
    this.obsPool.forEachActive((o) => {
      if (o.kind === 'hoop') {
        const hoopImg = this.game.Sprites.getSource(o.hasBag ? 'hoopSmall' : 'hoop');
        const hH = o.hasBag ? 64 : 80;
        if (hoopImg) this.drawFrame(ctx, hoopImg, potFrame * 32 + 16, 0, 16, hH, o.x + 12, o.y - 8, 16, hH);
      }
    });
  }
}
