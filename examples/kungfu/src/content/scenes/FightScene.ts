import { Camera2D, Scene, type Game, type GameLog } from '@morvillestudios/maverick';
import type { KungFuGame } from '../../game/KungFuGame';
import { FighterElement } from '../objects/FighterElement.js';
import { ProjectileElement } from '../objects/ProjectileElement.js';
import { CombatSimulation, type CombatInput } from '../systems/CombatRules.js';
import { GROUND_Y, H, MAX_DAMAGE, OPPONENTS, W, combatPx } from '../systems/constants.js';
import { getManagedSheet, getManagedSound, getManagedUILayout } from '../../generated/registerProject.js';
import arenaLayout from './managed-arena-preview.scene.json';

const arenaMarker = (name: string) => {
  const marker = arenaLayout.elements.find(item => item.name === name);
  if (!marker) throw new Error(`Missing managed arena marker: ${name}`);
  return marker;
};
const LEE_SPAWN = arenaMarker('lee-spawn');
const OPPONENT_SPAWN = arenaMarker('opponent-spawn');
const ARENA_BOUNDS = arenaMarker('arena-bounds');

export class FightScene extends Scene {
  private game: KungFuGame | null = null;
  private sim!: CombatSimulation;
  private leeEl!: FighterElement;
  private oppEl!: FighterElement;
  private projEl!: ProjectileElement;
  private readonly cam = new Camera2D({ viewportWidth: W, viewportHeight: H, x: W / 2, y: H / 2 });
  private paused = false;
  private resultDelay = 0;
  private transitioning = false;

  constructor(gameOrLogger: KungFuGame | GameLog) {
    const isGame = typeof gameOrLogger === 'object' && 'Logger' in gameOrLogger;
    super(isGame ? gameOrLogger.Logger : gameOrLogger, { id: 'fight' });
    this.game = isGame ? gameOrLogger : null;
    const logger = isGame ? gameOrLogger.Logger : gameOrLogger;
    this.leeEl = new FighterElement(logger, 'lee', LEE_SPAWN.pos.x, LEE_SPAWN.pos.y);
    this.oppEl = new FighterElement(logger, 'opponent', OPPONENT_SPAWN.pos.x, OPPONENT_SPAWN.pos.y);
    this.projEl = new ProjectileElement(logger, 'projectile');
    this.Elements.add(this.leeEl);
    this.Elements.add(this.oppEl);
    this.Elements.add(this.projEl);
  }

  getSimulation(): CombatSimulation {
    return this.sim;
  }

  isPaused(): boolean {
    return this.paused;
  }

  onEnter(game: Game): void {
    this.game = game as KungFuGame;
    if (!this.game) return;

    const run = this.game.getRun();
    this.sim = new CombatSimulation({
      opponentIndex: run.opponentIndex,
      isBonusStage: run.isBonusStage,
      level: run.level,
      loop: run.loop,
      arena: { minX: ARENA_BOUNDS.pos.x, maxX: ARENA_BOUNDS.pos.x + ARENA_BOUNDS.size.width,
        leeStartX: LEE_SPAWN.pos.x, opponentStartX: OPPONENT_SPAWN.pos.x },
      contactSheets: { lee: getManagedSheet('lee-managed'),
        opponent: getManagedSheet(`${(OPPONENTS[run.opponentIndex]?.spriteId ?? 'opp_wang').slice(4)}-managed`) },
    });
    this.paused = false;
    this.resultDelay = 0;
    this.transitioning = false;
    this.game.resetSceneInput();
    this.syncElements();

    const oppName = run.isBonusStage ? 'BONUS STAGE' : (OPPONENTS[run.opponentIndex]?.name ?? 'WANG');
    this.game.onStatus?.(`STAGE ${run.stage} — LEE vs ${oppName} (Lives left: ${run.lives})`);
    this.game.Sounds.setBusMuted('music', false);
    this.game.Sounds.playMusic('bgm-fight', { loop: true, volume: 0.4 }).catch(() => {});
  }

  onExit(): void {
    this.game?.Sounds.setBusMuted('music', false);
    this.game?.Sounds.stopMusic();
  }

  private readInput(): CombatInput {
    const inp = this.game!.Input;
    const x = inp.getGamepadAxis(0, 0, 0.4);
    const y = inp.getGamepadAxis(1, 0, 0.5);
    return {
      left: inp.isActionPressed('left') || x < 0,
      right: inp.isActionPressed('right') || x > 0,
      up: inp.isActionPressed('up') || y < 0,
      down: inp.isActionPressed('down') || y > 0,
      upJustPressed: inp.isActionJustPressed('up') || inp.isActionJustPressed('confirm'),
      punchJustPressed: inp.isActionJustPressed('punch'),
      kickJustPressed: inp.isActionJustPressed('kick'),
    };
  }

  onUpdate(game: Game, dt: number): void {
    if (!this.game) return;
    if (this.transitioning) return;
    if (this.game.Input.isActionJustPressed('restart')) {
      this.transitioning = true;
      void this.game.startNewRun().catch(() => { this.transitioning = false; });
      return;
    }
    if (this.game.Input.isActionJustPressed('start')) {
      this.paused = !this.paused;
      this.game.Sounds.setBusMuted('music', this.paused);
      this.game.Sounds.play('sfx-pause', { bus: 'sfx', volume: 0.7 }).catch(() => {});
      this.game.onStatus?.(this.paused ? 'PAUSED — Press Menu / Options or Enter / Space to resume.' : 'Resumed.');
      return;
    }
    if (this.paused) return;

    if (this.sim.phase === 'won' || this.sim.phase === 'lost') {
      this.resultDelay += dt;
      if (this.resultDelay >= 1.4 && !this.transitioning) {
        this.transitioning = true;
        if (this.sim.phase === 'won') {
          this.game.handleFightWin();
        } else {
          this.game.handleFightLoss();
        }
      }
      return;
    }

    // Maverick already calls scenes at the configured fixed simulation rate.
    if (this.sim.phase === 'intro' || this.sim.phase === 'active') {
      const events = this.sim.step(this.readInput());
      this.handleEvents(events);
    }

    this.cam.update(dt);
    this.syncElements();
    super.onUpdate(game, dt);
  }

  private handleEvents(events: ReturnType<CombatSimulation['step']>): void {
    if (!this.game) return;
    for (const ev of events) {
      if (ev.type === 'attack') {
        if (ev.actor === 'lee') {
          this.game.Sounds.play('managed-attack', { bus: 'sfx', volume: getManagedSound('managed-attack').volume }).catch(() => {});
        }
      } else if (ev.type === 'jump') {
        this.game.Sounds.play('sfx-jump', { bus: 'sfx', volume: 0.55 }).catch(() => {});
      } else if (ev.type === 'hit') {
        const hitCue = ev.target === 'bonus' ? 'sfx-bonus-hit' : 'sfx-hit';
        this.game.Sounds.play(hitCue, { bus: 'sfx', volume: 0.75 }).catch(() => {});
        if (ev.points > 0) this.game.addScore(ev.points);
        this.cam.shake(2.5, 0.12);
      } else if (ev.type === 'low-hp-alarm') {
        this.game.Sounds.play('sfx-hurt', { bus: 'sfx', volume: 0.55 }).catch(() => {});
      } else if (ev.type === 'ko') {
        this.game.Sounds.stopMusic();
        this.game.Sounds.play(ev.winner === 'lee' ? 'sfx-win' : 'sfx-ko', { bus: 'sfx', volume: 0.8 }).catch(() => {});
        this.cam.shake(4, 0.25);
      } else if (ev.type === 'bonus-clear') {
        this.game.Sounds.stopMusic();
        this.game.Sounds.play('sfx-bonus', { bus: 'sfx', volume: 0.8 }).catch(() => {});
        this.game.addScore(ev.points);
      }
    }
  }

  private syncElements(): void {
    const l = this.sim.lee;
    this.leeEl.x = l.x;
    this.leeEl.y = l.y;
    this.leeEl.flipX = l.facing === -1;
    this.leeEl.spriteId = `lee_${l.pose}`;

    const o = this.sim.opponent;
    const def = OPPONENTS[this.sim.opponentIndex] ?? OPPONENTS[0];
    this.oppEl.visible = !this.sim.isBonusStage;
    this.oppEl.x = o.x;
    this.oppEl.y = o.y;
    this.oppEl.flipX = o.facing === 1;
    this.oppEl.spriteId = `${def.spriteId}_${Math.max(0, Math.min(8, o.pose))}`;
  }

  onDraw(): void {
    if (!this.game) return;
    const vp = this.game.Viewport;
    const ctx = vp.Canvas2DContext;
    const run = this.game.getRun();
    vp.clear();

    const bgKey = run.isBonusStage ? 'bonus' : (OPPONENTS[run.opponentIndex]?.arena ?? 'arena1');
    const bg = this.game.Sprites.getSource(bgKey);
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    }

    this.drawHud();
    const p = this.sim.projectile;
    this.projEl.visible = p.active || this.sim.chainLength > 0;
    if (p.active) {
      this.projEl.x = p.x;
      this.projEl.y = p.y;
      this.projEl.spriteId = p.kind === 'fireball' ? 'proj_fire'
        : p.kind === 'shuriken' ? 'proj_shuriken' : 'opp_bonus';
      this.projEl.flipX = p.vx < 0;
      this.projEl.Config.rotation = p.kind === 'shuriken' ? (this.sim.tick * 0.45) % (Math.PI * 2) : 0;
    } else if (this.sim.chainLength > 0) {
      const o = this.sim.opponent;
      this.projEl.x = o.x + o.facing * combatPx(12 + this.sim.chainLength);
      this.projEl.y = GROUND_Y - combatPx(20);
      this.projEl.spriteId = 'proj_chain';
      this.projEl.flipX = false;
      this.projEl.Config.rotation = 0;
    }
    vp.beginCamera(this.cam);
    if (this.sim.chainLength > 0) {
      const o = this.sim.opponent;
      this.drawHammerChain(ctx,
        o.x + o.facing * combatPx(10),
        GROUND_Y - combatPx(20),
        o.x + o.facing * combatPx(12 + this.sim.chainLength));
    }
    if (this.sim.opponentIndex === 0 && this.sim.opponent.pose === 4) {
      this.drawWangStaffExtension(ctx, this.sim.opponent.x, this.sim.opponent.y, this.sim.opponent.facing);
    }
    super.onDraw(this.game, 0);

    if (this.sim.impactTimer > 0) {
      this.drawSmackEffect(ctx, this.sim.impactX, this.sim.impactY, this.sim.impactTimer);
    }
    vp.endCamera();

    if (this.sim.phase === 'won' || this.sim.phase === 'lost' || this.paused) {
      const pauseLayout = getManagedUILayout('managed-pause');
      const overlay = pauseLayout.nodes.find(node => node.id === 'overlay');
      const heading = pauseLayout.nodes.find(node => node.id === 'heading');
      if (!overlay || !heading) throw new Error('Managed pause layout is missing its overlay or heading.');
      const box = overlay.bounds;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(box.x, box.y, box.width, box.height);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x, box.y, box.width, box.height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = this.sim.phase === 'lost' ? '#f87171' : '#fde047';
      const label = this.paused ? heading.text ?? '' : this.sim.phase === 'won' ? 'STAGE CLEAR!' : 'LEE DOWN!';
      ctx.fillText(label, box.x + box.width / 2, box.y + box.height / 2);
      ctx.restore();
    }
  }

  private drawHammerChain(ctx: CanvasRenderingContext2D, startX: number, y: number, tipX: number): void {
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = combatPx(2);
    ctx.setLineDash([combatPx(3), combatPx(2)]);
    ctx.beginPath();
    ctx.moveTo(Math.round(startX), Math.round(y));
    ctx.lineTo(Math.round(tipX), Math.round(y));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  private drawWangStaffExtension(ctx: CanvasRenderingContext2D, x: number, y: number, facing: number): void {
    // The illustrated staff ends ~24 base pixels from Wang's pivot; its hit reaches 44.
    ctx.save();
    ctx.strokeStyle = '#c53f32';
    ctx.lineWidth = combatPx(1.4);
    ctx.beginPath();
    ctx.moveTo(x + facing * combatPx(21), y - combatPx(21));
    ctx.lineTo(x + facing * combatPx(44), y - combatPx(21));
    ctx.stroke();
    ctx.restore();
  }

  private drawSmackEffect(ctx: CanvasRenderingContext2D, x: number, y: number, timer: number): void {
    const r = timer > 5 ? 9 : 6;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 2, Math.sin(ang) * 2);
      ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
      ctx.stroke();
    }
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-3, -3, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  private drawHud(): void {
    if (!this.game) return;
    const ctx = this.game.Viewport.Canvas2DContext;
    const run = this.game.getRun();
    const oppName = run.isBonusStage ? 'BONUS' : (OPPONENTS[run.opponentIndex]?.name ?? 'WANG');

    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, 56);
    ctx.textBaseline = 'top';
    ctx.font = 'bold 8px monospace';

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`1P ${String(run.score).padStart(6, '0')}`, 12, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillText(`HI ${String(run.hiScore).padStart(6, '0')}`, 96, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`STG ${String(run.stage).padStart(2, '0')}`, 182, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`L:${run.lives}`, 226, 10);

    // Discrete damage bars match the nine-hit knockout rule.
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('LEE', 12, 28);
    ctx.fillText(oppName, 140, 28);

    const leeRemaining = Math.max(0, MAX_DAMAGE - this.sim.lee.damage);
    const oppRemaining = Math.max(0, MAX_DAMAGE - this.sim.opponent.damage);
    for (let i = 0; i < MAX_DAMAGE; i++) {
      ctx.fillStyle = i < leeRemaining ? '#22c55e' : '#334155';
      ctx.fillRect(12 + i * 10, 40, 8, 8);
      if (!run.isBonusStage) {
        ctx.fillStyle = i < oppRemaining ? '#ef4444' : '#334155';
        ctx.fillRect(140 + i * 10, 40, 8, 8);
      }
    }
    if (run.isBonusStage) {
      ctx.fillStyle = '#fde047';
      ctx.fillText(`HITS ${String(this.sim.bonusTargetsCleared).padStart(2, '0')}`, 140, 40);
    }
    ctx.restore();
  }
}
