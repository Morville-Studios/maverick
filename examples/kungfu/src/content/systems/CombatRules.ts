import {
  EXTRA_LIFE_1,
  EXTRA_LIFE_2,
  GROUND_Y,
  JUMP_Y_DELTAS,
  LEVEL_THRESHOLD_TABLE,
  MAX_DAMAGE,
  MAX_X,
  MIN_X,
  OPPONENT_DISTANCE_BANDS,
  OPPONENTS,
  combatPx,
} from './constants.js';
import { boundsOverlap2D, frameRegionToWorldAt, type FrameSheet } from '@morvillestudios/maverick';

const RETREAT_SPEED = 3.8;
const MAX_RETREAT_TICKS = 14;
const MIN_RETREAT_SPACE = combatPx(16);
const CORNER_PRESSURE_DISTANCE = combatPx(36);

export interface CombatInput {
  left?: boolean;
  right?: boolean;
  up?: boolean;
  down?: boolean;
  upJustPressed?: boolean;
  punchJustPressed?: boolean;
  kickJustPressed?: boolean;
}

export type CombatEvent =
  | { type: 'attack'; actor: 'lee' | 'opponent' }
  | { type: 'jump'; actor: 'lee' | 'opponent' }
  | { type: 'hit'; target: 'lee' | 'opponent' | 'bonus'; points: number }
  | { type: 'ko'; winner: 'lee' | 'opponent' }
  | { type: 'bonus-clear'; points: number }
  | { type: 'extra-life' }
  | { type: 'low-hp-alarm' };

export interface FighterState {
  x: number;
  y: number;
  facing: 1 | -1;
  pose: number;
  actionCode: number;
  actionTimer: number;
  jumpIdx: number;
  airDir: -1 | 0 | 1;
  damage: number;
  stunTimer: number;
  attackHitApplied: boolean;
}

export interface ProjectileState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'fireball' | 'shuriken' | 'chain' | 'bonus-target';
  points: number;
}

export interface RunProgress {
  level: 0 | 1; // 0 = LEVEL 1, 1 = LEVEL 2
  lives: number;
  stage: number;
  loop: number;
  opponentIndex: number; // 0..4
  isBonusStage: boolean;
  score: number;
  hiScore: number;
  nextExtraLifeAt: number;
}

export function createInitialRunProgress(hiScore = 0): RunProgress {
  return {
    level: 0,
    lives: 3,
    stage: 1,
    loop: 0,
    opponentIndex: 0,
    isBonusStage: false,
    score: 0,
    hiScore,
    nextExtraLifeAt: EXTRA_LIFE_1,
  };
}

/**
 * Advances the six-stage roster after a win:
 * Wang -> Tao -> Chen -> Bonus -> Lang -> Mu -> Wang with a harder loop.
 */
export function advanceProgressionOnWin(run: RunProgress): RunProgress {
  const next = { ...run, lives: run.lives + 1, stage: run.stage + 1 };
  if (run.isBonusStage) {
    next.isBonusStage = false;
    next.opponentIndex = 3; // LANG
    return next;
  }
  if (run.opponentIndex === 2) {
    next.isBonusStage = true;
    next.opponentIndex = 0;
    return next;
  }
  if (run.opponentIndex >= 4) {
    next.opponentIndex = 0;
    next.loop = run.loop + 1;
    return next;
  }
  next.opponentIndex = run.opponentIndex + 1;
  return next;
}

export function awardPoints(run: RunProgress, points: number): { run: RunProgress; gainedLife: boolean } {
  const score = run.score + points;
  const hiScore = Math.max(run.hiScore, score);
  let lives = run.lives;
  let nextExtraLifeAt = run.nextExtraLifeAt;
  let gainedLife = false;
  if (score >= nextExtraLifeAt) {
    lives += 1;
    gainedLife = true;
    nextExtraLifeAt = nextExtraLifeAt === EXTRA_LIFE_1 ? EXTRA_LIFE_2 : Number.MAX_SAFE_INTEGER;
  }
  return {
    run: { ...run, score, hiScore, lives, nextExtraLifeAt },
    gainedLife,
  };
}

/**
 * Deterministic 60Hz simulation for the game's combat rules:
 * - Lee's 20-tick attack lock, jump trajectory and ground/air bounds
 * - Opponent distance bands and LEVEL 1/2 decision table
 * - 9-damage KO threshold for both fighters, and bonus stage target mode
 */
export class CombatSimulation {
  readonly minX: number;
  readonly maxX: number;
  readonly contactSheets?: { lee: FrameSheet; opponent: FrameSheet };
  readonly lee: FighterState;
  readonly opponent: FighterState;
  readonly projectile: ProjectileState;
  readonly isBonusStage: boolean;
  readonly opponentIndex: number;
  readonly level: 0 | 1;
  readonly loop: number;

  tick = 0;
  phase: 'intro' | 'active' | 'won' | 'lost' = 'intro';
  phaseTimer = 45;
  oppCooldown = 36;
  oppAttackTimer = 0;
  hitstopTimer = 0;
  impactTimer = 0;
  impactX = 0;
  impactY = 0;
  chainLength = 0;
  chainExtending = false;
  oppDashTimer = 0;
  oppDashVx = 0;
  private oppDashMode: 'super' | 'jump' | 'retreat' = 'jump';
  private oppDashDuration = 18;
  private oppStrikePose = 4;
  bonusTargetsCleared = 0;
  bonusTimer = 60 * 18;
  lowHpAlarmTimer = 0;
  private rng = 0x5a;

  constructor(options: { opponentIndex: number; isBonusStage: boolean; level: 0 | 1; loop: number;
    arena?: { minX: number; maxX: number; leeStartX: number; opponentStartX: number };
    contactSheets?: { lee: FrameSheet; opponent: FrameSheet } }) {
    this.minX = options.arena?.minX ?? MIN_X;
    this.maxX = options.arena?.maxX ?? MAX_X;
    this.contactSheets = options.contactSheets;
    if (!Number.isFinite(this.minX) || !Number.isFinite(this.maxX) || this.minX >= this.maxX) throw new Error('Invalid combat arena bounds.');
    this.opponentIndex = options.opponentIndex;
    this.isBonusStage = options.isBonusStage;
    this.level = options.level;
    this.loop = options.loop;
    this.lee = {
      x: this.isBonusStage ? 128 : options.arena?.leeStartX ?? 64,
      y: GROUND_Y,
      facing: 1,
      pose: 0,
      actionCode: 0,
      actionTimer: 0,
      jumpIdx: -1,
      airDir: 0,
      damage: 0,
      stunTimer: 0,
      attackHitApplied: false,
    };
    this.opponent = {
      x: this.isBonusStage ? 128 : options.arena?.opponentStartX ?? 168,
      y: GROUND_Y,
      facing: -1,
      pose: 0,
      actionCode: 0,
      actionTimer: 0,
      jumpIdx: -1,
      airDir: 0,
      damage: 0,
      stunTimer: 0,
      attackHitApplied: false,
    };
    this.projectile = {
      active: false,
      x: 0,
      y: GROUND_Y - combatPx(24),
      vx: 0,
      vy: 0,
      kind: 'fireball',
      points: 200,
    };
  }

  private projectileInRange(cx: number, cy: number, rx: number, ry: number): boolean {
    const { x, y } = this.projectile;
    return boundsOverlap2D(x, y, x, y, cx - rx, cy - ry, cx + rx, cy + ry);
  }

  private nextRandByte(): number {
    this.rng = (this.rng * 73 + 41 + (this.tick & 0x0f)) & 0xff;
    return this.rng;
  }

  private computeDistanceBand(dx: number): number {
    const row = OPPONENT_DISTANCE_BANDS[this.opponentIndex] ?? OPPONENT_DISTANCE_BANDS[0];
    for (let i = 0; i < row.length; i++) {
      if (dx < combatPx(row[i])) return i;
    }
    return 6;
  }

  step(input: CombatInput): CombatEvent[] {
    const events: CombatEvent[] = [];
    this.tick += 1;

    if (this.phase === 'intro') {
      this.phaseTimer -= 1;
      if (this.phaseTimer <= 0) this.phase = 'active';
      return events;
    }

    if (this.phase !== 'active') {
      // Ensure neither fighter remains floating in mid-air after win/loss
      if (this.lee.y < GROUND_Y) this.lee.y = Math.min(GROUND_Y, this.lee.y + 4);
      if (this.opponent.y < GROUND_Y) this.opponent.y = Math.min(GROUND_Y, this.opponent.y + 4);
      return events;
    }

    if (this.impactTimer > 0) this.impactTimer -= 1;
    if (!this.isBonusStage) {
      this.stepProjectile(events);
      if (this.phase !== 'active') return events;
    }
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= 1;
      return events;
    }

    this.stepLee(input, events);
    if (this.isBonusStage) {
      this.stepBonusStage(events);
    } else {
      this.stepOpponent(events);
    }

    if (this.phase === 'active' && !this.isBonusStage) {
      const leeRemaining = MAX_DAMAGE - this.lee.damage;
      if (leeRemaining > 0 && leeRemaining < MAX_DAMAGE * 0.25) {
        if (this.lowHpAlarmTimer <= 0) {
          events.push({ type: 'low-hp-alarm' });
          this.lowHpAlarmTimer = 42;
        } else {
          this.lowHpAlarmTimer -= 1;
        }
      } else {
        this.lowHpAlarmTimer = 0;
      }
    }

    return events;
  }

  private stepLee(input: CombatInput, events: CombatEvent[]): void {
    const l = this.lee;
    if (!this.isBonusStage) {
      l.facing = l.x <= this.opponent.x ? 1 : -1;
    } else if (input.right) {
      l.facing = 1;
    } else if (input.left) {
      l.facing = -1;
    }

    if (l.stunTimer > 0) {
      l.stunTimer -= 1;
      l.pose = 9;
      l.jumpIdx = -1;
      if (l.y < GROUND_Y) l.y = Math.min(GROUND_Y, l.y + 4);
      return;
    }

    // Active jump trajectory
    if (l.jumpIdx >= 0) {
      if (l.jumpIdx < JUMP_Y_DELTAS.length) {
        l.y += JUMP_Y_DELTAS[l.jumpIdx];
        l.jumpIdx += 1;
        if (l.airDir !== 0) {
          l.x = Math.max(30, Math.min(230, l.x + l.airDir * 2));
        }
      } else {
        l.y = GROUND_Y;
        l.jumpIdx = -1;
        l.airDir = 0;
        if (l.actionTimer <= 0) l.pose = 0;
      }
    }

    // A new attack starts after the current 20-tick action finishes.
    if (l.actionTimer > 0) {
      l.actionTimer -= 1;
      if (l.actionTimer === 3) {
        l.pose = l.jumpIdx >= 0 ? 8 : input.down ? 4 : 0;
      }
      if (l.actionTimer === 0) {
        l.actionCode = 0;
        l.attackHitApplied = false;
        l.pose = l.jumpIdx >= 0 ? 8 : 0;
      }
      if (l.actionTimer >= 6 && l.actionTimer <= 14 && !l.attackHitApplied) {
        this.checkLeeAttackHit(events);
      }
      return;
    }

    // Ignore ambiguous simultaneous punch and kick input.
    const punch = Boolean(input.punchJustPressed);
    const kick = Boolean(input.kickJustPressed);
    if (punch !== kick) {
      l.actionTimer = 20;
      l.attackHitApplied = false;
      if (l.jumpIdx >= 0) {
        l.actionCode = kick ? 0x28 : 0x18;
        l.pose = kick ? 5 : 3;
      } else if (input.down) {
        l.actionCode = kick ? 0x24 : 0x14;
        l.pose = kick ? 6 : 8;
      } else {
        l.actionCode = kick ? 0x20 : 0x10;
        l.pose = kick ? 7 : 2;
      }
      events.push({ type: 'attack', actor: 'lee' });
      return;
    }

    // Jump start
    if (l.jumpIdx < 0 && (input.upJustPressed || input.up)) {
      l.jumpIdx = 0;
      l.airDir = input.right ? 1 : input.left ? -1 : 0;
      l.pose = 8;
      events.push({ type: 'jump', actor: 'lee' });
      return;
    }

    if (l.jumpIdx < 0) {
      if (input.down) {
        l.pose = 4;
      } else if (input.left) {
        l.x = Math.max(this.minX, l.x - 1);
        l.pose = (l.x & 4) ? 1 : 0;
      } else if (input.right) {
        l.x = Math.min(this.maxX, l.x + 1);
        l.pose = (l.x & 4) ? 1 : 0;
      } else {
        l.pose = 0;
      }
    }
  }

  private checkLeeAttackHit(events: CombatEvent[]): void {
    const l = this.lee;
    const reach = combatPx((l.actionCode & 0xf0) === 0x20 ? 28 : 22);
    let hitX1 = l.facing === 1 ? l.x + combatPx(4) : l.x - reach;
    let hitX2 = l.facing === 1 ? l.x + reach : l.x - combatPx(4);
    const isLowAttack = l.pose === 6 || l.pose === 8;
    let hitY = isLowAttack ? l.y - combatPx(10) : l.y - combatPx(24);
    if (this.contactSheets) {
      const sheet = this.contactSheets.lee;
      const frame = sheet.frames[l.pose];
      const region = frame?.regions.find(item => item.role === 'hit' && item.enabled !== false);
      if (!frame || !region) return;
      const box = frameRegionToWorldAt({ x: l.x, y: l.y }, sheet, frame, region, { flipX: l.facing < 0 });
      hitX1 = box.x;
      hitX2 = box.x + box.width;
      hitY = box.y + box.height / 2;
    }

    if (this.isBonusStage) {
      if (this.projectile.active && this.projectileInRange((hitX1 + hitX2) / 2, hitY, combatPx(20), combatPx(10))) {
        this.projectile.active = false;
        l.attackHitApplied = true;
        this.bonusTargetsCleared += 1;
        this.triggerImpact((hitX1 + hitX2) / 2, this.projectile.y, 4);
        events.push({ type: 'hit', target: 'bonus', points: this.projectile.points });
        if (this.bonusTargetsCleared >= 5) {
          this.phase = 'won';
          events.push({ type: 'bonus-clear', points: 5000 });
        }
      }
      return;
    }

    // Lee can destroy/deflect active projectiles matching his attack height (high vs low)
    if (
      !this.isBonusStage &&
      this.projectile.active &&
      this.projectileInRange((hitX1 + hitX2) / 2, hitY, (hitX2 - hitX1) / 2 + combatPx(6), combatPx(9))
    ) {
      this.projectile.active = false;
      l.attackHitApplied = true;
      this.triggerImpact((hitX1 + hitX2) / 2, this.projectile.y, 4);
      events.push({ type: 'hit', target: 'bonus', points: 100 });
      return;
    }

    const o = this.opponent;
    let hurtX1 = o.x - combatPx(12), hurtX2 = o.x + combatPx(12);
    if (this.contactSheets) {
      const sheet = this.contactSheets.opponent;
      const frame = sheet.frames[o.pose];
      const region = frame?.regions.find(item => item.role === 'hurt' && item.enabled !== false);
      if (!frame || !region) return;
      const box = frameRegionToWorldAt({ x: o.x, y: o.y }, sheet, frame, region, { flipX: o.facing < 0 });
      hurtX1 = box.x;
      hurtX2 = box.x + box.width;
    }
    if (boundsOverlap2D(hitX1, l.y, hitX2, l.y, hurtX1, o.y - combatPx(30), hurtX2, o.y + combatPx(30))) {
      l.attackHitApplied = true;
      o.damage = Math.min(MAX_DAMAGE, o.damage + 1);
      o.stunTimer = 14;
      o.x = Math.max(this.minX, Math.min(this.maxX, o.x + l.facing * combatPx(8)));
      this.triggerImpact((l.x + o.x) / 2, hitY, 6);
      const pts = (l.actionCode & 0xf0) === 0x20 ? 200 : 100;
      events.push({ type: 'hit', target: 'opponent', points: pts });
      if (o.damage >= MAX_DAMAGE) {
        this.phase = 'won';
        events.push({ type: 'ko', winner: 'lee' });
      }
    }
  }

  private triggerImpact(x: number, y: number, hitstop = 6): void {
    this.impactX = x;
    this.impactY = y;
    this.impactTimer = 10;
    this.hitstopTimer = hitstop;
  }

  private stepOpponent(events: CombatEvent[]): void {
    const o = this.opponent;
    const l = this.lee;
    const def = OPPONENTS[this.opponentIndex] ?? OPPONENTS[0];
    o.facing = o.x >= l.x ? -1 : 1;

    if (o.stunTimer > 0) {
      o.stunTimer -= 1;
      o.pose = o.damage >= MAX_DAMAGE ? 7 : 6;
      this.chainLength = 0;
      this.chainExtending = false;
      this.oppDashTimer = 0;
      if (o.y < GROUND_Y) o.y = Math.min(GROUND_Y, o.y + 4);
      if (o.stunTimer === 0 && o.damage < MAX_DAMAGE) {
        const spaceBehind = o.facing === -1 ? this.maxX - o.x : o.x - this.minX;
        const leeIsClose = Math.abs(o.x - l.x) < CORNER_PRESSURE_DISTANCE;
        if (spaceBehind >= MIN_RETREAT_SPACE) {
          this.oppDashMode = 'retreat';
          this.oppDashDuration = Math.min(MAX_RETREAT_TICKS, Math.floor(spaceBehind / RETREAT_SPEED));
          this.oppDashTimer = this.oppDashDuration;
          this.oppDashVx = -o.facing * RETREAT_SPEED;
        } else if (leeIsClose) {
          this.oppDashMode = 'jump';
          this.oppDashDuration = 18;
          this.oppDashTimer = 18;
          this.oppDashVx = o.facing * 4.2;
          events.push({ type: 'jump', actor: 'opponent' });
        } else {
          o.pose = 0;
        }
        o.attackHitApplied = false;
      }
      return;
    }

    // Active corner-escape jump, post-hit retreat rush, or Mu's super dash
    if (this.oppDashTimer > 0) {
      this.oppDashTimer -= 1;
      o.x = Math.max(this.minX, Math.min(this.maxX, o.x + this.oppDashVx));
      const t = this.oppDashDuration - this.oppDashTimer;
      if (this.oppDashMode === 'super') {
        o.y = GROUND_Y - (t < 9 ? 10 : 4);
        o.pose = 8;
        if (!o.attackHitApplied && boundsOverlap2D(l.x, l.y, l.x, l.y, o.x - combatPx(22), o.y - combatPx(26), o.x + combatPx(22), o.y + combatPx(26))) {
          o.attackHitApplied = true;
          this.applyDamageToLee(events);
        }
      } else if (this.oppDashMode === 'retreat') {
        o.y = GROUND_Y;
        o.pose = (this.tick >> 2) & 1;
      } else {
        o.y = GROUND_Y - Math.sin((t / this.oppDashDuration) * Math.PI) * 38;
        o.pose = 1;
      }
      if (this.oppDashTimer === 0) {
        o.y = GROUND_Y;
        o.pose = 0;
        o.attackHitApplied = false;
      }
      return;
    }

    // Chen's extensible hammer chain (extends out up to 58px and retracts)
    if (this.opponentIndex === 2 && (this.chainExtending || this.chainLength > 0)) {
      if (this.chainExtending) {
        this.chainLength += 4.5;
        if (this.chainLength >= 58) {
          this.chainLength = 58;
          this.chainExtending = false;
        }
      } else {
        this.chainLength = Math.max(0, this.chainLength - 4.5);
      }
      o.pose = 3;
      const tipX = o.x + o.facing * combatPx(12 + this.chainLength);
      const tipY = GROUND_Y - combatPx(20);
      const leeTop = l.pose === 4 ? l.y - combatPx(16) : l.y - combatPx(28);
      if (
        !o.attackHitApplied &&
        boundsOverlap2D(tipX, tipY, tipX, tipY, l.x - combatPx(12), leeTop, l.x + combatPx(12), l.y - combatPx(4))
      ) {
        o.attackHitApplied = true;
        this.applyDamageToLee(events);
        return;
      }
      if (this.chainLength === 0 && !this.chainExtending) {
        o.pose = 0;
        o.attackHitApplied = false;
      }
      return;
    }

    // Active melee attack
    if (this.oppAttackTimer > 0) {
      this.oppAttackTimer -= 1;
      if (this.opponentIndex === 0) {
        // Wang: wind-up (pose 2) -> active staff thrust (pose 4) or kick (pose 6) -> recovery (pose 2)
        if (this.oppAttackTimer >= 12 || this.oppAttackTimer <= 2) {
          o.pose = 2;
        } else {
          o.pose = this.oppStrikePose;
        }
      }
      if (this.oppAttackTimer === 8 && !o.attackHitApplied) {
        const reach = combatPx(this.opponentIndex === 0 && this.oppStrikePose === 4 ? 44 : 28);
        let left = o.x - reach, right = o.x + reach;
        if (this.contactSheets) {
          const sheet = this.contactSheets.opponent;
          const frame = sheet.frames[o.pose];
          const region = frame?.regions.find(item => item.role === 'hit' && item.enabled !== false);
          left = Infinity;
          if (frame && region) {
            const box = frameRegionToWorldAt({ x: o.x, y: o.y }, sheet, frame, region, { flipX: o.facing < 0 });
            left = box.x; right = box.x + box.width;
          }
        }
        if (boundsOverlap2D(l.x, l.y, l.x, l.y, left, o.y - combatPx(26), right, o.y + combatPx(26))) {
          o.attackHitApplied = true;
          this.applyDamageToLee(events);
          return;
        }
      }
      if (this.oppAttackTimer === 0) {
        o.pose = 0;
        o.attackHitApplied = false;
      }
      return;
    }

    const dx = Math.abs(o.x - l.x);
    const band = this.computeDistanceBand(dx);
    const tableIdx = this.level === 0
      ? Math.min(this.loop + 2, 5)
      : Math.min(this.loop, 5) + 5;
    const threshold = LEVEL_THRESHOLD_TABLE[tableIdx] ?? 1;
    const roll = this.nextRandByte();

    // Jump past Lee only when there is too little room behind and Lee is pressing close.
    const spaceBehind = o.facing === -1 ? this.maxX - o.x : o.x - this.minX;
    if (spaceBehind < MIN_RETREAT_SPACE && dx < CORNER_PRESSURE_DISTANCE) {
      this.oppDashMode = 'jump';
      this.oppDashDuration = 18;
      this.oppDashTimer = 18;
      this.oppDashVx = o.facing * 4.2;
      o.attackHitApplied = false;
      this.oppCooldown = 26;
      events.push({ type: 'jump', actor: 'opponent' });
      return;
    }

    // Mu (4): super horizontal dash at mid/long range
    if (this.opponentIndex === 4 && dx >= combatPx(52) && this.oppCooldown <= 0) {
      this.oppDashMode = 'super';
      this.oppDashDuration = 18;
      this.oppDashTimer = 18;
      this.oppDashVx = o.facing * (this.level === 1 ? 4.0 : 3.4);
      o.pose = 8;
      o.attackHitApplied = false;
      this.oppCooldown = Math.max(22, def.attackCooldown - this.level * 6);
      events.push({ type: 'attack', actor: 'opponent' });
      return;
    }

    // Lang (3): evasive kunoichi — retreats when chased & spams spinning ninja stars
    if (this.opponentIndex === 3) {
      if (dx < combatPx(68)) {
        const away = -o.facing;
        o.x = Math.max(this.minX, Math.min(this.maxX, o.x + away * 1.45));
        o.pose = (this.tick >> 3) & 1;
        if (this.oppCooldown > 0) this.oppCooldown -= 1;
        return;
      }
      if (this.oppCooldown <= 0 && !this.projectile.active) {
        this.projectile.active = true;
        this.projectile.x = o.x + o.facing * combatPx(14);
        this.projectile.y = (roll & 1) === 0 ? GROUND_Y - combatPx(24) : GROUND_Y - combatPx(12);
        this.projectile.vx = o.facing * (this.level === 1 ? 2.9 : 2.3);
        this.projectile.kind = 'shuriken';
        this.projectile.points = 200;
        o.pose = 3;
        this.oppAttackTimer = 12;
        this.oppCooldown = Math.max(18, def.attackCooldown - this.level * 8 - this.loop * 3);
        events.push({ type: 'attack', actor: 'opponent' });
        return;
      }
      this.oppCooldown -= 1;
      o.pose = 0;
      return;
    }

    // Tao (1): loves throwing high and low fireballs (like Sagat!)
    if (this.opponentIndex === 1) {
      if (this.oppCooldown <= 0 && !this.projectile.active && (dx > combatPx(40) || roll > 80)) {
        this.projectile.active = true;
        this.projectile.x = o.x + o.facing * combatPx(14);
        this.projectile.y = (roll & 1) === 0 ? GROUND_Y - combatPx(26) : GROUND_Y - combatPx(11);
        this.projectile.vx = o.facing * (this.level === 1 ? 2.7 : 2.15);
        this.projectile.kind = 'fireball';
        this.projectile.points = 200;
        o.pose = 3;
        this.oppAttackTimer = 14;
        this.oppCooldown = Math.max(20, 38 - this.level * 8 - this.loop * 3);
        events.push({ type: 'attack', actor: 'opponent' });
        return;
      }
      if (this.oppCooldown > 0) {
        this.oppCooldown -= 1;
        this.stepMaintainSpacing(dx, combatPx(48), combatPx(66), def.moveSpeed);
        return;
      }
    }

    // Chen (2): extensible hammer chain at mid-range, melee up close
    if (this.opponentIndex === 2 && this.oppCooldown <= 0 && dx >= combatPx(32) && dx <= combatPx(76) && band >= threshold) {
      this.chainExtending = true;
      this.chainLength = 6;
      o.attackHitApplied = false;
      o.pose = 3;
      this.oppCooldown = Math.max(24, def.attackCooldown - this.level * 6 - this.loop * 3);
      events.push({ type: 'attack', actor: 'opponent' });
      return;
    }

    // Wang (0), Chen (2), & Mu (4) spacing and close-range melee
    if (this.oppCooldown > 0) {
      this.oppCooldown -= 1;
      const minDist = combatPx(this.opponentIndex === 2 ? 42 : this.opponentIndex === 4 ? 38 : 30);
      const maxDist = combatPx(this.opponentIndex === 2 ? 68 : this.opponentIndex === 4 ? 56 : 44);
      this.stepMaintainSpacing(dx, minDist, maxDist, def.moveSpeed);
      return;
    }

    const meleeRange = combatPx(this.opponentIndex === 0 ? 46 : 28);
    if (dx <= meleeRange) {
      if (this.opponentIndex === 0) {
        this.oppStrikePose = dx <= combatPx(32) && (roll & 1) === 1 ? 6 : 4;
        o.pose = 2;
      } else {
        o.pose = this.opponentIndex === 4 && (roll & 1) ? 3 : 2;
      }
      o.attackHitApplied = false;
      this.oppAttackTimer = 16;
      this.oppCooldown = Math.max(16, def.attackCooldown - this.level * 8 - this.loop * 3);
      events.push({ type: 'attack', actor: 'opponent' });
    } else {
      o.x = Math.max(this.minX, Math.min(this.maxX, o.x + o.facing * def.moveSpeed * 1.4));
      o.pose = (this.tick >> 3) & 1;
      this.oppCooldown = 2;
    }
  }

  private stepProjectile(events: CombatEvent[]): void {
    if (!this.projectile.active) return;
    const l = this.lee;
    this.projectile.x += this.projectile.vx;
    const leeTop = l.pose === 4 ? l.y - combatPx(16) : l.y - combatPx(28);
    const leeBottom = l.y - combatPx(4);
    if (this.projectile.x < 16 || this.projectile.x > 240) {
      this.projectile.active = false;
    } else if (
      this.projectileInRange(l.x, (leeTop + leeBottom) / 2, combatPx(10), (leeBottom - leeTop) / 2 + combatPx(5))
    ) {
      this.projectile.active = false;
      this.applyDamageToLee(events);
    }
  }

  private stepMaintainSpacing(dx: number, minDist: number, maxDist: number, speed: number): void {
    const o = this.opponent;
    if (dx < minDist) {
      o.x = Math.max(this.minX, Math.min(this.maxX, o.x - o.facing * speed));
      o.pose = (this.tick >> 3) & 1;
    } else if (dx > maxDist) {
      o.x = Math.max(this.minX, Math.min(this.maxX, o.x + o.facing * speed));
      o.pose = (this.tick >> 3) & 1;
    } else {
      o.pose = 0;
    }
  }

  private applyDamageToLee(events: CombatEvent[]): void {
    const hitDamage = 2 + this.loop;
    this.lee.damage = Math.min(MAX_DAMAGE, this.lee.damage + hitDamage);
    this.lee.stunTimer = 16;
    this.lee.actionTimer = 0;
    this.lee.pose = 9;
    this.triggerImpact(this.lee.x, this.lee.y - combatPx(20), 6);
    events.push({ type: 'hit', target: 'lee', points: 0 });
    if (this.lee.damage >= MAX_DAMAGE) {
      this.phase = 'lost';
      events.push({ type: 'ko', winner: 'opponent' });
    }
  }

  private stepBonusStage(events: CombatEvent[]): void {
    this.bonusTimer -= 1;
    if (!this.projectile.active && this.bonusTimer > 30) {
      const fromLeft = (this.bonusTargetsCleared + this.tick) % 2 === 0;
      const isHigh = ((this.bonusTargetsCleared + this.nextRandByte()) & 1) === 0;
      this.projectile.active = true;
      this.projectile.x = fromLeft ? 20 : 236;
      this.projectile.y = isHigh ? GROUND_Y - combatPx(24) : GROUND_Y - combatPx(10);
      this.projectile.vx = fromLeft ? 2.0 : -2.0;
      this.projectile.kind = 'bonus-target';
      this.projectile.points = 800;
    } else if (this.projectile.active) {
      this.projectile.x += this.projectile.vx;
      if (this.projectile.x < 12 || this.projectile.x > 244) {
        this.projectile.active = false;
      } else if (this.projectileInRange(this.lee.x, this.lee.y - combatPx(18), combatPx(12), combatPx(16))) {
        // A target that reaches Lee clears the bonus stage.
        this.projectile.active = false;
        this.phase = 'won';
        events.push({ type: 'bonus-clear', points: 800 });
        return;
      }
    }

    if (this.bonusTimer <= 0) {
      this.phase = 'won';
      events.push({ type: 'bonus-clear', points: 800 });
    }
  }
}
