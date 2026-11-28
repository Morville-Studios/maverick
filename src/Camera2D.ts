import { GameElement } from './GameElement';
import { DrawPositions } from './GameViewport';

/** Axis-aligned rectangle in world coordinates. */
export interface WorldRect {
  /** Left edge X in world pixels. */
  x: number;
  /** Top edge Y in world pixels. */
  y: number;
  /** Width in world pixels. */
  width: number;
  /** Height in world pixels. */
  height: number;
}

/** Configuration options for constructing a `Camera2D`. */
export interface Camera2DConfig {
  /** Logical viewport width in pixels. */
  viewportWidth: number;
  /** Logical viewport height in pixels. */
  viewportHeight: number;
  /** Initial camera center X in world pixels (default `viewportWidth / 2`). */
  x?: number;
  /** Initial camera center Y in world pixels (default `viewportHeight / 2`). */
  y?: number;
  /** Zoom multiplier (`> 0`, default `1`). */
  zoom?: number;
  /** Camera rotation in radians (default `0`). */
  rotation?: number;
  /** Optional world-space clamping rectangle for the camera viewport. */
  bounds?: WorldRect;
  /** Smoothing factor (`0..1`) when following `followTarget` (default `1` = instant). */
  followLerp?: number;
}

/** 2D world camera supporting pan, zoom, rotation, bounds clamping, target follow, shake, and frustum culling. */
export class Camera2D {
  /** Camera center X in world pixels. */
  x: number;
  /** Camera center Y in world pixels. */
  y: number;
  /** Logical viewport width in pixels. */
  viewportWidth: number;
  /** Logical viewport height in pixels. */
  viewportHeight: number;
  /** Camera zoom factor (`1` = 100%). */
  zoom: number;
  /** Camera rotation in radians. */
  rotation: number;
  /** Optional world bounds clamping the camera view. */
  bounds?: WorldRect;
  /** Optional target element to follow each `update()`. */
  followTarget?: GameElement | null;
  /** Smoothing factor (`0..1`) when following `followTarget`. */
  followLerp: number;

  private _shakeIntensity = 0;
  private _shakeRemaining = 0;
  private _shakeOffset: DrawPositions = { x: 0, y: 0 };

  /**
   * Creates a 2D camera.
   * @param config - Viewport size and initial camera transform settings.
   */
  constructor(config: Camera2DConfig) {
    this.viewportWidth = config.viewportWidth;
    this.viewportHeight = config.viewportHeight;
    this.x = config.x ?? config.viewportWidth / 2;
    this.y = config.y ?? config.viewportHeight / 2;
    this.zoom = Math.max(0.01, config.zoom ?? 1);
    this.rotation = config.rotation ?? 0;
    this.bounds = config.bounds;
    this.followLerp = Math.min(1, Math.max(0, config.followLerp ?? 1));
    this.clampToBounds();
  }

  /** Current screen-shake offset in world pixels. */
  get ShakeOffset(): DrawPositions {
    return this._shakeOffset;
  }

  /**
   * Triggers a timed camera shake effect.
   * @param intensity - Maximum shake amplitude in world pixels.
   * @param durationSeconds - Shake duration in seconds.
   */
  shake(intensity: number, durationSeconds: number) {
    this._shakeIntensity = Math.max(0, intensity);
    this._shakeRemaining = Math.max(0, durationSeconds);
  }

  /**
   * Updates target-following, bounds clamping, and active shake timers.
   * @param timeDelta - Simulation step duration in seconds.
   */
  update(timeDelta: number) {
    if (this.followTarget) {
      const targetX = this.followTarget.Config.pos?.x ?? 0;
      const targetY = this.followTarget.Config.pos?.y ?? 0;
      const t = this.followLerp >= 1 ? 1 : 1 - Math.pow(1 - this.followLerp, Math.max(1, timeDelta * 60));
      this.x += (targetX - this.x) * t;
      this.y += (targetY - this.y) * t;
    }

    this.clampToBounds();

    if (this._shakeRemaining > 0) {
      this._shakeRemaining = Math.max(0, this._shakeRemaining - timeDelta);
      if (this._shakeRemaining === 0) {
        this._shakeOffset = { x: 0, y: 0 };
      } else {
        this._shakeOffset = {
          x: (Math.random() * 2 - 1) * this._shakeIntensity,
          y: (Math.random() * 2 - 1) * this._shakeIntensity,
        };
      }
    }
  }

  /** Clamps camera center so the visible view stays inside `bounds` (when configured). */
  clampToBounds() {
    if (!this.bounds) {
      return;
    }
    const halfW = this.viewportWidth / (2 * this.zoom);
    const halfH = this.viewportHeight / (2 * this.zoom);

    const minX = this.bounds.x + halfW;
    const maxX = this.bounds.x + this.bounds.width - halfW;
    const minY = this.bounds.y + halfH;
    const maxY = this.bounds.y + this.bounds.height - halfH;

    if (minX <= maxX) {
      this.x = Math.min(maxX, Math.max(minX, this.x));
    } else {
      this.x = this.bounds.x + this.bounds.width / 2;
    }

    if (minY <= maxY) {
      this.y = Math.min(maxY, Math.max(minY, this.y));
    } else {
      this.y = this.bounds.y + this.bounds.height / 2;
    }
  }

  /**
   * Converts a world-space coordinate into logical screen/canvas pixels.
   * @param world - World-space coordinate.
   */
  worldToScreen(world: DrawPositions): DrawPositions {
    const dx = world.x - (this.x + this._shakeOffset.x);
    const dy = world.y - (this.y + this._shakeOffset.y);
    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    return {
      x: rx * this.zoom + this.viewportWidth / 2,
      y: ry * this.zoom + this.viewportHeight / 2,
    };
  }

  /**
   * Converts a logical screen/canvas pixel coordinate into world space.
   * @param screen - Screen-space coordinate in logical pixels.
   */
  screenToWorld(screen: DrawPositions): DrawPositions {
    const sx = (screen.x - this.viewportWidth / 2) / this.zoom;
    const sy = (screen.y - this.viewportHeight / 2) / this.zoom;
    const cos = Math.cos(-this.rotation);
    const sin = Math.sin(-this.rotation);
    return {
      x: sx * cos - sy * sin + (this.x + this._shakeOffset.x),
      y: sx * sin + sy * cos + (this.y + this._shakeOffset.y),
    };
  }

  /**
   * Returns `true` if a world-space rectangle overlaps the camera's visible axis-aligned view.
   * @param rect - World-space bounding rectangle.
   */
  isVisible(rect: WorldRect): boolean {
    const halfW = this.viewportWidth / (2 * this.zoom);
    const halfH = this.viewportHeight / (2 * this.zoom);
    const absCos = Math.abs(Math.cos(this.rotation));
    const absSin = Math.abs(Math.sin(this.rotation));
    const boundHalfW = halfW * absCos + halfH * absSin;
    const boundHalfH = halfW * absSin + halfH * absCos;
    const cx = this.x + this._shakeOffset.x;
    const cy = this.y + this._shakeOffset.y;
    const viewLeft = cx - boundHalfW;
    const viewRight = cx + boundHalfW;
    const viewTop = cy - boundHalfH;
    const viewBottom = cy + boundHalfH;

    return (
      rect.x <= viewRight &&
      rect.x + rect.width >= viewLeft &&
      rect.y <= viewBottom &&
      rect.y + rect.height >= viewTop
    );
  }
}
