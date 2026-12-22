import type { GameElement } from './GameElement';
import { CollisionSystem, type MoveAndSlideResult } from './CollisionSystem';

/** Configuration for `KinematicBody` velocity, gravity, friction, and bounce. */
export interface KinematicConfig {
  /** Initial horizontal velocity in px/s (default `0`). */
  vx?: number;
  /** Initial vertical velocity in px/s (default `0`). */
  vy?: number;
  /** Horizontal acceleration in px/s² (default `0`). */
  gravityX?: number;
  /** Vertical acceleration in px/s² (default `0`). */
  gravityY?: number;
  /** Horizontal deceleration in px/s² toward `0` (default `0`). */
  frictionX?: number;
  /** Vertical deceleration in px/s² toward `0` (default `0`). */
  frictionY?: number;
  /** Restitution factor in `[0..1]` on solid impact (default `0`). */
  bounce?: number;
  /** Optional maximum horizontal speed in px/s. */
  maxSpeedX?: number;
  /** Optional maximum vertical speed in px/s. */
  maxSpeedY?: number;
  /** Optional solid collision layer mask (defaults to actor's collision mask). */
  solidMask?: number;
}

/** Opt-in 2D kinematic body supporting velocity, gravity, friction, bounce, and `moveAndSlide`. */
export class KinematicBody {
  vx: number;
  vy: number;
  gravityX: number;
  gravityY: number;
  frictionX: number;
  frictionY: number;
  bounce: number;
  maxSpeedX?: number;
  maxSpeedY?: number;
  solidMask?: number;
  /** Instantaneous knockback/recoil X velocity (decays via `impulseDamping`). */
  impulseVx = 0;
  /** Instantaneous knockback/recoil Y velocity (decays via `impulseDamping`). */
  impulseVy = 0;
  /** Exponential damping rate for knockback impulses (`1/s`, default `10`). */
  impulseDamping = 10;

  constructor(config: KinematicConfig = {}) {
    this.vx = config.vx ?? 0;
    this.vy = config.vy ?? 0;
    this.gravityX = config.gravityX ?? 0;
    this.gravityY = config.gravityY ?? 0;
    this.frictionX = config.frictionX ?? 0;
    this.frictionY = config.frictionY ?? 0;
    this.bounce = config.bounce ?? 0;
    this.maxSpeedX = config.maxSpeedX;
    this.maxSpeedY = config.maxSpeedY;
    this.solidMask = config.solidMask;
  }

  /**
   * Advances velocity by `dt` seconds (gravity, friction, speed clamp) and moves `actor`
   * against `solids` using `CollisionSystem.moveAndSlide`.
   */
  step(
    actor: GameElement,
    solids: readonly GameElement[],
    dt: number,
    system: CollisionSystem = new CollisionSystem()
  ): MoveAndSlideResult {
    this.vx += this.gravityX * dt;
    this.vy += this.gravityY * dt;

    if (this.frictionX > 0 && this.vx !== 0) {
      const decel = this.frictionX * dt;
      this.vx = Math.abs(this.vx) <= decel ? 0 : this.vx - Math.sign(this.vx) * decel;
    }
    if (this.frictionY > 0 && this.vy !== 0) {
      const decel = this.frictionY * dt;
      this.vy = Math.abs(this.vy) <= decel ? 0 : this.vy - Math.sign(this.vy) * decel;
    }

    if (this.maxSpeedX !== undefined) {
      this.vx = Math.max(-this.maxSpeedX, Math.min(this.maxSpeedX, this.vx));
    }
    if (this.maxSpeedY !== undefined) {
      this.vy = Math.max(-this.maxSpeedY, Math.min(this.maxSpeedY, this.vy));
    }

    const result = system.moveAndSlide(actor, solids, (this.vx + this.impulseVx) * dt, (this.vy + this.impulseVy) * dt, {
      solidMask: this.solidMask,
      bounce: this.bounce,
      velocity: this,
    });
    this.decayImpulse(dt);
    return result;
  }

  /**
   * Applies an instant knockback or recoil impulse `(vx, vy)` that decays smoothly over time.
   */
  applyImpulse(vx: number, vy: number) {
    this.impulseVx += vx;
    this.impulseVy += vy;
  }

  /**
   * Decays active knockback/recoil impulses by `dt` seconds.
   */
  decayImpulse(dt: number) {
    const factor = Math.exp(-Math.max(0, this.impulseDamping) * dt);
    this.impulseVx = Math.abs(this.impulseVx * factor) < 0.5 ? 0 : this.impulseVx * factor;
    this.impulseVy = Math.abs(this.impulseVy * factor) < 0.5 ? 0 : this.impulseVy * factor;
  }

  /**
   * Moves `actor` in top-down 2D space (no gravity) with smooth wall sliding and active knockback impulses.
   */
  stepTopDown(
    actor: GameElement,
    solids: readonly GameElement[],
    dt: number,
    inputVx: number,
    inputVy: number,
    system: CollisionSystem = new CollisionSystem()
  ): MoveAndSlideResult {
    this.vx = inputVx;
    this.vy = inputVy;
    const dx = (this.vx + this.impulseVx) * dt;
    const dy = (this.vy + this.impulseVy) * dt;
    const result = system.moveAndSlide(actor, solids, dx, dy, {
      solidMask: this.solidMask,
      bounce: this.bounce,
    });
    this.decayImpulse(dt);
    return result;
  }
}
