import { GOAL_X, GRAVITY, H } from '../systems/constants.js';
import { BaseStageScene } from '../systems/BaseStageScene.js';
import stageLayout from './stage5.scene.json' with { type: 'json' };

export class Stage5TrapezeScene extends BaseStageScene {
  constructor(game) {
    super(game, {
      id: 'stage5',
      stageNum: 5,
      bgmKey: 'bgm_stage5',
      title: 'Stage 5: Trapeze — Press Space to swing rope-to-rope!',
      grassY: 172,
      groundY: 204,
      playerH: 24,
    });
    this.ropes = stageLayout.elements.filter((item) => item.state.kind === 'rope').map(({ pos, state }) => ({
      anchorX: pos.x,
      anchorY: pos.y,
      len: state.length,
      swingT: state.phase,
      amp: state.amplitude,
      initialPhase: state.phase,
      initialAmplitude: state.amplitude,
      cooldown: 0,
    }));
    this.ropeIdx = 0;
  }

  setupAnimations(anim) {
    anim.addClip({ id: 'run', frames: ['trap_0', 'trap_1', 'trap_2', 'trap_1'], fps: 6, loop: true });
    anim.addClip({ id: 'jump', frames: ['trap_3'], fps: 1, loop: false });
    anim.addClip({ id: 'hurt', frames: ['trap_4'], fps: 1, loop: false });
  }

  onStageEnter() {
    this.ropeIdx = 0;
    this.ropes.forEach((rp) => {
      rp.swingT = rp.initialPhase;
      rp.amp = rp.initialAmplitude;
      rp.cooldown = 0;
    });
  }

  onRespawn() {
    this.ropeIdx = 0;
  }

  onStageTick(dt) {
    for (let i = 0; i < this.ropes.length; i++) {
      this.ropes[i].swingT += 2.4 * dt;
      if (this.ropes[i].cooldown > 0) {
        this.ropes[i].cooldown = Math.max(0, this.ropes[i].cooldown - dt);
      }
    }
  }

  handleRunUpdate(dt, p) {
    const left = this.game.Input.isActionPressed('left');
    const right = this.game.Input.isActionPressed('right');
    if (this.ropeIdx >= 0) {
      const rp = this.ropes[this.ropeIdx];
      const swingDir = Math.cos(rp.swingT);
      if ((right && swingDir > 0.15) || (left && swingDir < -0.15)) {
        rp.amp = Math.min(1.05, rp.amp + 0.48 * dt);
      } else if ((left && swingDir > 0.15) || (right && swingDir < -0.15)) {
        rp.amp = Math.max(0.25, rp.amp - 0.55 * dt);
      }
      const ang = Math.sin(rp.swingT) * rp.amp;
      p.x = rp.anchorX + Math.sin(ang) * rp.len - 12;
      p.y = rp.anchorY + Math.cos(ang) * rp.len - 12;
      if (this.game.Input.isActionJustPressed('jump')) {
        rp.cooldown = 1.0;
        this.ropeIdx = -1;
        p.vx = Math.cos(rp.swingT) * rp.amp * 2.4 * rp.len * 0.72;
        p.vy = -215 - Math.abs(ang) * 50;
        p.onFloor = false;
        this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
        this.fsm.setState('jump');
      }
    }
  }

  handleJumpUpdate(dt, p) {
    p.x = Math.max(16, Math.min(GOAL_X + 16, p.x + p.vx * dt));
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;

    for (let i = 0; i < this.ropes.length; i++) {
      const rp = this.ropes[i];
      const ang = Math.sin(rp.swingT) * rp.amp;
      const rx = rp.anchorX + Math.sin(ang) * rp.len - 12;
      const ry = rp.anchorY + Math.cos(ang) * rp.len - 12;
      if (rp.cooldown <= 0 && p.vy > -60 && Math.hypot(p.x - rx, p.y - ry) < 22) {
        this.ropeIdx = i;
        p.vy = 0;
        this.game.addScore(100);
        this.game.Sounds.play('score', { bus: 'sfx', volume: 0.65 }).catch(() => {});
        this.fsm.setState('run');
        return;
      }
    }

    if (p.x >= GOAL_X - 28 && p.y >= this.groundY - 24) {
      p.y = this.groundY - 24;
      p.vy = 0;
      p.onFloor = true;
      this.fsm.setState('clear');
      return;
    }

    if (p.vy >= 0) {
      for (let tx = 180; tx < GOAL_X; tx += 310) {
        if (p.x + 20 > tx && p.x + 4 < tx + 44 && p.y + 24 >= this.grassY + 14 && p.y + 24 <= this.grassY + 28) {
          p.y = this.grassY + 14 - 24;
          p.vy = -275;
          this.game.Sounds.play('jump', { bus: 'sfx', volume: 0.7 }).catch(() => {});
          return;
        }
      }
    }

    if (p.y > H - 16) {
      this.fsm.setState('hurt');
    }
  }

  onDrawStageWorld(ctx) {
    this.game.Viewport.drawRect(0, 46, GOAL_X + 180, 4, '#94a3b8');
    for (let tx = 180; tx < GOAL_X; tx += 310) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(tx, this.grassY + 18, 44, 10);
      ctx.fillStyle = '#f8fafc';
      for (let sx = 4; sx < 40; sx += 10) {
        ctx.beginPath();
        ctx.moveTo(tx + sx, this.grassY + 28);
        ctx.lineTo(tx + sx + 4, this.grassY + 19);
        ctx.lineTo(tx + sx + 8, this.grassY + 28);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tx - 2, this.grassY + 14, 48, 5);
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = 1;
      ctx.strokeRect(tx - 2, this.grassY + 14, 48, 5);
    }

    this.ropes.forEach((rp) => {
      const ang = Math.sin(rp.swingT) * rp.amp;
      const bx = rp.anchorX + Math.sin(ang) * rp.len;
      const by = rp.anchorY + Math.cos(ang) * rp.len;
      this.game.Viewport.drawLine(rp.anchorX, rp.anchorY, bx, by, '#fbbf24', 2);
      this.game.Viewport.drawRect(bx - 5, by - 2, 10, 4, '#f8fafc');
    });
  }

  onDrawPlayer(_ctx, p) {
    let idx = Number((this.anim.CurrentFrame || 'trap_0').split('_')[1] ?? 0);
    if (this.fsm.Current === 'run' && this.ropeIdx >= 0) {
      const swingVel = Math.cos(this.ropes[this.ropeIdx].swingT);
      idx = swingVel > 0.25 ? 2 : swingVel < -0.25 ? 0 : 1;
    }
    p.Config.sprite = `trap_${idx}`;
    p.onDraw(this.game);
  }
}
