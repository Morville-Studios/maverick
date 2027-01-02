import type { ShadowMap2D } from './ShadowMap2D';
import { Camera2D } from './Camera2D';
import { GameViewport } from './GameViewport';

/** Point light definition for `Lighting2D`. */
export interface PointLight2D {
  /** Unique light identifier (e.g. `'playerTorch'`). */
  id: string;
  /** World-space X coordinate. */
  x: number;
  /** World-space Y coordinate. */
  y: number;
  /** Outer light radius in logical pixels. */
  radius: number;
  height?: number;
  /** Optional CSS color for colored additive glow (default `'#ffaa44'`). */
  color?: string;
  /** Light intensity in `0..1` (default `1`). */
  intensity?: number;
  /** Whether this light is active (default `true`). */
  enabled?: boolean;
}

/** Configuration for `Lighting2D`. */
export interface Lighting2DConfig {
  /** Ambient darkness tint color (default `'#050814'`). */
  ambientColor?: string;
  /** Ambient darkness opacity in `0..1` (`0` = daylight, `0.85` = dark dungeon; default `0.7`). */
  ambientAlpha?: number;
  shadows?: ShadowMap2D;
}

/**
 * 2D ambient darkness and point-light renderer compatible with `GameViewport` and `Camera2D`.
 */
export class Lighting2D {
  ambientColor: string;
  ambientAlpha: number;
  shadows?: ShadowMap2D;
  private _lights: Map<string, PointLight2D> = new Map();

  constructor(config: Lighting2DConfig = {}) {
    this.shadows=config.shadows;
    this.ambientColor = config.ambientColor ?? '#050814';
    this.ambientAlpha = Math.min(1, Math.max(0, config.ambientAlpha ?? 0.7));
  }

  /** Registers or replaces a point light by `id`. */
  addLight(light: PointLight2D): PointLight2D {
    const entry: PointLight2D = {
      color: '#ffaa44',
      intensity: 1,
      enabled: true,
      ...light,
    };
    this._lights.set(entry.id, entry);
    return entry;
  }

  /** Retrieves a registered light by `id`, or `undefined` if not present. */
  getLight(id: string): PointLight2D | undefined {
    return this._lights.get(id);
  }

  /** Removes a light by `id`. */
  removeLight(id: string): boolean {
    return this._lights.delete(id);
  }

  /** Removes all registered lights. */
  clear() {
    this._lights.clear();
  }

  /** Read-only list of registered lights. */
  get Lights(): readonly PointLight2D[] {
    return Array.from(this._lights.values());
  }

  /**
   * Renders ambient darkness and punches out visible point lights onto `viewport`.
   * Call after drawing world elements (and outside `beginCamera`/`endCamera` when passing `camera`).
   */
  draw(viewport: GameViewport, camera?: Camera2D) {
    const zoom = camera?.zoom ?? 1;
    const lights = Array.from(this._lights.values())
      .filter(light => light.enabled !== false && light.radius > 0 && (!camera || camera.isVisible({
        x: light.x - light.radius, y: light.y - light.radius,
        width: light.radius * 2, height: light.radius * 2,
      })))
      .map(light => {
        const { x, y } = camera ? camera.worldToScreen(light) : light;
        return {
          x, y, radius: light.radius * zoom, height: (light.height ?? light.radius / 4) * zoom,
          intensity: Math.min(1, Math.max(0, light.intensity ?? 1)), color: light.color || '#000000',
        };
      });
    let shadows = this.shadows;
    if (camera && shadows) {
      const { normalAt, blockers } = shadows;
      const cos = Math.cos(camera.rotation), sin = Math.sin(camera.rotation);
      shadows = {
        blockers: blockers.map(ring => ring.map(vertex => camera.worldToScreen(vertex))),
        normalAt: normalAt && ((x, y) => {
          const p = camera.screenToWorld({ x, y });
          const [a, b, c] = normalAt(p.x, p.y);
          return [a * cos - b * sin, a * sin + b * cos, c];
        }),
      };
    }
    viewport.applyLighting(this.ambientColor, this.ambientAlpha, lights, shadows);
  }

  dispose() { this.clear(); }
}
