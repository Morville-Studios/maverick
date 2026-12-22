import {
  AnimationPlayer,
  Camera2D,
  BoxCollider2D,
  KinematicBody,
  CollisionSystem,
  ObjectPool,
  ParallaxLayer,
  Scene,
  StateMachine,
} from '../../../maverick.esm.js';
import { GOAL_X, GRAVITY, H, SPRITE_SCALE, W } from './constants.js';
import { CircusPlayer } from '../objects/CircusPlayer.js';

export class BaseStageScene extends Scene {
  constructor(gameOrLogger, { id, stageNum, bgmKey, title, grassY = 172, groundY = 204, playerH = 24 }) {
    const isGame = gameOrLogger && typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id });
    this.game = isGame ? gameOrLogger : null;
    this.stageNum = stageNum;
    this.bgmKey = bgmKey;
    this.stageTitle = title;
    this.grassY = grassY;
    this.groundY = groundY;
    this.playerH = playerH;

    this.cam = new Camera2D({
      viewportWidth: W,
      viewportHeight: H,
      bounds: { x: 0, y: 0, width: GOAL_X + 160, height: H },
      x: W / 2,
      y: H / 2,
    });

    this.crowdAnim = new AnimationPlayer();
    this.crowdAnim.addClip({ id: 'cheer', frames: ['crowd_0', 'crowd_1'], fps: 2 });
    this.paused = false;
    this.crowdAnim.play('cheer');
    this.crowdLayer = new ParallaxLayer({
      tileWidth: 128,
      tileHeight: 48,
      scrollFactorX: 0.45,
      scrollFactorY: 0,
      repeatX: true,
      repeatY: false,
      onDrawTile: (ctx, x, y, w, h) => {
        const img = this.game.Sprites.getSource('crowd');
        if (!img) return;
        const frame = this.game.Sprites.getSprite(this.crowdAnim.CurrentFrame).spriteCoordinates;
        ctx.drawImage(img, frame.x, frame.y, frame.width, frame.height, x, y, w, h);
      },
    });

    this.obsPool = new ObjectPool({
      initialSize: 18,
      maxSize: 24,
      create: () => ({ x: 0, y: 0, w: 32, vx: 0, vy: 0, kind: 'hoop', scored: false, hasBag: false, bagCollected: false, variant: 'blue', jumpCd: 0 }),
    });

    this.anim = new AnimationPlayer();
    this.setupAnimations(this.anim);

    this.physics = new CollisionSystem();
    this.runWalls = BoxCollider2D.walls(this.Logger, { x: 16, y: -H, width: GOAL_X + 88, height: 3 * H });
    this.prop = new BoxCollider2D(this.Logger, 'prop', { x: 0, y: 0, width: 24, height: 24 });
    this.propBody = new KinematicBody();
    this.floor = [new BoxCollider2D(this.Logger, 'floor', {x: 0, y: groundY, width: GOAL_X + 2 * W, height: 32}, {oneWay: true})];
    this.player = new CircusPlayer(gameOrLogger, 40, groundY - playerH, playerH, GRAVITY);
    this.Elements.add(this.player);

    this.flameClock = 0;
    this.spawnTimer = 0.8;
    this.spawnCount = 0;

    this.fsm = new StateMachine(this.player)
      .addState('run', {
        onEnter: () => this.anim.play('run'),
        onUpdate: (dt, p) => this.handleRunUpdate(dt, p),
      })
      .addState('jump', {
        onEnter: () => this.anim.play('jump'),
        onUpdate: (dt, p) => this.handleJumpUpdate(dt, p),
      })
      .addState('hurt', {
        onEnter: (_from, p) => {
          this.anim.play('hurt');
          p.hurtHandled = false;
          p.timer = 2.9;
          this.onHurtEnter(p);
          this.game.Sounds.stopMusic();
          this.game.Sounds.play('hurt', { bus: 'sfx', volume: 0.8 }).catch(() => {});
          this.game.Sounds.play('gameover', { bus: 'sfx', volume: 0.75 }).catch(() => {});
        },
        onUpdate: (dt, p) => {
          this.onHurtUpdate(dt, p);
          if (p.hurtHandled) return;
          p.timer -= dt;
          if (p.timer <= 0) {
            p.hurtHandled = true;
            const lives = this.game.store.increment('lives', -1);
            if (lives <= 0) {
              this.game.Scenes.switchTo('gameover', this.game, { type: 'fade', duration: 0.4 });
            } else {
              p.x = Math.max(40, p.x - 40);
              p.vy = 0;
              p.onFloor = true;
              this.onRespawn(p);
              const nearby = [];
              this.obsPool.forEachActive((o) => {
                if (o !== this.getProtectedObstacle() && o.x >= p.x - 48 && o.x <= p.x + 140) {
                  nearby.push(o);
                }
              });
              nearby.forEach((o) => this.obsPool.release(o));
              this.spawnTimer = 1.6;
              this.game.resetControls();
              this.game.Sounds.playMusic(this.bgmKey, { volume: 0.45 }).catch(() => {});
              this.fsm.setState('run');
            }
          }
        },
      })
      .addState('clear', {
        onEnter: (_from, p) => {
          p.clearedOnce = false;
          this.onClearEnter(p);
          p.x = GOAL_X;
          p.y = this.groundY - 46;
          p.vx = 0;
          p.vy = 0;
          p.timer = 2.0;
          this.obsPool.releaseAll();
          this.game.Sounds.stopMusic();
          this.game.Sounds.play('clear', { bus: 'sfx', volume: 0.85 }).catch(() => {});
          this.game.onStatus?.(`STAGE ${this.stageNum} CLEAR! Tallying bonus...`);
        },
        onUpdate: (dt, p) => {
          p.timer -= dt;
          this.onClearUpdate(dt, p);
          const rem = this.game.store.get('bonus', 0);
          if (rem > 0) {
            const take = Math.min(rem, Math.ceil(3500 * dt));
            this.game.store.set('bonus', rem - take);
            this.game.addScore(take);
          }
          if (p.timer <= 0 && !p.clearedOnce) {
            p.clearedOnce = true;
            const remBonus = this.game.store.get('bonus', 0);
            if (remBonus > 0 && !this.game.isStageCompleted(this.stageNum)) {
              this.game.store.set('bonus', 0);
              this.game.addScore(remBonus);
            }
            if (this.game.completeStage(this.stageNum)) {
              if (this.game.areAllStagesCompleted()) {
                this.game.Scenes.switchTo('gameover', this.game, { type: 'iris', duration: 0.5 });
              } else {
                this.game.Scenes.switchTo('stage-select', this.game, { type: 'fade', duration: 0.35 });
              }
            }
          }
        },
      });
  }

  onEnter(game) {
    if (game) this.game = game;
    this.crowdAnim.play('cheer', true);
    this.game.store.set('stage', this.stageNum);
    this.player.x = 40;
    this.player.y = this.groundY - this.playerH;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onFloor = true;
    this.cam.x = W / 2;
    this.spawnTimer = 0.8;
    this.spawnCount = 0;
    this.obsPool.releaseAll();
    this.onStageEnter(this.player);
    this.fsm.setState('run', true);
    this.game.onStatus?.(this.stageTitle);
  }

  onUpdate(_g, dt) {
    if (!this.game.Scenes.IsTransitioning && this.game.Input.isActionJustPressed('restart')) {
      this.game.restartRun();
      return;
    }
    if (this.game.Input.isActionJustPressed('menu')) this.paused = !this.paused;
    if (this.paused) return;
    super.onUpdate(_g, dt);
    this.flameClock += dt;
    this.crowdAnim.update(dt);
    this.onStageTick(dt);
    this.anim.update(dt);
    this.fsm.update(dt);
    this.cam.x = this.player.x + 68;
    this.cam.update(dt);

    if (this.fsm.Current === 'run' || this.fsm.Current === 'jump') {
      const nextBonus = Math.max(0, this.game.store.get('bonus', 0) - dt * 60);
      this.game.store.set('bonus', nextBonus);
      this.onActiveUpdate(dt);

      const { px1, py1, px2, py2 } = this.getPlayerHitbox(this.player);
      const recycle = [];
      this.obsPool.forEachActive((o) => {
        if (o !== this.getProtectedObstacle()) this.moveProp(o, o.vx, dt);
        if (o.x < this.cam.x - W / 2 - 40) {
          recycle.push(o);
          return;
        }
        this.onObstacleUpdate(o, dt, px1, py1, px2, py2);
      });
      recycle.forEach((o) => this.obsPool.release(o));
    }
  }

  movement() {
    const input = this.game.Input;
    const stick = input.getGamepadAxis(0, 0, 0.25);
    return { left: input.isActionPressed('left') || stick < 0, right: input.isActionPressed('right') || stick > 0 };
  }

  jumpPressed() {
    return this.game.Input.isActionJustPressed('jump') || this.game.Input.isActionJustPressed('confirm');
  }

  // Stage props move one at a time. Reuse the body across pooled positions.
  moveProp(pos, speed, dt) {
    this.prop.Config.pos = pos;
    this.propBody.stepTopDown(this.prop, [], dt, speed, 0, this.physics);
  }

  handleRunUpdate(dt, p, jumpSpeed = -255, idle = false) {
    const { left, right } = this.movement();
    const startX = p.x;
    p.body.stepTopDown(p, this.runWalls, dt, right ? 95 : left ? -75 : 0, 0, this.physics);
    if (idle) this.anim.play(p.x === startX ? 'idle' : 'run');
    if (this.jumpPressed() && p.onFloor) {
      p.vy = jumpSpeed;
      p.onFloor = false;
      this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
      this.fsm.setState('jump');
    }
  }

  // The ball, horse and trapeze stages decide which catches count as landings.
  advanceJump(dt, p, solids = []) {
    const contact = p.body.step(p, solids, dt, this.physics);
    p.x = Math.max(16, Math.min(GOAL_X + 16, p.x));
    return contact;
  }

  reachedGoal(p, height) {
    const feet = p.y + height;
    return p.vy >= 0 && p.x + 22 > GOAL_X && p.x + 4 < GOAL_X + 32 &&
      feet >= this.groundY - 26 && feet <= this.groundY - 12;
  }

  handleJumpUpdate(dt, p) {
    const contact = this.advanceJump(dt, p, this.floor);

    if (this.reachedGoal(p, this.getFootHeight())) {
      p.vy = 0;
      p.onFloor = true;
      this.fsm.setState('clear');
      return;
    }

    if (contact.onFloor) {
      p.onFloor = true;
      this.fsm.setState('run');
    }
  }

  onDraw() {
    this.game.Viewport.clear();
    const ctx = this.game.Viewport.Canvas2DContext;
    const skyGrad = ctx.createLinearGradient(0, 38, 0, this.grassY - 32);
    skyGrad.addColorStop(0, '#020617');
    skyGrad.addColorStop(0.65, '#0f172a');
    skyGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 38, W, this.grassY - 70);

    // Subtle circus spotlight cones
    ctx.save();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.04)';
    ctx.beginPath();
    ctx.moveTo(48, 38);
    ctx.lineTo(14, this.grassY - 32);
    ctx.lineTo(86, this.grassY - 32);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(208, 38);
    ctx.lineTo(170, this.grassY - 32);
    ctx.lineTo(242, this.grassY - 32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, this.grassY - 48, W, 48);
    ctx.clip();
    ctx.translate(0, this.grassY - 48);
    this.crowdLayer.draw(this.game.Viewport, this.cam, this.game.Sprites);
    if (this.fsm.Current === 'clear' && Math.floor(this.flameClock * 10) % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 224, 102, 0.28)';
      ctx.fillRect(0, 0, W, 48);
    }
    ctx.restore();

    const turfGrad = ctx.createLinearGradient(0, this.grassY, 0, H);
    turfGrad.addColorStop(0, '#16a34a');
    turfGrad.addColorStop(0.45, '#15803d');
    turfGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = turfGrad;
    ctx.fillRect(0, this.grassY, W, H - this.grassY);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, this.grassY, W, 1);
    [this.grassY + 12, this.grassY + 24, this.grassY + 38, this.grassY + 54].forEach((ly) => {
      if (ly < H) this.game.Viewport.drawRect(0, ly, W, 1.5, 'rgba(5, 46, 22, 0.55)');
    });

    this.game.Viewport.beginCamera(this.cam);
    this.onDrawStageWorld(ctx);

    for (let m = 0; m <= 20; m++) {
      const mx = 40 + ((GOAL_X - 40) * m) / 20;
      const metersLeft = (20 - m) * 10;
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.roundRect(mx - 14, 214, 28, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`${metersLeft}M`, mx, 220.5);
      ctx.restore();
    }

    const pedImg = this.game.Sprites.getSource('pedestal');
    // Crop transparent top padding so the platform meets Charlie's feet while its base stays grounded.
    if (pedImg) ctx.drawImage(pedImg, 0, 22, pedImg.width, pedImg.height - 22, GOAL_X, this.groundY - 24, 32, 24);

    this.obsPool.forEachActive((o) => this.onDrawObstacle(ctx, o));
    this.onDrawBeforePlayer(ctx);

    if (this.fsm.Current === 'clear') {
      this.onClearDraw(ctx);
      const wImg = this.game.Sprites.getSource('wave');
      const wf = Math.floor(this.flameClock * 6) % 2;
      if (wImg) this.drawFrame(ctx, wImg, wf * 24, 0, 24, 24, GOAL_X + 4, this.groundY - 46, 24, 24);
    } else if (!(this.fsm.Current === 'hurt' && Math.floor(this.flameClock * 16) % 2 === 0)) {
      this.onDrawPlayer(ctx, this.player);
    }

    this.onDrawForeground(ctx);
    this.game.Viewport.endCamera();
    this.game.drawHud();
    if (this.paused) {
      this.game.Viewport.drawRect(24, 92, W - 48, 56, '#020617', '#fbbf24', 2);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('PAUSED', W / 2, 108);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '9px monospace';
      ctx.fillText('MENU / OPTIONS / P TO RESUME', W / 2, 124);
      ctx.fillText('VIEW / CREATE FOR NEW RUN', W / 2, 138);
      ctx.restore();
    }
  }

  drawFrame(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh) {
    ctx.drawImage(img, sx * SPRITE_SCALE, sy * SPRITE_SCALE, sw * SPRITE_SCALE, sh * SPRITE_SCALE, dx, dy, dw, dh);
  }

  // Hooks for subclasses
  setupAnimations() {}
  onStageEnter() {}
  onStageTick() {}
  onActiveUpdate() {}
  onObstacleUpdate() {}
  onHurtEnter() {}
  onHurtUpdate() {}
  onRespawn(p) { p.y = this.groundY - this.playerH; }
  onClearEnter() {}
  onClearUpdate() {}
  onClearDraw() {}
  onDrawStageWorld() {}
  onDrawObstacle() {}
  onDrawBeforePlayer() {}
  onDrawPlayer() {}
  onDrawForeground() {}
  getProtectedObstacle() { return null; }
  getFootHeight() { return this.playerH; }
  getPlayerHitbox(p) {
    return { px1: p.x + 5, py1: p.y + 4, px2: p.x + 21, py2: p.y + this.playerH - 2 };
  }
}
