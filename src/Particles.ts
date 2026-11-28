import { GameViewport } from './GameViewport';

/** Configuration for a pooled 2D `ParticleEmitter`. */
export interface ParticleEmitterConfig {
  /** Maximum simultaneous active particles (default `100`). */
  maxParticles?: number;
  /** Particle lifetime in seconds (default `0.5`). */
  lifetime?: number;
  /** Minimum initial speed in pixels/second (default `40`). */
  minSpeed?: number;
  /** Maximum initial speed in pixels/second (default `120`). */
  maxSpeed?: number;
  /** Gravity acceleration in pixels/second² (default `0`). */
  gravityY?: number;
  /** Particle size in logical pixels (default `4`). */
  size?: number;
  /** Fill color (default `'#fbbf24'`). */
  color?: string;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  lifetime: number;
}

/** Pooled 2D particle emitter for sparks, dust, and visual polish. */
export class ParticleEmitter {
  private _config: Required<ParticleEmitterConfig>;
  private _pool: Particle[];

  constructor(config: ParticleEmitterConfig = {}) {
    this._config = {
      maxParticles: Math.max(1, config.maxParticles ?? 100),
      lifetime: Math.max(0.01, config.lifetime ?? 0.5),
      minSpeed: config.minSpeed ?? 40,
      maxSpeed: config.maxSpeed ?? 120,
      gravityY: config.gravityY ?? 0,
      size: config.size ?? 4,
      color: config.color ?? '#fbbf24',
    };
    this._pool = Array.from({ length: this._config.maxParticles }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      lifetime: this._config.lifetime,
    }));
  }

  /** Number of currently active particles. */
  get ActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this._pool.length; i += 1) {
      if (this._pool[i].active) count += 1;
    }
    return count;
  }

  /** Spawns `count` particles at world/canvas `(x, y)` in random directions. */
  emit(x: number, y: number, count = 10) {
    let spawned = 0;
    for (let i = 0; i < this._pool.length && spawned < count; i += 1) {
      const p = this._pool[i];
      if (!p.active) {
        const angle = Math.random() * Math.PI * 2;
        const speed =
          this._config.minSpeed + Math.random() * (this._config.maxSpeed - this._config.minSpeed);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.age = 0;
        p.lifetime = this._config.lifetime;
        spawned += 1;
      }
    }
  }

  /** Advances particle physics and lifetimes by `timeDelta` seconds. */
  update(timeDelta: number) {
    if (timeDelta <= 0) return;
    for (let i = 0; i < this._pool.length; i += 1) {
      const p = this._pool[i];
      if (!p.active) continue;
      p.age += timeDelta;
      if (p.age >= p.lifetime) {
        p.active = false;
        continue;
      }
      p.vy += this._config.gravityY * timeDelta;
      p.x += p.vx * timeDelta;
      p.y += p.vy * timeDelta;
    }
  }

  /** Renders active particles with alpha fade-out onto `viewport`. */
  draw(viewport: GameViewport) {
    const ctx = viewport.Canvas2DContext;
    const prevAlpha = ctx.globalAlpha;
    ctx.fillStyle = this._config.color;
    const half = this._config.size / 2;

    for (let i = 0; i < this._pool.length; i += 1) {
      const p = this._pool[i];
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.lifetime);
      ctx.fillRect(p.x - half, p.y - half, this._config.size, this._config.size);
    }
    ctx.globalAlpha = prevAlpha;
  }
}
