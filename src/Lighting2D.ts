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
}

/**
 * 2D ambient darkness and point-light renderer compatible with `GameViewport` and `Camera2D`.
 */
export class Lighting2D {
  ambientColor: string;
  ambientAlpha: number;
  private _lights: Map<string, PointLight2D> = new Map();
  private _lightmap: HTMLCanvasElement | null = null;

  constructor(config: Lighting2DConfig = {}) {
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
    const width = viewport.Config.width ?? 360;
    const height = viewport.Config.height ?? 270;
    if (viewport.NativeSurface?.lighting) {
      const lights = Array.from(this._lights.values())
        .filter(light => light.enabled !== false && light.radius > 0)
        .map(light => {
          const {x,y} = camera ? camera.worldToScreen(light) : light;
          return {x,y,radius:light.radius * (camera?.zoom ?? 1),
            intensity:Math.min(1,Math.max(0,light.intensity ?? 1)),color:light.color || '#000000'};
        });
      viewport.NativeSurface.lighting(this.ambientColor,this.ambientAlpha,lights);
      return;
    }
    const ctx = viewport.Canvas2DContext;

    if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
      if (!this._lightmap) {
        this._lightmap = document.createElement('canvas');
      }
      if (this._lightmap.width !== width) this._lightmap.width = width;
      if (this._lightmap.height !== height) this._lightmap.height = height;

      const lctx = this._lightmap.getContext('2d');
      if (lctx) {
        lctx.clearRect(0, 0, width, height);
        lctx.globalCompositeOperation = 'source-over';
        lctx.globalAlpha = this.ambientAlpha;
        lctx.fillStyle = this.ambientColor;
        lctx.fillRect(0, 0, width, height);

        lctx.globalCompositeOperation = 'destination-out';
        lctx.globalAlpha = 1;

        const lights = Array.from(this._lights.values());
        for (let i = 0; i < lights.length; i += 1) {
          const light = lights[i];
          if (light.enabled === false || light.radius <= 0) continue;
          if (camera && !camera.isVisible({
            x: light.x - light.radius,
            y: light.y - light.radius,
            width: light.radius * 2,
            height: light.radius * 2,
          })) {
            continue;
          }
          const screen = camera ? camera.worldToScreen({ x: light.x, y: light.y }) : { x: light.x, y: light.y };
          const r = camera ? light.radius * camera.zoom : light.radius;
          const intensity = Math.min(1, Math.max(0, light.intensity ?? 1));
          const grad = lctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, r);
          grad.addColorStop(0, `rgba(0,0,0,${intensity})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          lctx.fillStyle = grad;
          lctx.beginPath();
          lctx.arc(screen.x, screen.y, r, 0, Math.PI * 2);
          lctx.fill();
        }

        ctx.save();
        ctx.drawImage(this._lightmap, 0, 0, width, height);

        // Subtle colored additive glow
        viewport.setBlendMode('additive');
        for (let i = 0; i < lights.length; i += 1) {
          const light = lights[i];
          if (light.enabled === false || light.radius <= 0 || !light.color) continue;
          if (camera && !camera.isVisible({
            x: light.x - light.radius,
            y: light.y - light.radius,
            width: light.radius * 2,
            height: light.radius * 2,
          })) {
            continue;
          }
          const screen = camera ? camera.worldToScreen({ x: light.x, y: light.y }) : { x: light.x, y: light.y };
          const r = camera ? light.radius * camera.zoom : light.radius;
          ctx.globalAlpha = 0.22 * (light.intensity ?? 1);
          ctx.fillStyle = light.color;
          ctx.beginPath();
          ctx.arc(screen.x, screen.y, r * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        viewport.setBlendMode('normal');
        ctx.restore();
        return;
      }
    }

    // Minimal headless fallback
    ctx.save();
    ctx.globalAlpha = this.ambientAlpha;
    ctx.fillStyle = this.ambientColor;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  /** Releases offscreen lightmap resources. */
  dispose() {
    this._lightmap = null;
    this._lights.clear();
  }
}
